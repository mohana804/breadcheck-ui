import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;
const admin_setup_redis_url = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI_REDIS;

const dynamicAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    deleteDynamicLayoutById: build.mutation({
      query: ({ id }) => ({
        url: `${admin_setup_uri}/dynamicLayout/${id}`,
        method: 'DELETE'
      }),
      transformResponse: (response: any) => {
        return response.data;
      }
    }),
    getAllDynamicLayout: build.query({
      providesTags: ['DYN'],
      query: ({ page = 0, size = 10 }) => ({
        // eslint-disable-next-line max-len
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/dynamic-layouts?page=${page}&size=${size}`,
        url: `${admin_setup_uri}/dynamic-layouts?page=${page}&size=${size}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getDynamicLayoutById: build.query({
      providesTags: ['DYN'],
      query: ({ id }) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/dynamic-layouts/${id}`,
        url: `${admin_setup_uri}/dynamic-layouts/${id}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    upsertDynamicLayout: build.mutation({
      query: (payload) => ({
        url: `${admin_setup_uri}/dynamic-layouts`,
        method: 'POST',
        body: payload
      }),
      transformResponse: (response: any) => {
        return response.data;
      }
    })
  }),
  reducerPath: 'dynamicAPI',
  tagTypes: ['DYN']
});

export const {
  useDeleteDynamicLayoutByIdMutation,
  useGetAllDynamicLayoutQuery,
  useGetDynamicLayoutByIdQuery,
  useUpsertDynamicLayoutMutation
} = dynamicAPI;

export default dynamicAPI;
