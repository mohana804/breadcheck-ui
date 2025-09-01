import { createApi } from '@reduxjs/toolkit/query/react';
import { isArray, isEmpty, isObject } from 'lodash';

import staggeredBaseQueryWithBailOut from './retryAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;
const admin_setup_redis_url = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI_REDIS;

const setupAPI = createApi({
  reducerPath: 'setupAPI',
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    getAllSetupObjects: build.query({
      keepUnusedDataFor: 3600,
      query: ({ isActive = true, pathName, page = 0, size = 10, hideDefautParams }) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/${pathName}?isActive=${isActive}&page=${page}&size=${size}`,
        url: `${admin_setup_uri}/${pathName}${hideDefautParams ? '' : `?isActive=${isActive}`}`
        // url: `${admin_setup_redis_url}/${pathName}?isActive=${isActive}&page=${page}&size=${size}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    deleteSetupObjectById: build.mutation({
      async queryFn(...queryParams: any[]) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const { model, id, pathName, getAllPathName } = requestBody;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          method: 'DELETE',
          url: `${admin_setup_uri}/${pathName}?id=${id}`
        });
        if (getAllPathName) {
          const status = response?.data?.statusCode;
          if (status === 200 || status === 201) {
            const { refetch: refetchAll } = dispatch(
              setupAPI.endpoints.getAllSetupObjects.initiate({ model, pathName: getAllPathName })
            );
            refetchAll();
          }
        }
        return response;
      }
    }),
    deleteSetupObjectByIds: build.mutation({
      async queryFn(...queryParams: any[]) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const { model, payload, pathName, getAllPathName } = requestBody;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          body: payload,
          method: 'DELETE',
          url: `${admin_setup_uri}/${pathName}`
        });
        if (getAllPathName) {
          const status = response?.data?.statusCode;
          if (status === 200 || status === 201) {
            const { refetch: refetchAll } = dispatch(
              setupAPI.endpoints.getAllSetupObjects.initiate({ model, pathName: getAllPathName })
            );
            refetchAll();
          }
        }
        return response;
      }
    }),
    deleteCostComponentById: build.mutation({
      async queryFn(...queryParams: any[]) {
        const [requestBody, , , fetchWithBQ] = queryParams;
        const { costComponentId, pathName } = requestBody;
        const response: any = await fetchWithBQ({
          method: 'DELETE',
          url: `${admin_setup_uri}/${pathName}?costComponentId=${costComponentId}`
        });
        return response;
      }
    }),
    upsertSetupObject: build.mutation({
      async queryFn(...queryParams: any[]) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const { model, payload, pathName, getByIdPathName, getAllPathName } = requestBody;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${admin_setup_uri}/${pathName}`
        });
        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          if (getAllPathName) {
            const { refetch: refetchAll } = dispatch(
              setupAPI.endpoints.getAllSetupObjects.initiate({ model, pathName: getAllPathName })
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
                setupAPI.endpoints.getSetupObject.initiate({ model, pathName: `${getByIdPathName}/${id}` })
              );
              refetch();
            }
          }
        }
        return response;
      }
    }),
    filterSetupEntity: build.mutation({
      query: ({ filter, type, page, size, productId }) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/${type}/filter?productId=${productId}&page=${page}&size=${size}`,
        url: `${admin_setup_uri}/${type}/filter?productId=${productId}&page=${page}&size=${size}`,
        method: 'POST',
        body: filter
      }),
      transformResponse: (response: any) => {
        const resData = response?.data?.response;
        if (resData?.content) {
          return {
            continuationToken: response?.data?.continuationToken,
            data: resData.content,
            currentPage: resData.number + 1,
            totalPages: resData.totalPages,
            option: response?.data?.option || [],
            totalElements: resData.totalElements
          };
        }
        return resData;
      }
    }),
    getDiagramProfileById: build.mutation({
      async queryFn(...queryParams: any[]) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        // eslint-disable-next-line no-unused-vars
        const dispatch = _queryApi.dispatch;
        const { id } = requestBody;
        const response: any = await fetchWithBQ({
          keepUnusedDataFor: 0,
          method: 'GET',
          fromRedis: true,
          redisUrl: `${admin_setup_redis_url}/price-profile-diagrams?profile/${id}`,
          url: `${admin_setup_uri}/price-profile-diagrams/profile/${id}`
        });
        return response;
      }
    }),
    upsertDiagramProfile: build.mutation({
      async queryFn(...queryParams: any[]) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        // eslint-disable-next-line no-unused-vars
        const dispatch = _queryApi.dispatch;
        const { payload } = requestBody;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${admin_setup_uri}/price-profile-diagrams`
        });
        return response?.data;
      }
    }),
    updateDiagramProfile: build.mutation({
      async queryFn(...queryParams: any[]) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        // eslint-disable-next-line no-unused-vars
        const dispatch = _queryApi.dispatch;
        const { id, payload } = requestBody;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'PUT',
          url: `${admin_setup_uri}/price-profile-diagrams/${id}`
        });
        return response;
      }
    }),
    cloneSetupObject: build.mutation({
      query: ({ pathName }) => ({
        url: `${admin_setup_uri}/${pathName}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    deleteSetupObject: build.mutation({
      query: ({ pathName, payload }) => ({
        method: 'DELETE',
        url: `${admin_setup_uri}/${pathName}`,
        body: payload
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postSetupObject: build.mutation({
      query: ({ pathName, payload }) => ({
        method: 'POST',
        url: `${admin_setup_uri}/${pathName}`,
        body: payload
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getSetupObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${admin_setup_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    })
  })
});

export const {
  useGetAllSetupObjectsQuery,
  useDeleteSetupObjectByIdMutation,
  useDeleteSetupObjectByIdsMutation,
  useDeleteCostComponentByIdMutation,
  useUpsertSetupObjectMutation,
  useFilterSetupEntityMutation,
  useGetDiagramProfileByIdMutation,
  useUpsertDiagramProfileMutation,
  useUpdateDiagramProfileMutation,
  useCloneSetupObjectMutation,
  useDeleteSetupObjectMutation,
  usePostSetupObjectMutation,
  useGetSetupObjectQuery
} = setupAPI;

export default setupAPI;
