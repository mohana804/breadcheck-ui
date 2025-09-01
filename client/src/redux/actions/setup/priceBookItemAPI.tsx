import { createApi } from '@reduxjs/toolkit/query/react';

import { ApiPathNames } from '@/constants/entity';

import staggeredBaseQueryWithBailOut from '../retryAPI';
import setupAPI from '../setupAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;
const admin_setup_redis_url = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI_REDIS;

const priceBookItemAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    calculatePBIPrice: build.mutation({
      query: (id) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/calculatePrice?priceBookItemId=${id}`,
        url: `${admin_setup_uri}/calculatePrice?priceBookItemId=${id}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    deletePriceBookItemByIds: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          body: requestBody,
          keepUnusedDataFor: 0,
          method: 'DELETE',
          url: `${admin_setup_uri}/priceBookItem`
        });
        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          const { refetch } = dispatch(
            setupAPI.endpoints.getAllSetupObjects.initiate({
              pathName: ApiPathNames.Setup.priceBookItem
            })
          );
          refetch();
          return response;
        }
        return response;
      }
    }),
    getProductBundleForKit: build.mutation({
      query: ({ productId, pbId }) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/getProductBundleForKit?productId=${productId}&priceBookId=${pbId}`,
        url: `${admin_setup_uri}/getProductBundleForKit?productId=${productId}&priceBookId=${pbId}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getPriceBookItemsByPriceBookId: build.query({
      query: (id) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/getPriceBookItemByPriceBookId?priceBookId=${id}`,
        url: `${admin_setup_uri}/getPriceBookItemByPriceBookId?priceBookId=${id}`
      }),
      transformResponse: (response: any) => response?.data
    })
  }),
  keepUnusedDataFor: 3600,
  reducerPath: 'priceBookItemAPI',
  tagTypes: ['PLI']
});

export const {
  useCalculatePBIPriceMutation,
  useDeletePriceBookItemByIdsMutation,
  useGetProductBundleForKitMutation,
  useGetPriceBookItemsByPriceBookIdQuery
} = priceBookItemAPI;

export default priceBookItemAPI;
