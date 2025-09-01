import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from '../retryAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;
const admin_setup_redis_url = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI_REDIS;
const apprvl_workflow_uri = process.env.NEXT_PUBLIC_APPRVL_WORKFLOW_URI;

const approvalAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    deleteApprovalProcessById: build.mutation({
      invalidatesTags: ['APRVL_PRO'],
      query: (id) => ({
        method: 'DELETE',
        url: `${admin_setup_uri}/approval-process/${id}`
      })
      // transformResponse: (response) => response?.data
    }),
    getApprovalProcessesByTargetObject: build.query({
      providesTags: ['APRVL_PRO'],
      // query: (targetObject, isActive=true) => ({
      //   url: `${admin_setup_uri}/approval-process/target-object/${targetObject}&isActive=${isActive}`
      // }),
      query: (targetObject, isActive = true) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/approval-process/target-object/${targetObject}&isActive=${isActive}`,
        url: `${admin_setup_uri}/approval-process/target-object/${targetObject}&isActive=${isActive}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getApprovalRequestTransactionByTargetObject: build.query({
      providesTags: ['APRVL_PRO'],
      query: ({ targetObject, isActive = true, page = 0, size = 10 }) => ({
        // eslint-disable-next-line max-len
        fromRedis: true,
        redisUrl: `${apprvl_workflow_uri}/approval-request/target-object/${targetObject}&isActive=${isActive}&page=${page}&size=${size}`,
        url: `${apprvl_workflow_uri}/approval-request/target-object/${targetObject}&isActive=${isActive}&page=${page}&size=${size}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    getApprovalStepsByProcessId: build.query({
      providesTags: ['APRVL_STP'],
      query: (id, isActive = true) => ({
        fromRedis: true,
        redisUrl: `${admin_setup_redis_url}/approval-steps/approvalProcessId/${id}&isActive=${isActive}`,
        url: `${admin_setup_uri}/approval-steps/approvalProcessId/${id}&isActive=${isActive}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    sendApprovalRequest: build.mutation({
      query: (payload) => ({
        body: payload,
        keepUnusedDataFor: 0,
        method: 'PUT',
        url: `${apprvl_workflow_uri}/approval-request/user-action`
      })
    }),
    sendForApproval: build.mutation({
      query: (payload) => ({
        body: payload,
        keepUnusedDataFor: 0,
        method: 'POST',
        url: `${apprvl_workflow_uri}/send-approvals`
      })
    }),
    getApprovalWorkflowObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${apprvl_workflow_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    })
  }),
  reducerPath: 'approvalAPI',
  tagTypes: ['APRVL_PRO', 'APRVL_STP']
});

export const {
  useDeleteApprovalProcessByIdMutation,
  useGetApprovalProcessesByTargetObjectQuery,
  useGetApprovalRequestTransactionByTargetObjectQuery,
  useGetApprovalStepsByProcessIdQuery,
  // useGetApprovalStepsesByTargetObjectQuery,
  useSendApprovalRequestMutation,
  useSendForApprovalMutation,
  useGetApprovalWorkflowObjectQuery
} = approvalAPI;

export default approvalAPI;
