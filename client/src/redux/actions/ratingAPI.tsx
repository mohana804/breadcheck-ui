import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

const rating_uri = process.env.NEXT_PUBLIC_RATING_URI;

const ratingAPI = createApi({
  reducerPath: 'ratingAPI',
  baseQuery: staggeredBaseQueryWithBailOut(rating_uri),
  endpoints: (build) => ({
    deleteRatingObject: build.mutation({
      query: ({ pathName, payload }) => ({
        method: 'DELETE',
        url: `${rating_uri}/${pathName}`,
        body: payload
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postRatingObject: build.mutation({
      query: ({ pathName, payload }) => ({
        method: 'POST',
        url: `${rating_uri}/${pathName}`,
        body: payload
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getRatingObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${rating_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    })
  })
});

export const { useDeleteRatingObjectMutation, usePostRatingObjectMutation, useGetRatingObjectQuery } = ratingAPI;

export default ratingAPI;
