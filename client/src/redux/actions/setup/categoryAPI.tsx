/* eslint-disable sort-keys */
/* eslint-disable no-unsafe-optional-chaining */
import { createApi } from '@reduxjs/toolkit/query/react';
import isEmpty from 'lodash-es/isEmpty';

import { ApiPathNames } from '@/constants/entity';

import staggeredBaseQueryWithBailOut from '../retryAPI';
import setupAPI from '../setupAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;
const admin_setup_redis_url = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI_REDIS;

const categoryAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    getCategoryById: build.query({
      query: ({ id, isActive = true }) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/searchByCategory?categoryId=${id}&isActive=${isActive}`,
        url: `${admin_setup_uri}/searchByCategory?categoryId=${id}&isActive=${isActive}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    upsertCategory: build.mutation({
      async queryFn(...queryParams) {
        const [payload, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${admin_setup_uri}/categories`
        });

        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          const { refetch: refetchAll } = dispatch(
            setupAPI.endpoints.getAllSetupObjects.initiate({ pathName: ApiPathNames.Setup.category })
          );
          const id = !isEmpty(response?.data?.data) && response?.data?.data[0]?.id;
          refetchAll();
          if (id) {
            const { refetch } = dispatch(categoryAPI.endpoints.getCategoryById.initiate({ id, isActive: true }));
            refetch();
          }
          return response;
        }
        return response;
      }
    }),
    refreshCategoryAssociations: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        keepUnusedDataFor: 0,
        method: 'POST',
        url: `${admin_setup_uri}/refreshSelectedCategoryAssociations`
      })
    }),
    getProductsByCategoryId: build.query({
      query: (id) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/product-category-association/category/${id}`,
        url: `${admin_setup_uri}/product-category-association/category/${id}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    deleteProductCategoryAsscById: build.mutation({
      async queryFn(...queryParams) {
        const [payload, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'DELETE',
          url: `${admin_setup_uri}/product-category-association`
        });
        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          const { refetch: refetchAll } = dispatch(categoryAPI.endpoints.getAllProductCategoryAsscs.initiate(true));
          refetchAll();
          return response;
        }
        return response;
      }
    }),
    getAllProductCategoryAsscs: build.query({
      query: (isActive = true) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/product-category-association?isActive=${isActive}`,
        url: `${admin_setup_uri}/product-category-association?isActive=${isActive}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    upsertProductCategoryAssc: build.mutation({
      async queryFn(...queryParams) {
        const [payload, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${admin_setup_uri}/product-category-association`
        });

        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          const { refetch: refetchAll } = dispatch(categoryAPI.endpoints.getAllProductCategoryAsscs.initiate(true));
          refetchAll();
          return response;
        }
        return response;
      }
    })
  }),
  keepUnusedDataFor: 3600,
  reducerPath: 'categoryAPI',
  tagTypes: ['CAT, CATPROD']
});

export const {
  useGetCategoryByIdQuery,
  useUpsertCategoryMutation,
  useRefreshCategoryAssociationsMutation,
  useGetProductsByCategoryIdQuery,
  useDeleteProductCategoryAsscByIdMutation,
  useGetAllProductCategoryAsscsQuery,
  useUpsertProductCategoryAsscMutation
} = categoryAPI;

export default categoryAPI;
