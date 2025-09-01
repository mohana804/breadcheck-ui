/* eslint-disable sort-keys */
import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from '../retryAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;
const admin_setup_redis_url = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI_REDIS;

const attributeAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    getAllAttributeValues: build.query({
      query: () => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/attribute-values`,
        url: `${admin_setup_uri}/attribute-values`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getAttributeValuesByAttributeId: build.query({
      query: (id) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/attribute-values/attribute/${id}`,
        url: `${admin_setup_uri}/attribute-values/attribute/${id}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getAttributeValuesByAttributeIds: build.query({
      query: (attributeIds) => ({
        body: attributeIds,
        method: 'POST',
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/attribute-values/attribute-ids`,
        url: `${admin_setup_uri}/attribute-values/attribute-ids`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getAttributeValuesByProductId: build.query({
      query: (productId) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/attribute-values/productId/${productId}`,
        url: `${admin_setup_uri}/attribute-values/productId/${productId}`
      }),
      transformResponse: (response: any) => response?.data
    })
  }),
  keepUnusedDataFor: 3600,
  reducerPath: 'attributeAPI',
  tagTypes: ['ATTR']
});

export const {
  useGetAttributeValuesByProductIdQuery,
  useGetAttributeValuesByAttributeIdQuery,
  useGetAllAttributeValuesQuery,
  useGetAttributeValuesByAttributeIdsQuery
} = attributeAPI;

export default attributeAPI;
