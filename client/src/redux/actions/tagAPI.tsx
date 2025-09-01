import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;
const admin_setup_redis_url = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI_REDIS;

const tagAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    deleteTags: build.mutation({
      invalidatesTags: ['TAG'],
      query: (requestBody) => ({
        body: { tagIds: requestBody },
        method: 'DELETE',
        url: `${admin_setup_uri}/tags`
      })
    }),
    getAllTags: build.query({
      keepUnusedDataFor: 3600,
      providesTags: ['TAG'],
      // query: () => ({ url: `${admin_setup_uri}/tag/all` }),
      query: () => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/tags`,
        url: `${admin_setup_uri}/tags`
      }),
      transformResponse: (response: any) => response?.data
    }),
    upsertTag: build.mutation({
      invalidatesTags: ['TAG'],
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${admin_setup_uri}/tags`
      })
    })
  }),
  keepUnusedDataFor: 60,
  reducerPath: 'tagAPI',
  tagTypes: ['TAG']
});
export const { useDeleteTagsMutation, useGetAllTagsQuery, useUpsertTagMutation } = tagAPI;

export default tagAPI;
