import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from '../retryAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;
const product_search_uri = process.env.NEXT_PUBLIC_PRODUCT_SEARCH_URI;
const admin_setup_redis_url = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI_REDIS;

const productAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  reducerPath: 'productAPI',
  tagTypes: ['Product'],
  keepUnusedDataFor: 3600,
  refetchOnReconnect: true,
  endpoints: (build) => ({
    // Existing endpoints
    getAllProductBundles: build.query({
      query: () => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/productBundle/all`,
        url: '/productBundle/all'
      }),
      transformResponse: (response: any) => response?.data
    }),
    upsertProductBundle: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const { payload } = requestBody;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${admin_setup_uri}/productBundle`
        });
        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          const { refetch: refetchAll } = dispatch(productAPI.endpoints.getAllProductBundles.initiate(true));
          refetchAll();
          return response;
        }
        return response;
      }
    }),
    upsertProductKit: build.mutation({
      query: (body) => ({
        method: 'POST',
        body,
        url: `${admin_setup_uri}/productBundle/kit`
      })
    }),
    getProductKitById: build.query({
      query: (productId) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/productBundle?productBundleId=${productId}`,
        url: `${admin_setup_uri}/productBundle?productBundleId=${productId}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    searchBundle: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${product_search_uri}/chat`
      }),
      transformResponse: (response: any) => {
        return Object.keys(response)
          .filter((key) => key !== 'statusCode')
          .map((key) => response[key]);
      }
    })
  })
});

export const {
  useGetAllProductBundlesQuery,
  useUpsertProductBundleMutation,
  useUpsertProductKitMutation,
  useGetProductKitByIdQuery,
  useSearchBundleMutation
} = productAPI;

export default productAPI;
