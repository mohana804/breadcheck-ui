import { BaseQueryFn, createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const rasa_uri = process.env.NEXT_PUBLIC_RASA_URI;
const rasa_upload_file_url = process.env.NEXT_PUBLIC_QPILOT_DATA_ANALYSIS_URI;

const baseQuery: BaseQueryFn = (...baseQueryArgs) => {
  const [args] = baseQueryArgs;

  // Set base URL based on the fetch args URL.
  const baseUrl = args.url?.endsWith('/upload') ? rasa_upload_file_url : rasa_uri;

  return fetchBaseQuery({
    baseUrl,
    prepareHeaders: async (headers) => {
      // Set headers based on the fetch args URL.
      if (args.url?.endsWith('/upload')) {
        // ...
      }
      return headers;
    }
  })(...baseQueryArgs);
};

const rasaAPI = createApi({
  reducerPath: 'rasaAPI',
  baseQuery,
  endpoints: (build) => ({
    sendMessage: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `/webhooks/rest/webhook`
      })
    }),
    getStatus: build.query({
      query: () => ({
        method: 'GET',
        url: `/status`
      })
    }),
    uploadFile: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `/upload`
      })
    }),
    associateClauses: build.mutation({
      query: ({ payload, conversationId }) => ({
        body: payload,
        method: 'POST',
        url: `/conversations/${conversationId}/trigger_intent`
      })
    })
  })
});
export const { useSendMessageMutation, useGetStatusQuery, useUploadFileMutation, useAssociateClausesMutation } =
  rasaAPI;

export default rasaAPI;
