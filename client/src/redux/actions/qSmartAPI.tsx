import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

const qsmart_uri = process.env.NEXT_PUBLIC_QSMART_URI;

const qSmartAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(qsmart_uri),
  endpoints: (build) => ({
    getAllQSmartObjects: build.query({
      query: ({ pathName, page = 0, size = 10 }) => ({ url: `${qsmart_uri}/${pathName}?page=${page}&size=${size}` }),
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
    getQSmartObjectsByParent: build.query({
      query: ({ pathName }) => ({ url: `${qsmart_uri}/${pathName}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getQSmartObjectById: build.query({
      query: ({ id, pathName }) => ({ url: `${qsmart_uri}/${pathName}/${id}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    upsertQSmartObject: build.mutation({
      query: ({ pathName, payload }) => ({
        body: payload,
        method: 'POST',
        url: `${qsmart_uri}/${pathName}`
      })
    }),
    updateQSmartObject: build.mutation({
      query: ({ pathName, payload }) => ({
        body: payload,
        method: 'PUT',
        url: `${qsmart_uri}/${pathName}`
      })
    }),
    deleteQSmartObjectById: build.mutation({
      query: ({ id, pathName }) => ({
        method: 'DELETE',
        url: `${qsmart_uri}/${pathName}/${id}`
      })
    }),
    getAllSubsPlans: build.query({
      query: ({ page, size }) => ({ url: `${qsmart_uri}/subscriptionplan?page=${page}&size=${size}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getAllSubsPlanTxs: build.query({
      query: ({ page, size }) => ({ url: `${qsmart_uri}/subscriptionplantransaction?page=${page}&size=${size}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getQSmartObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${qsmart_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    })
  }),
  reducerPath: 'qSmartAPI'
});

export const {
  useGetAllQSmartObjectsQuery,
  useGetQSmartObjectsByParentQuery,
  useGetQSmartObjectByIdQuery,
  useUpsertQSmartObjectMutation,
  useUpdateQSmartObjectMutation,
  useDeleteQSmartObjectByIdMutation,
  useGetAllSubsPlansQuery,
  useGetAllSubsPlanTxsQuery,
  useGetQSmartObjectQuery
} = qSmartAPI;

export default qSmartAPI;
