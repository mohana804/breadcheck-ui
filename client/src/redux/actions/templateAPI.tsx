import { createApi } from '@reduxjs/toolkit/query/react';
import { isArray, isEmpty, isObject } from 'lodash';

import { template_types } from '@/types/api';

import staggeredBaseQueryWithBailOut from './retryAPI';

export const template_uri = process.env.NEXT_PUBLIC_NOTIFICATIONS_URI;

const templateAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(template_uri),
  endpoints: (build) => ({
    filterTemplateEntity: build.mutation({
      // eslint-disable-next-line no-unused-vars
      query: ({ type, filter, page, size }) => ({
        //url: `${template_uri}/${type}/filter?page=${page}&size=${size}`,
        url: `${template_uri}/${template_types.contract}?event=${type}&isActive=true`,
        method: 'GET'
        //body: filter
      }),
      transformResponse: (response: any) => {
        const resData = response?.data;
        if (resData?.content) {
          return {
            continuationToken: response?.data?.continuationToken,
            data: resData.content,
            currentPage: resData.number + 1,
            totalPages: resData.totalPages,
            totalElements: resData.totalElements
          };
        }
        return resData;
      }
    }),
    filterTemplates: build.mutation({
      // eslint-disable-next-line no-unused-vars
      query: ({ type, filter, page, size }) => ({
        url: `${template_uri}/${template_types.contract}/filetypes?event=${filter?.filter?.entityType === 'Quote' ? 'Offer' : filter?.filter?.entityType}&filetype=docx&offset=0&limit=999`,
        method: 'GET'
      }),
      transformResponse: (response: any) => {
        const resData = response?.data;
        if (resData?.content) {
          return {
            continuationToken: response?.data?.continuationToken,
            data: resData.content,
            currentPage: resData.number + 1,
            totalPages: resData.totalPages,
            totalElements: resData.totalElements
          };
        }
        return resData;
      }
    }),
    getAllTemplateObjects: build.query({
      keepUnusedDataFor: 3600,
      query: ({ isActive = true, pathName }) => ({
        url: `${template_uri}/${pathName}?isActive=${isActive}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getTemplateObjectById: build.query({
      query: ({ id, pathName }) => ({
        url: `${template_uri}/${pathName}?id=${id}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    deleteTemplateObjectById: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const { id, pathName, getAllPathName } = requestBody;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          method: 'DELETE',
          url: `${template_uri}/${pathName}?id=${id}`
        });
        if (getAllPathName) {
          const status = response?.data?.statusCode;
          if (status === 200 || status === 201) {
            const { refetch: refetchAll } = dispatch(
              templateAPI.endpoints.getAllTemplateObjects.initiate({ pathName: getAllPathName })
            );
            refetchAll();
          }
        }
        return response;
      }
    }),
    upsertTemplateObject: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const { model, payload, pathName, getByIdPathName, getAllPathName } = requestBody;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${template_uri}/${pathName}`
        });
        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          if (getAllPathName) {
            const { refetch: refetchAll } = dispatch(
              templateAPI.endpoints.getAllTemplateObjects.initiate({ model, pathName: getAllPathName })
            );
            refetchAll();
          }

          if (getByIdPathName) {
            const id =
              isArray(response?.data?.data) && !isEmpty(response?.data?.data)
                ? response?.data?.data[0]?.id
                : isObject(response?.data?.data)
                  ? response?.data?.data?.id
                  : null;
            if (id) {
              const { refetch } = dispatch(
                templateAPI.endpoints.getTemplateObjectById.initiate({ id, model, pathName: getByIdPathName })
              );
              refetch();
            }
          }
        }
        return response;
      }
    })
  }),
  keepUnusedDataFor: 60,
  reducerPath: 'templateAPI'
});

export const {
  useFilterTemplateEntityMutation,
  useFilterTemplatesMutation,
  useGetAllTemplateObjectsQuery,
  useGetTemplateObjectByIdQuery,
  useDeleteTemplateObjectByIdMutation,
  useUpsertTemplateObjectMutation
} = templateAPI;

export default templateAPI;
