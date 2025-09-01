import { createApi } from '@reduxjs/toolkit/query/react';
import filter from 'lodash-es/filter';

import { ApiPathNames } from '@/constants/entity';

import staggeredBaseQueryWithBailOut from './retryAPI';

const rbac_uri = process.env.NEXT_PUBLIC_RBAC_URI;

const rbacAPI = createApi({
  reducerPath: 'rbacApi',
  baseQuery: staggeredBaseQueryWithBailOut(rbac_uri),
  endpoints: (build) => ({
    getAllRbacObjects: build.query({
      keepUnusedDataFor: 3600,
      query: ({ pathName }) => ({ url: `${rbac_uri}/${pathName}` }),
      transformResponse: (response: any, meta, arg) => {
        if (arg?.pathName === ApiPathNames.Rbac.user) {
          const activeUsers = filter(response?.data, (user) => user?.isActive);
          return activeUsers;
        } else {
          return response?.data;
        }
      }
    }),
    getRbacObjectById: build.query({
      query: ({ id, pathName }) => ({ url: `${rbac_uri}/${pathName}/${id}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    deleteRbacObjectById: build.mutation({
      query: ({ id, pathName }) => ({
        method: 'DELETE',
        url: `${rbac_uri}/${pathName}/${id}`
      })
    }),
    upsertRbacObject: build.mutation({
      query: ({ pathName, payload }) => ({
        body: payload,
        method: 'POST',
        url: `${rbac_uri}/${pathName}`
      })
    }),
    getUserByRoleId: build.query({
      keepUnusedDataFor: 3600,
      query: (roleId) => ({ url: `${rbac_uri}/users/byRole?roleId=${roleId}` }),
      transformResponse: (response: any) => response?.data
    }),
    getPermissionsByUserId: build.query({
      keepUnusedDataFor: 3600,
      //query: () => ({ url: `${rbac_uri}/users/${getLocalStorage('uuid')}/permissions` }),
      query: () => ({ url: `${rbac_uri}/users/permissions` }),
      transformResponse: (response: any) => response?.data
    }),
    getRBACMetadata: build.query({
      keepUnusedDataFor: 3600,
      query: () => ({ url: `${rbac_uri}/metadata` }),
      transformResponse: (response: any) => response?.data
    })
  })
});

export const {
  useGetAllRbacObjectsQuery,
  useGetRbacObjectByIdQuery,
  useDeleteRbacObjectByIdMutation,
  useUpsertRbacObjectMutation,
  useGetUserByRoleIdQuery,
  useGetPermissionsByUserIdQuery,
  useGetRBACMetadataQuery
} = rbacAPI;

export default rbacAPI;
