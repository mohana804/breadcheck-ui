import { createApi } from '@reduxjs/toolkit/query/react';
import { isEmpty, map } from 'lodash';

import staggeredBaseQueryWithBailOut from '../retryAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;

const priceListItemAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    getPriceListItemsByProductIds: build.query({
      query: ({ productIds }) => ({
        body: productIds,
        fromRedis: true,
        redisUrl: `/price-list-items/by-products`,
        method: 'POST',
        url: `${admin_setup_uri}/price-list-items/by-products`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getPriceListItemsByIds: build.query({
      query: ({ ids }) => ({
        body: ids,
        fromRedis: true,
        redisUrl: `/price-list-items/by-ids`,
        method: 'POST',
        url: `${admin_setup_uri}/price-list-items/by-ids`
      }),
      transformResponse: (response: any) => response?.data
    }),
    upsertPriceListItem: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const { payload } = requestBody;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${admin_setup_uri}/price-list-items`
        });
        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          const productIds = map(payload, (e) => e?.productId);
          if (!isEmpty(productIds)) {
            const { refetch } = dispatch(
              priceListItemAPI.endpoints.getPriceListItemsByProductIds.initiate({
                productIds
              })
            );
            refetch();
          }
          return response;
        }
        return response;
      }
    })
  }),
  keepUnusedDataFor: 3600,
  reducerPath: 'priceListItemAPI',
  tagTypes: ['PLI']
});

export const { useGetPriceListItemsByIdsQuery, useGetPriceListItemsByProductIdsQuery, useUpsertPriceListItemMutation } =
  priceListItemAPI;

export default priceListItemAPI;
