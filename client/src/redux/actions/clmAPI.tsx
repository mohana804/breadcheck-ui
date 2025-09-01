/* eslint-disable sort-keys */
import { createApi } from '@reduxjs/toolkit/query/react';
import isEmpty from 'lodash-es/isEmpty';

import { ApiPathNames } from '@/constants/entity';

import staggeredBaseQueryWithBailOut from './retryAPI';

const clm_uri = process.env.NEXT_PUBLIC_CLM_URI;
const admin_clm_redis_url = process.env.NEXT_PUBLIC_CLM_URI_REDIS;

export const docGen_uri = process.env.NEXT_PUBLIC_DOCGEN_URI;

const clmAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(clm_uri),
  endpoints: (build) => ({
    deleteClmObjectById: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const { id, pathName, getAllPathName } = requestBody;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          method: 'DELETE',
          url: `${clm_uri}/${pathName}/${id}`
        });
        if (getAllPathName) {
          const status = response?.data?.statusCode;
          if (status === 200 || status === 201) {
            const { refetch: refetchAll } = dispatch(clmAPI.endpoints.getAllContracts.initiate(true));
            refetchAll();
          }
        }
        return response;
      }
    }),
    getAllContracts: build.query({
      query: ({ page = 0, size = 10 }) => ({
        fromRedis: true,
        redisUrl: `${admin_clm_redis_url}/contracts?page=${page}&size=${size}`,
        url: `${clm_uri}/contracts?page=${page}&size=${size}`
      }),
      transformResponse: (response: any) => {
        const resData = response?.data;
        if (resData?.content) {
          return {
            data: resData.content,
            totalPages: resData.totalPages,
            currentPage: resData.number + 1,
            totalElements: resData.totalElements
          };
        }
        return resData;
      }
    }),
    getContractById: build.query({
      keepUnusedDataFor: 3600,
      query: (id) => ({ url: `${clm_uri}/contracts/${id}` }),
      transformResponse: (response: any) => response?.data
    }),
    getClauseById: build.query({
      keepUnusedDataFor: 3600,
      query: (clauseId) => ({ url: `${clm_uri}/clauses/${clauseId}` }),
      transformResponse: (response: any) => response?.data
    }),
    generateContractFromQuote: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        keepUnusedDataFor: 0,
        method: 'POST',
        url: `${clm_uri}/contracts/from-quote`
      }),
      transformResponse: (response: any) => response?.data
    }),
    upsertContract: build.mutation({
      async queryFn(...queryParams) {
        const [_arg, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          body: [_arg],
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${clm_uri}/contracts`
        });

        if (response?.data?.statusCode === 200 || response?.data?.statusCode === 201) {
          const { refetch: refetchAll } = dispatch(clmAPI.endpoints.getAllContracts.initiate(true));
          refetchAll();
          const id = !isEmpty(response?.data?.data) && response?.data?.data[0]?.id;
          if (id) {
            const { refetch } = dispatch(clmAPI.endpoints.getContractById.initiate(id));
            refetch();
          }
        }
        return response;
      }
    }),
    upsertContractLineItems: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${clm_uri}/contractlineitems/convert/frombagitems`
      })
    }),
    upsertContractObligation: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${clm_uri}/contract-obligations`
      }),
      transformResponse: (response: any) => response?.data,
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.statusCode === 200 || data?.statusCode === 201) {
            const { refetch } = dispatch(clmAPI.endpoints.filterContractObligations.initiate({ contractId: id }));
            refetch();
          }
        } catch (error) {
          console.error('Error saving obligation:', error);
        }
      }
    }),
    deleteContractObligationById: build.mutation({
      query: (id) => ({
        method: 'DELETE',
        url: `${clm_uri}/contract-obligations/${id}`
      }),
      transformResponse: (response: any) => response?.data,
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.statusCode === 200 || data?.statusCode === 201) {
            const { refetch } = dispatch(clmAPI.endpoints.filterContractObligations.initiate({ contractId: id }));
            refetch();
          }
        } catch (error) {
          console.error('Error deleting contract obligation:', error);
        }
      }
    }),
    getClmObjectById: build.query({
      keepUnusedDataFor: 3600,
      query: ({ id, type }) => ({ url: `${clm_uri}/${type}/${id}` }),
      transformResponse: (response: any) => response?.data
    }),
    getAllClauses: build.query({
      query: () => ({ url: `${clm_uri}/clauses` }),
      transformResponse: (response: any) => {
        const resData = response?.data;
        if (resData?.content) {
          return {
            data: resData.content,
            totalPages: resData.totalPages,
            currentPage: resData.number + 1,
            totalElements: resData.totalElements
          };
        }
        return resData;
      }
    }),
    deleteClauseById: build.mutation({
      query: (clauseId) => ({
        method: 'DELETE',
        url: `${clm_uri}/clauses/${clauseId}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    deleteContractById: build.mutation({
      query: (contractId) => ({
        method: 'DELETE',
        url: `${clm_uri}/contracts/${contractId}`
      })
    }),
    deleteEntityClauseById: build.mutation({
      query: (clauseId) => ({
        method: 'DELETE',
        url: `${clm_uri}/entities/clauses/${clauseId}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    filterClmEntity: build.mutation({
      query: ({ type, filter, page, size }) => ({
        url: `${clm_uri}/${type}/filter?page=${page}&size=${size}`,
        method: 'POST',
        body: filter
      }),
      transformResponse: (response: any) => {
        const resData = response?.data;
        if (resData?.content) {
          return {
            data: resData.content,
            currentPage: resData.number + 1,
            totalPages: resData.totalPages,
            totalElements: resData.totalElements
          };
        }
        return resData;
      }
    }),
    getAllClmObjects: build.query({
      query: ({ type, page = 0, size = 10 }) => ({ url: `${clm_uri}/${type}?page=${page}&size=${size}` }),
      transformResponse: (response: any) => {
        const resData = response?.data;
        if (resData?.content) {
          return {
            data: resData.content,
            currentPage: resData.number + 1,
            totalPages: resData.totalPages,
            totalElements: resData.totalElements
          };
        }
        return resData;
      }
    }),
    postClmObject: build.mutation({
      query: ({ pathName, requestBody }) => ({
        body: requestBody,
        method: 'POST',
        url: `${clm_uri}/${pathName}`
      })
    }),
    getClmObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${clm_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postEntityClauses: build.mutation({
      query: ({ clauses }) => ({
        body: clauses,
        method: 'POST',
        url: `${clm_uri}/entities/clauses`
      }),
      transformResponse: (response: any) => {
        console.log('Post entity clauses response:', response);
        return response?.data || response;
      },
      async onQueryStarted({ contractId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.statusCode === 200 || data?.statusCode === 201) {
            const { refetch } = dispatch(
              clmAPI.endpoints.getClmObject.initiate({
                pathName: `${ApiPathNames.Clm.clauses_by_entityId}${contractId}`
              })
            );
            refetch();
          }
        } catch (error) {
          console.error('Error saving entity clauses:', error);
        }
      }
    }),
    getContractAgreementById: build.query({
      query: ({ pathName, id }) => ({
        fromRedis: true,
        url: `${clm_uri}/${pathName}/${id}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getDocGenObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${docGen_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postDocGenObject: build.mutation({
      query: ({ pathName, requestBody, hasOriginalFileName = false }) => ({
        body: requestBody,
        method: 'POST',
        url: `${docGen_uri}/${pathName}?originalFileName=${hasOriginalFileName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postAgreementComments: build.mutation({
      query: ({ pathName, requestBody }) => ({
        body: requestBody,
        method: 'POST',
        url: `${docGen_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getCommentsByAgreementId: build.query({
      query: ({ pathName, agreementId }) => ({
        method: 'GET',
        url: `${docGen_uri}/${pathName}/agreement/${agreementId}`
      }),
      transformResponse: (response: any) => {
        if (response?.data && Array.isArray(response.data)) {
          const latestItem = response.data.sort(
            (a: any, b: any) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
          )[0];
          return { allItems: response.data, latestItem };
        }
        return null;
      }
    }),
    generateHtmlToDocx: build.mutation({
      query: (payload) => ({
        method: 'POST',
        url: `${docGen_uri}/create-html-to-doc`,
        body: payload
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    cloneClmObject: build.mutation({
      query: ({ contractId, pathName }) => {
        if (!contractId) {
          throw new Error('contractId is required for cloning');
        }
        return {
          // body: { contractId },
          method: 'POST',
          url: `${clm_uri}/${pathName}`
        };
      },
      transformResponse: (response: any) => {
        return response?.data;
      },
      // eslint-disable-next-line no-unused-vars
      async onQueryStarted({ contractId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data?.id) {
            const { refetch: refetchAll } = dispatch(clmAPI.endpoints.getAllContracts.initiate(true));
            const { refetch } = dispatch(clmAPI.endpoints.getContractById.initiate(data.id));
            refetchAll();
            refetch();
          }
        } catch (error) {
          console.error('Error cloning contract:', error);
        }
      }
    }),
    filterContractObligations: build.query({
      query: ({ contractId, page = 0, size = 999 }) => ({
        url: `${clm_uri}/contract-obligations/filter?page=${page}&size=${size}`,
        method: 'POST',
        body: { contractId, isActive: true }
      }),
      transformResponse: (response: any) => {
        const resData = response?.data;
        if (resData?.content) {
          return {
            data: resData.content,
            currentPage: resData.number + 1,
            totalPages: resData.totalPages,
            totalElements: resData.totalElements
          };
        }
        return resData;
      }
    }),
    postRetain: build.mutation({
      query: ({ id }) => ({
        method: 'POST',
        url: `${docGen_uri}/retain/${id}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getDocumentHistory: build.query({
      query: ({ id }) => ({
        method: 'GET',
        url: `${docGen_uri}/document-history/${id}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postDocumentHistory: build.mutation({
      query: ({ requestBody }) => ({
        body: requestBody,
        method: 'POST',
        url: `${docGen_uri}/document-history`
      }),
      transformResponse: (response: any) => {
        console.log('response: ', response);
        return response?.data;
      }
    })
  })
});

export const {
  useDeleteClmObjectByIdMutation,
  useGetAllContractsQuery,
  useGetContractByIdQuery,
  useGetClauseByIdQuery,
  useGenerateContractFromQuoteMutation,
  useUpsertContractMutation,
  useUpsertContractLineItemsMutation,
  useUpsertContractObligationMutation,
  useDeleteContractObligationByIdMutation,
  useDeleteClauseByIdMutation,
  useGetClmObjectByIdQuery,
  useDeleteEntityClauseByIdMutation,
  useGetAllClausesQuery,
  useFilterClmEntityMutation,
  useDeleteContractByIdMutation,
  useGetClmObjectQuery,
  usePostClmObjectMutation,
  useGetAllClmObjectsQuery,
  useGetContractAgreementByIdQuery,
  useGetDocGenObjectQuery,
  usePostDocGenObjectMutation,
  usePostAgreementCommentsMutation,
  useGetCommentsByAgreementIdQuery,
  useGenerateHtmlToDocxMutation,
  useCloneClmObjectMutation,
  useFilterContractObligationsQuery,
  usePostEntityClausesMutation,
  usePostRetainMutation,
  useGetDocumentHistoryQuery,
  usePostDocumentHistoryMutation
} = clmAPI;

export default clmAPI;
