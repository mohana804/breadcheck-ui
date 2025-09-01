/* eslint-disable sort-keys */

import { createApi } from '@reduxjs/toolkit/query/react';
import { each, filter, isEmpty, map } from 'lodash';

import { mapBagRowsResponseForStore } from '@/utils/bagUtils';
import { mapRowsResponseForStore } from '@/utils/commonUtils';

import staggeredBaseQueryWithBailOut from './retryAPI';

const pricing_engine_uri = `${process.env.NEXT_PUBLIC_PRICING_ENGINE_API_URI}`;
const pricing_engine_uri_bags = `${process.env.NEXT_PUBLIC_PRICING_ENGINE_API_URI}/bags`;

const bagAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(pricing_engine_uri_bags),
  keepUnusedDataFor: 3600,
  reducerPath: 'bagAPI',
  tagTypes: ['Bag', 'SGROUP'],
  endpoints: (builder) => ({
    initializeBag: builder.query({
      query: ({ quoteId, contractId, revenueEntitlementId }) => ({
        body: { contractId, quoteId, revenueEntitlementId },
        keepUnusedDataFor: 0,
        method: 'POST',
        url: `${pricing_engine_uri_bags}/initialize-bag`
      })
    }),
    getBagByConfigId: builder.query({
      keepUnusedDataFor: 0,
      // eslint-disable-next-line no-unused-vars
      query: (configId) => ({
        url: `${pricing_engine_uri_bags}/bag?parentConfigurationId=${configId}`
        // url: `${pricing_engine_uri_bags}/bag?parentConfigurationId=95b70f50-9d93-48ee-9d34-a947b23afa2d`
      }),
      transformResponse: (response: any) => {
        return {
          configuration: response?.data?.productConfiguration,
          sheetIds: map(response?.data?.lineItems, (lineItem) => lineItem.sheetId),
          lineItems: response?.data?.lineItems,
          totals: response?.data?.summary,
          tlLineItems: response?.data?.tlLineItems,
          //This is for  updating action label add to cart to In the cart in catalog
          lineItemByProductId: mapRowsResponseForStore(response?.data?.lineItems, 'productId'),
          summary: response?.data?.summary
        };
      }
    }),
    getBagBySheetId: builder.query({
      keepUnusedDataFor: 0,
      query: (sheetId) => ({
        url: `${pricing_engine_uri_bags}/bag?sheetId=${sheetId}`
      }),
      transformResponse: (response: any, ...arg) => {
        return {
          sheetId: arg[1],
          lineItems: mapBagRowsResponseForStore(response?.data?.lineItems),
          totals: response?.data?.summary,
          //This is for  updating action label add to cart to In the cart in catalog
          lineItemByProductId: mapRowsResponseForStore(response?.data?.lineItems, 'productId')
        };
      }
    }),
    getSheetsByConfigId: builder.query({
      keepUnusedDataFor: 0,
      query: (configId) => ({
        url: `${pricing_engine_uri_bags}/sheet-configuration-data?parentConfigId=${configId}`
      }),
      transformResponse: (response: any) => response?.data
    }),

    addToBag: builder.mutation({
      async queryFn({ requestBody }, ...restArgs) {
        const fetchWithBQ = restArgs[2];

        const addToBagPromises = [
          !isEmpty(requestBody) && !isEmpty(requestBody?.priceListItemDTOs)
            ? await fetchWithBQ({
                body: requestBody,
                method: 'POST',
                url: `${pricing_engine_uri_bags}/add-to-bag`
              })
            : []
        ];
        const addToBagResponses: any[] = await addToBagPromises;
        const failedAddToBagProducts: any[] = map(
          filter(addToBagResponses, (resp: any) => resp?.error?.status === 500),
          (failedResponse: any) => failedResponse?.error?.data?.message
        );
        if (!isEmpty(failedAddToBagProducts)) {
          return { error: failedAddToBagProducts?.join(',') };
        } else {
          const resp = addToBagResponses?.[0]?.data;
          return { data: resp };
        }
      }
      // keepUnusedDataFor: 0
    }),

    getCustomerBundleProducts: builder.query({
      query: (configId) => ({
        cache: 'no-cache',
        keepUnusedDataFor: 0,
        url: `${pricing_engine_uri_bags}/customer-bundle-products?parentConfigurationId=${configId}`
      })
    }),

    updateBag: builder.mutation({
      async queryFn({ lineItems, productConfiguration }, ...restArgs) {
        const fetchWithBQ = restArgs[2];
        const updatePromises = [
          !isEmpty(lineItems)
            ? await fetchWithBQ({
                body: { lineItems, productConfiguration },
                method: 'PUT',
                url: `${pricing_engine_uri_bags}/`
              })
            : []
        ];
        const updateResponses: any = await updatePromises;
        return { data: updateResponses?.data ? updateResponses?.data : [] };
      }
    }),

    repriceBag: builder.mutation({
      async queryFn({ lineItems, parentConfigurationId, currencyIsoCode, upSell = false }, ...restArgs) {
        const fetchWithBQ = restArgs[2];
        // console.log(parentConfigurationId);
        let repricePromises = [];
        if (!isEmpty(lineItems)) {
          repricePromises.push(
            await fetchWithBQ({
              body: { lineItems, parentConfigurationId, currencyIsoCode, upSell },
              method: 'POST',
              url: `${pricing_engine_uri_bags}/reprice-bag`
            })
          );
        }
        const repriceResponses: any = await repricePromises;
        const failureMessages: any[] = [];
        each(
          filter(repriceResponses, (repriceResponse) => repriceResponse?.error?.status === 500),
          (failedResponse) => failureMessages.push(failedResponse?.error?.data?.data)
        );
        if (!isEmpty(failureMessages)) {
          return { error: failureMessages?.join(',') };
        } else {
          return { data: repriceResponses?.flat()?.[0]?.data?.data };
        }
      }
      // keepUnusedDataFor: 0
    }),

    deleteBagItems: builder.mutation({
      async queryFn({ lineItemIds }, ...restArgs) {
        const fetchWithBQ = restArgs[2];
        const deletePromises = [
          !isEmpty(lineItemIds)
            ? await fetchWithBQ({
                body: { lineItemIds: lineItemIds },
                method: 'DELETE',
                url: `${pricing_engine_uri_bags}/line-item/by-ids`
              })
            : []
        ];
        const repriceResponses: any = await Promise.all(deletePromises);
        return { data: repriceResponses?.data };
      }
      // keepUnusedDataFor: 0
    }),
    getSummaryGroupsByConfigId: builder.query({
      async queryFn(...queryParams) {
        const [configId, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const getSummaryResponse: any = await fetchWithBQ({
          url: `${pricing_engine_uri_bags}/summary-group/product-configuration/${configId}`
        });
        if (getSummaryResponse?.data?.data) {
          await dispatch(bagAPI.endpoints.getBagByConfigId.initiate(configId, { forceRefetch: true }));
        }
        return { data: getSummaryResponse?.data?.data };
      },
      keepUnusedDataFor: 0,
      providesTags: ['SGROUP']
    }),

    getCustomSummaryGroupsByConfigId: builder.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${pricing_engine_uri_bags}/custom-summary-group`
      })
    }),

    updateSummaryGroups: builder.mutation({
      invalidatesTags: ['SGROUP'],
      query: (payload) => ({
        body: payload,
        method: 'PUT',
        url: `${pricing_engine_uri_bags}/summary-group`
      })
    }),
    executeSGRecipes: builder.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${pricing_engine_uri_bags}/execute-sg-recipes`
      })
    }),
    executeProfilingByType: builder.mutation({
      query: ({ payload, type = 'price' }) => ({
        body: payload,
        method: 'POST',
        url:
          type?.toLowerCase() === 'cost'
            ? `${pricing_engine_uri_bags}/execute-cost`
            : `${pricing_engine_uri_bags}/execute-profiling`
      })
    }),
    getBagApi: builder.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${pricing_engine_uri_bags}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getPriceGroupByParentConfigurationId: builder.query({
      query: (id) => ({
        url: `${pricing_engine_uri_bags}/price-group-line-item/parent-configuration/${id}?isActive=true`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getPricingEngineApi: builder.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${pricing_engine_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postPricingEngineApi: builder.mutation({
      query: ({ pathName, payload }) => ({
        body: payload,
        method: 'POST',
        url: `${pricing_engine_uri}/${pathName}`
      })
    })
  })
});

export const {
  useInitializeBagQuery,
  useAddToBagMutation,
  useGetBagByConfigIdQuery,
  useGetBagBySheetIdQuery,
  useGetCustomerBundleProductsQuery,
  useGetSheetsByConfigIdQuery,
  useRepriceBagMutation,
  useUpdateBagMutation,
  useDeleteBagItemsMutation,
  useGetSummaryGroupsByConfigIdQuery,
  useGetCustomSummaryGroupsByConfigIdMutation,
  useUpdateSummaryGroupsMutation,
  useExecuteSGRecipesMutation,
  useExecuteProfilingByTypeMutation,
  useGetBagApiQuery,
  useGetPriceGroupByParentConfigurationIdQuery,
  useGetPricingEngineApiQuery,
  usePostPricingEngineApiMutation
} = bagAPI;

export default bagAPI;
