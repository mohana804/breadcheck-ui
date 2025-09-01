/* eslint-disable sort-keys */
import { createApi } from '@reduxjs/toolkit/query/react';
import { each, filter, map } from 'lodash';

import attributeAPI from './attributeAPI';
import staggeredBaseQueryWithBailOut from '../retryAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;
const admin_setup_redis_url = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI_REDIS;

const productAttributeGroupAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    getPAGByProductId: build.query({
      query: ({ productIds }) => {
        return {
          body: productIds,
          method: 'POST',
          fromRedis: true,
          redisUrl: `${admin_setup_redis_url}/getPAGByProductId`,
          url: `${admin_setup_uri}/getPAGByProductId`
        };
      },
      transformResponse: (response: any) => response?.data
    }),
    getPAGAndValuesByProductId: build.query({
      async queryFn({ model, productIds }, ...restArgs) {
        // console.log("Request:: ", model, productIds);
        const _queryApi = restArgs[0];
        // const fetchWithBQ = restArgs[2];
        const productAGResponse: any = await _queryApi.dispatch(
          productAttributeGroupAPI?.endpoints?.getPAGByProductId?.initiate({
            model: model,
            productIds: productIds
          })
        );
        if (productAGResponse.isError) {
          return { error: productAGResponse.error };
        }
        // Picking attribute Id's to get their values
        const agMapByAttributeId: any = {};
        const allAttrIds: string[] = [];

        each(productAGResponse?.data, (response: any) => {
          each(response?.attributeGroups, (eachAttrGrp) => {
            each(eachAttrGrp?.attributes, (eachAttr) => {
              agMapByAttributeId[eachAttr.id] = { ...eachAttrGrp };
              if (!allAttrIds.includes(eachAttr?.id)) {
                allAttrIds.push(eachAttr?.id);
              }
            });
          });
        });
        let attrValuesResponse: any;
        if (allAttrIds.length > 0) {
          attrValuesResponse = await _queryApi.dispatch(
            attributeAPI.endpoints.getAttributeValuesByAttributeIds.initiate(allAttrIds)
          );
        }

        const attributeGroupValuesMap = map(productAGResponse?.data, (response: any) => {
          return {
            attributeGroups: map(response?.attributeGroups, (eachAttrGrp) => ({
              ...eachAttrGrp,
              attributes: map(eachAttrGrp?.attributes, (eachAttr) => {
                return {
                  ...eachAttr,
                  attributeValues: filter(attrValuesResponse?.data, (e) => e?.attributeId === eachAttr.id)
                };
              })
            }))
          };
        });
        // console.log("attributeGroupValuesMap:: ", attributeGroupValuesMap);
        return { data: attributeGroupValuesMap };
      }
    }),
    upsertProductAttributeGroup: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const { model, payload } = requestBody;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${admin_setup_uri}/productAttributeGroup`
        });
        const status = response?.data?.statusCode;
        if ((status === 200 || status === 201) && response?.data?.data?.productId) {
          const { refetch } = dispatch(
            productAttributeGroupAPI.endpoints.getPAGByProductId.initiate({
              model,
              productIds: [response?.data?.data?.productId]
            })
          );
          refetch();
          return response;
        }
        return response;
      }
    })
  }),
  keepUnusedDataFor: 3600,
  reducerPath: 'productAttributeGroupAPI'
});

export const { useGetPAGByProductIdQuery, useGetPAGAndValuesByProductIdQuery, useUpsertProductAttributeGroupMutation } =
  productAttributeGroupAPI;

export default productAttributeGroupAPI;
