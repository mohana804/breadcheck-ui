import { createApi } from '@reduxjs/toolkit/query/react';

import { ApiPathNames } from '@/constants/entity';

import staggeredBaseQueryWithBailOut from '../retryAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;

const catalogAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    upsertCustomerCatalog: build.mutation({
      query: (payload) => ({
        url: `${admin_setup_uri}/createCustomerCatalog`,
        method: 'POST',
        body: payload
      }),
      transformResponse: (response: any) => {
        return response.data;
      }
    }),
    cloneCFE: build.mutation({
      query: (payload) => ({
        method: 'POST',
        url: `${admin_setup_uri}/customerBundle/clone`,
        body: payload
      }),
      transformResponse: (response: any) => {
        return response.data;
      }
    }),
    deleteCatalogObjectApi: build.mutation({
      query: ({ payload, pathName }) => ({
        method: 'DELETE',
        body: payload,
        url: `${admin_setup_uri}/${pathName}`
      })
    }),
    getCatalogObjectApi: build.query({
      query: ({ pathName }) => ({
        method: 'GET',
        url: `${admin_setup_uri}/${pathName}`
      }),
      transformResponse: (response: any) => response.data
    }),
    getAllCatalogsWithProductsApi: build.query({
      queryFn: async (...queryParams) => {
        const [payload, , , fetchWithBQ] = queryParams;
        const response: any = await fetchWithBQ({
          url: `${admin_setup_uri}/${payload.pathName}`,
          method: 'GET'
        });

        const updatedData = await Promise.all(
          response.data.data.map(async (item: any) => {
            try {
              const productLinesResponse: any = await fetchWithBQ({
                url: `${ApiPathNames.Catalog.catalog_products_lines}?catalogId=${item.id}`,
                method: 'GET'
              });

              item.child = productLinesResponse.data.data;
              return item;
            } catch {
              item.child = [];
              return item;
            }
          })
        );
        return { data: updatedData };
      }
    })
  }),
  reducerPath: 'catalogApi'
});
export const {
  useUpsertCustomerCatalogMutation,
  useCloneCFEMutation,
  useDeleteCatalogObjectApiMutation,
  useGetCatalogObjectApiQuery,
  useGetAllCatalogsWithProductsApiQuery
} = catalogAPI;

export default catalogAPI;
