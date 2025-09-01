import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

const workflow_uri = process.env.NEXT_PUBLIC_WORKFLOW_URI;

const workflowAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(workflow_uri),
  reducerPath: 'workflowAPI',
  endpoints: (build) => ({
    getWorkflow: build.query({
      query: ({ page = 0, size = 10 }) => ({ url: `${workflow_uri}/workflow?page=${page}&size=${size}` }),
      transformResponse: (response: any) => {
        const resData = response;
        if (resData) {
          return {
            data: resData.data,
            currentPage: resData.metadata.currentPage + 1,
            totalPages: resData.metadata.totalPages,
            totalElements: resData.metadata.totalCount
          };
        }
        return resData;
      }
    }),
    getHistory: build.query({
      query: ({ page = 0, size = 10 }) => ({ url: `${workflow_uri}/process?page=${page}&size=${size}` }),
      transformResponse: (response: any) => {
        const resData = response;
        if (resData) {
          return {
            data: resData.data,
            currentPage: resData.metadata.currentPage + 1,
            totalPages: resData.metadata.totalPages,
            totalElements: resData.metadata.totalCount
          };
        }
        return resData;
      }
    }),
    getWorkflowById: build.query({
      // providesTags: ["QT"],
      query: (workflowId) => ({
        url: `${workflow_uri}/workflow/${workflowId}`
      }),
      transformResponse: (response: any) => response
    }),
    createWorkflow: build.mutation({
      query: ({ payload }) => ({
        body: payload,
        method: 'POST',
        url: `${workflow_uri}/workflow`
      })
    }),
    updateWorkflow: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'PATCH',
        url: `${workflow_uri}/workflow/${payload?.id}`
      })
    }),
    publishWorkflow: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${workflow_uri}/workflow/${payload?.id}/publish?isPublished=${payload?.isPublished}`
      }),
      transformResponse: (response: any) => response
    }),
    deleteWorkflowById: build.mutation({
      query: ({ id }) => ({
        method: 'DELETE',
        url: `${workflow_uri}/workflow/${id}`
      })
    }),
    getNodeConfigurationById: build.query({
      // providesTags: ["QT"],
      query: (workflowId) => ({
        url: `${workflow_uri}/node-configuration/${workflowId}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    saveNodeConfigurationById: build.mutation({
      query: (payload) => ({
        body: payload?.data,
        method: 'POST',
        url: `${workflow_uri}/node-configuration/${payload?.id}`
      })
    })
  })
});
export const {
  useGetWorkflowQuery,
  useGetHistoryQuery,
  useGetWorkflowByIdQuery,
  useCreateWorkflowMutation,
  useUpdateWorkflowMutation,
  usePublishWorkflowMutation,
  useDeleteWorkflowByIdMutation,
  useGetNodeConfigurationByIdQuery,
  useSaveNodeConfigurationByIdMutation
} = workflowAPI;

export default workflowAPI;
