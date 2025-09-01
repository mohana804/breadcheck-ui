import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

const auth_uri = process.env.NEXT_PUBLIC_AUTH_URI;

const authAPI = createApi({
  reducerPath: 'authApi',
  baseQuery: staggeredBaseQueryWithBailOut(auth_uri),
  endpoints: (build) => ({
    loginUser: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${auth_uri}/auth/users/login`
      })
    }),
    logoutUser: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${auth_uri}/auth/logout`
      })
    }),
    registerUser: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${auth_uri}/auth/users/register`
      })
    }),
    forgotPwd: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${auth_uri}/auth/users/forgot-password-request`
      })
    }),
    resetPwd: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${auth_uri}/auth/users/reset-password`
      })
    }),
    validateAuthToken: build.query({
      query: (token) => ({
        body: { token },
        method: 'POST',
        url: `${auth_uri}/auth/token/validate`
      })
    }),
    refreshToken: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${auth_uri}/auth/access-token/refresh`
      })
    }),
    validateToken: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${auth_uri}/auth/access-token/validate`
      })
    }),
    deletePreferenceById: build.mutation({
      // query: ({ id, type }) => ({
      query: () => ({
        method: 'DELETE',
        // url: `/delete?id=${id}&Preference=${type}`
        url: `${auth_uri}/preferences/userPreference`
      })
    }),
    getUserPreferences: build.query<any, any>({
      query: () => ({ url: `${auth_uri}/preferences/getUserPreference` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    upsertUserPreference: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${auth_uri}/preferences`
      })
    }),
    getIdmObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${auth_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postIdmObject: build.mutation({
      query: ({ pathName, payload }) => ({
        method: 'POST',
        url: `${auth_uri}/${pathName}`,
        body: payload
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    })
  })
});
export const {
  useLoginUserMutation,
  useLogoutUserMutation,
  useRegisterUserMutation,
  useRefreshTokenMutation,
  useValidateTokenMutation,
  useDeletePreferenceByIdMutation,
  useGetUserPreferencesQuery,
  useUpsertUserPreferenceMutation,
  useForgotPwdMutation,
  useValidateAuthTokenQuery,
  useResetPwdMutation,
  useGetIdmObjectQuery,
  usePostIdmObjectMutation
} = authAPI;

export default authAPI;
