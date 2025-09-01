import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

const billing_uri = process.env.NEXT_PUBLIC_BILLING_URI;

const billingAPI = createApi({
  reducerPath: 'billingAPI',
  baseQuery: staggeredBaseQueryWithBailOut(billing_uri),
  endpoints: (build) => ({
    getAllBillingObjects: build.query({
      keepUnusedDataFor: 3600,
      query: ({ pathName, offset, limit }) => ({ url: `${billing_uri}/${pathName}?offset=${offset}&limit=${limit}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getBillingObjectById: build.query({
      query: ({ id, pathName }) => ({ url: `${billing_uri}/${pathName}/${id}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    deleteBillingObjectById: build.mutation({
      query: ({ id, pathName }) => ({
        method: 'DELETE',
        url: `${billing_uri}/${pathName}/${id}`
      })
    }),
    upsertBillingObject: build.mutation({
      query: ({ pathName, payload }) => ({
        body: payload,
        method: 'POST',
        url: `${billing_uri}/${pathName}`
      })
    }),
    getBillingMetadata: build.query({
      keepUnusedDataFor: 3600,
      query: () => ({ url: `${billing_uri}/metadata` }),
      transformResponse: (response: any) => response?.data
    })
  })
});

export const {
  useGetAllBillingObjectsQuery,
  useGetBillingObjectByIdQuery,
  useDeleteBillingObjectByIdMutation,
  useUpsertBillingObjectMutation,
  useGetBillingMetadataQuery
} = billingAPI;

export default billingAPI;
