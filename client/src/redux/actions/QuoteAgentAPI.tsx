/* eslint-disable sort-keys */
import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

// Interface for chat request payload
interface ChatRequest {
  session_id: string;
  message: string;
}

// Interface for reset session request payload
interface ResetSessionRequest {
  session_id: string;
}

// Interface for chat response
interface ChatResponse {
  session_id: string;
  response: string;
  completed: boolean;
  quote_details: Record<string, any>;
  statusCode: number;
}

const Quote_Agent_uri = process.env.NEXT_PUBLIC_REDIRECT_URI;

const quoteAgentAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(Quote_Agent_uri),
  endpoints: (build) => ({
    postChatWithAgent: build.mutation<ChatResponse, ChatRequest>({
      query: ({ session_id, message }) => ({
        url: '/chat',
        method: 'POST',
        body: { session_id, message },
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json'
        }
      })
    }),
    postResetAgentSession: build.mutation<string, ResetSessionRequest>({
      query: ({ session_id }) => ({
        url: '/agent/reset-session',
        method: 'POST',
        body: { session_id },
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json'
        }
      })
    }),
    postChatWithPricebookAgent: build.mutation<ChatResponse, ChatRequest>({
      query: ({ session_id, message }) => ({
        url: '/agent/pricebook/chat',
        method: 'POST',
        body: { session_id, message },
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json'
        }
      })
    }),
    postResetPricebookAgentSession: build.mutation<string, ResetSessionRequest>({
      query: ({ session_id }) => ({
        url: '/agent/pricebook/reset-session',
        method: 'POST',
        body: { session_id },
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json'
        }
      })
    }),
    postChatWithSupervisorAgent: build.mutation<ChatResponse, ChatRequest>({
      query: ({ session_id, message }) => {
        console.log('API Request:', {
          url: `${Quote_Agent_uri}`,
          method: 'POST',
          body: { session_id, message }
        });
        return {
          url: '/quote-agent/api/chat',
          method: 'POST',
          body: { session_id, message },
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json'
          }
        };
      }
    }),
    postClearSupervisorSession: build.mutation<string, ResetSessionRequest>({
      query: ({ session_id }) => {
        console.log('API Request:', {
          url: `${Quote_Agent_uri}/reset-session`,
          method: 'POST',
          body: { session_id }
        });
        return {
          url: '/quote-agent/api/agent/reset-session',
          method: 'POST',
          body: { session_id },
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json'
          }
        };
      }
    })
  }),
  keepUnusedDataFor: 60,
  reducerPath: 'quoteAgentAPI'
});

export const {
  usePostChatWithAgentMutation,
  usePostResetAgentSessionMutation,
  usePostChatWithPricebookAgentMutation,
  usePostResetPricebookAgentSessionMutation,
  usePostChatWithSupervisorAgentMutation,
  usePostClearSupervisorSessionMutation
} = quoteAgentAPI;

export default quoteAgentAPI;
