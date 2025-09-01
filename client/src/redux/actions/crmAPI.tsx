import { createApi } from '@reduxjs/toolkit/query/react';
import { filter } from 'lodash';

import { CrmAPICacheTags } from '@/constants/renderType';

import staggeredBaseQueryWithBailOut from './retryAPI';

export const crm_uri = process.env.NEXT_PUBLIC_CRM_URI;

const crmAPI = createApi({
  reducerPath: 'crmAPI',
  tagTypes: [CrmAPICacheTags.AccountRelatedEntities],
  baseQuery: staggeredBaseQueryWithBailOut(crm_uri),
  endpoints: (build) => ({
    deleteCrmObjectById: build.mutation({
      async queryFn(...queryParams) {
        const [payload, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const {
          id,
          entityType,
          isRelatedEntity,
          parentId,
          parentType,
          relatedEntityName,
          page = 0,
          size = 10
        } = payload;
        // console.log(payload);
        const response: any = await fetchWithBQ({
          keepUnusedDataFor: 0,
          method: 'DELETE',
          url: `${crm_uri}/${entityType}/${id}`
        });

        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          if (isRelatedEntity) {
            // type null is important when refetching and refreshing data
            const req = {
              requestBody: { name: relatedEntityName, page: 0, parentId: parentId, size: 20, type: null },
              parentType: parentType
            };
            const { refetch } = dispatch(crmAPI.endpoints.getCrmRelatedEntities.initiate(req));
            refetch();
          } else {
            const { refetch } = dispatch(
              crmAPI.endpoints.getAllCrmObjects.initiate({
                type: entityType,
                page,
                size
              })
            );
            refetch();
          }
        }
        return response;
      },
      invalidatesTags: [CrmAPICacheTags.AccountRelatedEntities]
    }),
    getCrmObjectById: build.query({
      keepUnusedDataFor: 0,
      query: ({ id, type }) => ({ url: `${crm_uri}/${type}/${id}` }),
      transformResponse: (response: any) => response?.data
    }),
    getAllCrmObjects: build.query({
      query: ({ type, page = 0, size = 10 }) => ({ url: `${crm_uri}/${type}?page=${page}&size=${size}` }),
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
    getAccountByName: build.query({
      keepUnusedDataFor: 0,
      query: (accountName) => ({
        url: `${crm_uri}/accounts/name?name=${encodeURIComponent(accountName)}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    upsertCrmObject: build.mutation({
      async queryFn(...queryParams) {
        const [payload, _queryApi, , fetchWithBQ] = queryParams;
        // we can get to know the Object type from payload
        // console.log('payload:: ', payload);
        const { requestBody, entityType, isRelatedEntity, parentId, parentType, relatedEntityName } = payload;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          body: requestBody,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${crm_uri}/${entityType}`
        });
        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          if (isRelatedEntity) {
            // type null is important when refetching and refreshing data
            const req = {
              requestBody: { name: relatedEntityName, page: 0, parentId: parentId, size: 20, type: null },
              parentType: parentType
            };
            const { refetch } = dispatch(crmAPI.endpoints.getCrmRelatedEntities.initiate(req));
            refetch();
          } else {
            const { refetch } = dispatch(
              crmAPI.endpoints.getAllCrmObjects.initiate({
                type: entityType,
                page: 0,
                size: 20
              })
            );
            refetch();
            const id = response?.data?.data?.id;
            if (id) {
              const { refetch } = dispatch(crmAPI.endpoints.getCrmObjectById.initiate({ id, type: entityType }));
              refetch();
            }
          }
        }
        return response;
      },
      invalidatesTags: [CrmAPICacheTags.AccountRelatedEntities]
    }),
    getCrmRelatedEntities: build.query({
      keepUnusedDataFor: 0,
      providesTags: [CrmAPICacheTags.AccountRelatedEntities],
      query: (payload) => ({
        body: payload?.requestBody,
        method: 'POST',
        url: `${crm_uri}/${payload?.parentType}/relatedEntity`
      }),
      transformResponse: (response: any) => {
        if (response?.data?.content) {
          return response?.data?.content;
        }
        return response?.data;
      }
    }),
    getAccountRelatedEntities: build.query({
      keepUnusedDataFor: 0,
      providesTags: [CrmAPICacheTags.AccountRelatedEntities],
      query: (payload) => ({
        body: {
          name: payload?.name || 'Contact',
          page: payload?.page || 0,
          parentId: payload?.parentId,
          size: payload?.size || 20,
          type: payload?.type || 'Contact'
        },
        method: 'POST',
        url: `${crm_uri}/accounts/relatedEntity`
      }),
      transformResponse: (response: any) => {
        if (response?.data?.content) {
          return response?.data?.content;
        }
        return response?.data;
      }
    }),
    deleteTerritoryById: build.mutation({
      query: (id) => ({
        method: 'DELETE',
        url: `${crm_uri}/territories/${id}`
      })
    }),
    getTerritoryById: build.query({
      keepUnusedDataFor: 3600,
      query: (id) => ({ url: `${crm_uri}/territories/${id}` }),
      transformResponse: (response: any) => response?.data
    }),
    getAllTerritories: build.query({
      keepUnusedDataFor: 3600,
      query: () => ({ url: `${crm_uri}/territories` }),
      transformResponse: (response: any) => {
        const activeTerritories = filter(response?.data?.content, (user: any) => user?.isActive);
        return activeTerritories;
      }
    }),
    upsertTerritory: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${crm_uri}/territories`
      })
    }),
    filterCrmEntity: build.mutation({
      query: ({ type, filter, page, size }) => ({
        url: `${crm_uri}/${type}/filter?page=${page}&size=${size}`,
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
    getCrmObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${crm_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getSFAccountDetails: build.mutation({
      query: (accountName) => ({
        url: `${process.env.NEXT_PUBLIC_REDIRECT_URI}/metaservice/api/v1/integrations/salesforce/opportunity?opportunityid=${accountName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postCrmObject: build.mutation({
      query: ({ pathName, requestBody }) => ({
        body: requestBody,
        method: 'POST',
        url: `${crm_uri}/${pathName}`
      })
    }),
    deleteCrmObject: build.mutation({
      query: ({ pathName }) => ({
        method: 'DELETE',
        url: `${crm_uri}/${pathName}`
      })
    })
  })
});

export const {
  useDeleteCrmObjectByIdMutation,
  useGetAllCrmObjectsQuery,
  useGetCrmObjectByIdQuery,
  useGetAccountByNameQuery,
  useUpsertCrmObjectMutation,
  useGetCrmRelatedEntitiesQuery,
  useGetAccountRelatedEntitiesQuery,
  useDeleteTerritoryByIdMutation,
  useGetTerritoryByIdQuery,
  useGetAllTerritoriesQuery,
  useUpsertTerritoryMutation,
  useFilterCrmEntityMutation,
  useGetCrmObjectQuery,
  useGetSFAccountDetailsMutation,
  usePostCrmObjectMutation,
  useDeleteCrmObjectMutation
} = crmAPI;

export default crmAPI;
