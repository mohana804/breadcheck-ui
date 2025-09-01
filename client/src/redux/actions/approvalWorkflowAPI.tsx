import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

const workflow_uri = process.env.NEXT_PUBLIC_APPROVAL_WORKFLOW_URI;

const approvalWorkflowAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(workflow_uri),
  reducerPath: 'approvalWorkflowAPI',
  endpoints: (build) => ({
    getWorkflow: build.query({
      query: ({ page = 0, size = 10, isListenerWorkflow = false }) => ({
        url: `${workflow_uri}/workflows?page=${page}&size=${size}&isListenerWorkflow=${isListenerWorkflow}`
      }),
      transformResponse: (response: any) => {
        const resData = response;
        if (resData) {
          return {
            data: resData.data
            // currentPage: resData.metadata.currentPage + 1,
            // totalPages: resData.metadata.totalPages,
            // totalElements: resData.metadata.totalCount
          };
        }
        return resData;
      }
    }),
    getPipelines: build.query({
      query: ({ page = 0, size = 10 }) => ({ url: `${workflow_uri}/pipelines?page=${page}&size=${size}` }),
      transformResponse: (response: any) => {
        const resData = response;
        if (resData) {
          return {
            data: resData?.data?.content || [],
            currentPage: resData.data.pageable.pageNumber + 1,
            totalPages: resData.data.totalPages,
            totalElements: resData.data.totalElements
          };
        }
        return resData;
      }
    }),
    getWorkflowById: build.query({
      // providesTags: ["QT"],
      query: (workflowId) => ({
        url: `${workflow_uri}/workflows/${workflowId}`
      }),
      transformResponse: (response: any) => response.data
    }),
    createWorkflow: build.mutation({
      query: ({ payload, isListenerWorkflow = false }) => ({
        body: payload,
        method: 'POST',
        url: `${workflow_uri}/workflows?isListenerWorkflow=${isListenerWorkflow}`
      }),
      transformResponse: (response: any) => response
    }),
    updateWorkflow: build.mutation({
      query: ({ payload, isListenerWorkflow = false }) => ({
        body: payload,
        method: 'POST',
        url: `${workflow_uri}/workflows?isListenerWorkflow=${isListenerWorkflow}`
      })
    }),
    publishWorkflow: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${workflow_uri}/workflows/${payload?.id}/publish?isPublished=${payload?.isPublished}`
      }),
      transformResponse: (response: any) => response
    }),
    deleteWorkflowById: build.mutation({
      query: ({ id }) => ({
        method: 'DELETE',
        url: `${workflow_uri}/workflows/${id}`
      })
    }),
    getApprovals: build.query({
      query: ({ status = 'PENDING' }) => ({
        url: `${workflow_uri}/approve/pipeline-steps?approvalStatus=${status}`
      }),
      transformResponse: (response: any) => {
        const resData = response;
        if (resData) {
          return {
            data: resData?.data?.content || []
          };
        }
        return resData;
      }
    }),
    approvePipelineStep: build.mutation({
      query: ({ pipelineId, payload }) => ({
        body: payload,
        method: 'POST',
        url: `${workflow_uri}/approve/user-task/pipeline-step/${pipelineId}`
      }),
      transformResponse: (response: any) => {
        const resData = response;
        if (resData) {
          return {
            data: resData.data
          };
        }
        return resData;
      }
    }),
    reassign: build.mutation({
      query: ({ id, newAssigneeId }) => ({
        method: 'POST',
        url: `${workflow_uri}/approve/user-task/reassign/pipeline-step/${id}?newAssigneeId=${newAssigneeId}`
      })
    }),
    getApprovalMatrices: build.query({
      query: ({ page = 0, size = 10 }) => ({ url: `${workflow_uri}/approval-matrices?page=${page}&size=${size}` }),
      transformResponse: (response: any) => {
        const resData = response;
        if (resData) {
          return {
            data: resData?.data?.content || []
          };
        }
        return resData;
      }
    }),
    getApprovalMatricesById: build.query({
      query: (id) => ({
        url: `${workflow_uri}/approval-matrices/${id}`
      }),
      transformResponse: (response: any) => response.data
    }),
    createApprovalMatrices: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${workflow_uri}/approval-matrices`
      }),
      transformResponse: (response: any) => response
    }),
    deleteApprovalMatricesById: build.mutation({
      query: ({ id }) => ({
        method: 'DELETE',
        url: `${workflow_uri}/approval-matrices/${id}`
      })
    }),
    executeWorkflow: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${workflow_uri}/workflows/execute`
      })
    })
  })
});
export const {
  useGetWorkflowQuery,
  useGetPipelinesQuery,
  useGetWorkflowByIdQuery,
  useCreateWorkflowMutation,
  useUpdateWorkflowMutation,
  usePublishWorkflowMutation,
  useDeleteWorkflowByIdMutation,
  useGetApprovalsQuery,
  useApprovePipelineStepMutation,
  useReassignMutation,
  useGetApprovalMatricesQuery,
  useGetApprovalMatricesByIdQuery,
  useCreateApprovalMatricesMutation,
  useDeleteApprovalMatricesByIdMutation,
  useExecuteWorkflowMutation
} = approvalWorkflowAPI;

export default approvalWorkflowAPI;
