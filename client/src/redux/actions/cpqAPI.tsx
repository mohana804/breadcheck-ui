/* eslint-disable sort-keys */

import { createApi } from '@reduxjs/toolkit/query/react';
import { map } from 'lodash';
import isEmpty from 'lodash-es/isEmpty';

import { ApiPathNames } from '@/constants/entity';

import staggeredBaseQueryWithBailOut from './retryAPI';

const cpq_uri = process.env.NEXT_PUBLIC_CPQ_URI;
const profiler_uri = process.env.NEXT_PUBLIC_PRICE_PROFILER_URI;
const docgen_uri = process.env.NEXT_PUBLIC_DOCGEN_URI;

const cpqAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(cpq_uri),
  endpoints: (build) => ({
    deleteQuote: build.mutation({
      invalidatesTags: ['QT'],
      query: (id) => ({
        method: 'DELETE',
        url: `${cpq_uri}/quotes/${id}`
      })
    }),
    deleteQuoteLineItems: build.query({
      async queryFn({ deleteConsumptionIds, deleteSubscriptionIds }, ...restArgs) {
        const fetchWithBQ = restArgs[2];
        const upsertPromises = [
          !isEmpty(deleteConsumptionIds)
            ? await fetchWithBQ({
                body: deleteConsumptionIds,
                method: 'DELETE',
                url: `${cpq_uri}/quoteLineItem`
              })
            : [],
          !isEmpty(deleteSubscriptionIds)
            ? await fetchWithBQ({
                body: deleteSubscriptionIds,
                method: 'DELETE',
                url: `${cpq_uri}/quoteLineItem`
              })
            : []
        ];
        const upsertResponses: any = await Promise.all(upsertPromises);
        return { data: upsertResponses?.data };
      }
    }),
    generateAssetLineItems: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${cpq_uri}/asset-line-items/generate`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getAllQuotes: build.query({
      query: ({ page = 0, size = 10 }) => ({ url: `${cpq_uri}/quotes?page=${page}&size=${size}` }),
      transformResponse: (response: any) => {
        const resData = response?.data;
        if (resData?.content) {
          return {
            data: resData.content.filter((item: any) => item.name),
            totalPages: resData.totalPages,
            currentPage: resData.number + 1,
            totalElements: resData.totalElements
          };
        }
        return resData;
      }
    }),
    filterQuote: build.mutation({
      query: ({ filter, page, size }) => ({
        url: `${cpq_uri}/quotes/filter?page=${page}&size=${size}`,
        method: 'POST',
        body: {
          ...filter,
          isActive: true
        }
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
    getAssetLineItemByQuoteId: build.query({
      // providesTags: ["QT"],
      query: (quoteId) => ({
        url: `${cpq_uri}/asset-line-items/quote/${quoteId}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getQuoteLineItemByQuoteId: build.query({
      // providesTags: ["QT"],
      query: (quoteId) => ({
        url: `${cpq_uri}/quote-line-items/quote/${quoteId}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    upsertQuote: build.mutation({
      async queryFn(...queryParams) {
        const [_arg, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const state: any = _queryApi.getState();

        const currentQuote = state.cpqState?.currentQuoteDetail ?? {};

        const payload = {
          ...currentQuote,
          ..._arg
        };

        const upsertResponse: any = await fetchWithBQ({
          body: payload,
          method: 'POST',
          url: `${cpq_uri}/quotes`
        });
        if (upsertResponse?.data?.data) {
          const id = upsertResponse?.data?.data?.id || upsertResponse?.data?.data;
          const { refetch } = dispatch(
            cpqAPI.endpoints.getCpqObject.initiate({ pathName: `${ApiPathNames.Cpq.quote}/${id}` })
          );
          refetch();
          return { data: upsertResponse?.data?.data };
        } else if (upsertResponse?.error?.error) {
          throw new Error('Error while upserting contract');
        }
        return { error: 'API Error' };
      }
    }),
    upsertQuoteLineItem: build.mutation({
      async queryFn({ payload }, ...restArgs) {
        const fetchWithBQ = restArgs[2];
        const upsertPromises = [
          !isEmpty(payload?.quoteLineItems)
            ? await fetchWithBQ({
                body: payload,
                method: 'POST',
                url: `${cpq_uri}/quote-line-items`
              })
            : []
        ];
        const upsertResponses: any = await Promise.all(upsertPromises);
        return { data: upsertResponses?.data ? upsertResponses?.data : [] };
      }
    }),
    getAllCpqObjects: build.query({
      keepUnusedDataFor: 3600,
      query: ({ isActive = true, pathName }) => ({
        url: `${cpq_uri}/${pathName}?isActive=${isActive}`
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
    deleteCpqObjectById: build.mutation({
      query: ({ id, pathName }) => ({
        method: 'DELETE',
        url: `${cpq_uri}/${pathName}/${id}`
      })
    }),
    filterCpqEntity: build.mutation({
      query: ({ type, filter, page, size }) => ({
        url: `${cpq_uri}/${type}/filter?page=${page}&size=${size}`,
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
    upsertCpqObject: build.mutation({
      query: ({ pathName, payload }) => ({
        body: payload,
        method: 'POST',
        url: `${cpq_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response.data;
      }
    }),
    cloneCpqObject: build.mutation({
      query: ({ pathName, payload }) => ({
        body: payload,
        method: 'POST',
        url: `${cpq_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response.data;
      }
    }),
    getTimeLocationQuoteAssociationByQuoteId: build.query({
      keepUnusedDataFor: 3600,
      query: (id) => ({
        url: `${cpq_uri}/time-location-quote-associations/quote/${id}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getTimeLocationRecipeAssociationByRecipeId: build.query({
      keepUnusedDataFor: 3600,
      query: (id) => ({
        url: `${cpq_uri}/time-location-recipe-associations/byRecipe?recipeId=${id}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getTLDataByQuoteId: build.query({
      async queryFn(...queryParams) {
        const [{ quoteId }, , , fetchWithBQ] = queryParams;

        const url = `${cpq_uri}/time-location-quote-associations/quote/${quoteId}`;
        const allTimeLocationQuoteAssocs: any = await fetchWithBQ({ url });
        const tlDimensionIds = map(allTimeLocationQuoteAssocs?.data?.data, (item) => item.tlDimensionId);

        if (!isEmpty(tlDimensionIds)) {
          const tlAssocsData: any = await fetchWithBQ({
            body: tlDimensionIds,
            method: 'POST',
            url: `${cpq_uri}/time-location-associations/tlDimensionIds?isActive=true`
          });
          return tlAssocsData;
        } else {
          return { data: [] };
        }
      },
      keepUnusedDataFor: 3600
    }),
    getRecipesStateByQuoteId: build.query({
      keepUnusedDataFor: 3600,
      query: (quoteId) => ({
        url: `${cpq_uri}/disabled-quote-recipes/quote/${quoteId}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    upsertQuoteRecipeState: build.mutation({
      query: (payload) => ({
        method: 'POST',
        body: payload,
        url: `${cpq_uri}/disabled-quote-recipes`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getCpqObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${cpq_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postCpqApiQ: build.query({
      query: ({ pathName }) => ({
        method: 'POST',
        url: `${profiler_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    downloadPlanUsageExcel: build.mutation({
      query: ({ planId, scopeNumber, entityType }) => ({
        method: 'GET',
        url: `${docgen_uri}/download-plan-usage-excel/${planId}?scopeNumber=${scopeNumber}&entityType=${entityType}`,
        responseHandler: async (response: Response) => {
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          return await response.blob();
        }
      }),
      transformResponse: (response: Blob) => response
    })
  }),
  keepUnusedDataFor: 3600,
  reducerPath: 'cpqAPI',
  tagTypes: ['QT']
});

export const {
  useCloneCpqObjectMutation,
  useGetAllQuotesQuery,
  useFilterQuoteMutation,
  useGetAssetLineItemByQuoteIdQuery,
  useGetQuoteLineItemByQuoteIdQuery,
  useGenerateAssetLineItemsMutation,
  useDeleteQuoteMutation,
  useDeleteQuoteLineItemsQuery,
  useUpsertQuoteMutation,
  useUpsertQuoteLineItemMutation,
  useGetAllCpqObjectsQuery,
  useDeleteCpqObjectByIdMutation,
  useFilterCpqEntityMutation,
  useUpsertCpqObjectMutation,
  useGetTimeLocationQuoteAssociationByQuoteIdQuery,
  useGetTimeLocationRecipeAssociationByRecipeIdQuery,
  useGetTLDataByQuoteIdQuery,
  useGetRecipesStateByQuoteIdQuery,
  useUpsertQuoteRecipeStateMutation,
  useGetCpqObjectQuery,
  usePostCpqApiQQuery,
  useDownloadPlanUsageExcelMutation
} = cpqAPI;

export default cpqAPI;
