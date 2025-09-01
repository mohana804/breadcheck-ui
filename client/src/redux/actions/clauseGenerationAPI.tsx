/* eslint-disable sort-keys */
import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

// Interface for NLP search response contract
interface NlpSearchContract {
  contractId: string;
  contractNumber: string;
  contractName: string;
  documents: Record<string, { content: string }[]>;
}

// Interface for summarize-replace-text request payload
interface SummarizeReplaceTextClause {
  id: string;
  replaceText: string;
}

interface SummarizeReplaceTextRequest {
  clauses: SummarizeReplaceTextClause[];
}

// Interface for prepare-data status response
interface PrepareDataStatusResponse {
  status: string;
  message?: string;
  progress?: number;
  details?: any;
}

// Interface for clause classification response
interface ClauseClassificationResponse {
  risks?: any[];
  classifications?: any[];
  analysis?: any;
  status?: string;
}

const clause_generation_uri = process.env.NEXT_PUBLIC_CLAUSE_GEN_URI;
const clause_generation_uri_V1 = `${process.env.NEXT_PUBLIC_CLAUSE_GEN_URI}/v1`;

const clauseGenerationAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(clause_generation_uri),
  endpoints: (build) => ({
    postClauseGenerationObject: build.mutation({
      query: ({ pathName, requestBody }) => ({
        body: requestBody,
        method: 'POST',
        url: `${clause_generation_uri}/${pathName}`
      })
    }),
    postClauseGenerationObjectV1: build.mutation({
      query: ({ pathName, requestBody }) => ({
        body: requestBody,
        method: 'POST',
        url: `${clause_generation_uri_V1}/${pathName}`
      })
    }),
    getClauseGenerationObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${clause_generation_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postTextSummarize: build.mutation({
      query: ({ content }) => {
        const url = `${clause_generation_uri}/text-summarize`;
        // console.log('Calling text-summarize API at:', url, 'with payload:', { content });
        return {
          body: { content },
          method: 'POST',
          url,
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json'
          }
        };
      },
      transformResponse: (response: any) => {
        // console.log('Text summarize response:', response);
        return response?.data || response; // Handle different response structures
      }
      // transformErrorResponse: (response: any) => {
      //   console.error('Text summarize error:', response);
      //   return response?.data || { detail: 'Unknown error' };
      // },
    }),
    postNlpSearch: build.mutation<NlpSearchContract[], { user_input: string }>({
      query: ({ user_input }) => {
        const url = `${clause_generation_uri}/contract-agent/nlp-search`;
        // console.log('Calling nlp-search API at:', url, 'with payload:', { user_input });
        return {
          body: { user_input },
          method: 'POST',
          url,
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json'
          }
        };
      },
      transformResponse: (response: any): NlpSearchContract[] => {
        // console.log('NLP search response:', response);
        try {
          if (response?.data && typeof response.data === 'string') {
            const parsedData = JSON.parse(response.data);
            if (Array.isArray(parsedData)) {
              return parsedData.filter(
                (item: any) => item.contractId && item.contractNumber && item.contractName && item.documents
              ) as NlpSearchContract[];
            }
          }
          // console.warn('Unexpected NLP search response structure:', response);
          return [];
        } catch (error) {
          // console.error('Failed to parse NLP search response data:', error);
          return [];
        }
      }
    }),
    postSummarizeReplaceText: build.mutation({
      query: ({ clauses }: SummarizeReplaceTextRequest) => {
        const url = `${clause_generation_uri}/clauses/summarize-replace-text`;
        // console.log('Calling summarize-replace-text API at:', url, 'with payload:', { clauses });
        return {
          body: { clauses },
          method: 'POST',
          url,
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json'
          }
        };
      },
      transformResponse: (response: any) => {
        // console.log('Raw summarize replace text response:', response);
        const clauses = response?.clauses || response?.data?.clauses || response || [];
        // console.log('Transformed clauses:', clauses);
        return clauses;
      }
    }),
    postPreprocessContract: build.mutation({
      query: ({ contractId }) => {
        const url = `${clause_generation_uri_V1}/contracts/${contractId}/preprocess-contract`;
        return {
          body: {}, // Empty body as per curl command
          method: 'POST',
          url
          // headers: {
          //   accept: 'application/json',
          //   'Content-Type': 'application/json'
          // }
        };
      },
      transformResponse: (response: any) => {
        return response?.data || response; // Handle different response structures
      }
    }),
    postPrepareData: build.mutation({
      query: ({ contractId, document_id }: { contractId: string; document_id: string }) => {
        const url = `${clause_generation_uri_V1}/contracts/${contractId}/prepare-data`;
        return {
          body: { document_id },
          method: 'POST',
          url,
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json'
          }
        };
      },
      transformResponse: (response: any) => {
        return response?.data || response; // Handle different response structures
      }
    }),
    postPrepareDataStatus: build.mutation<PrepareDataStatusResponse, { contractId: string; document_id: string }>({
      query: ({ contractId, document_id }) => {
        const url = `${clause_generation_uri_V1}/contracts/${contractId}/prepare-data/status`;
        return {
          body: { document_id },
          method: 'POST',
          url,
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json'
          }
        };
      },
      transformResponse: (response: any): PrepareDataStatusResponse => {
        // console.log('Prepare data status response:', response);
        return {
          status: response?.status || response?.data?.status || 'UNKNOWN',
          message: response?.message || response?.data?.message,
          progress: response?.progress || response?.data?.progress,
          details: response?.details || response?.data?.details || response?.data
        };
      }
    }),
    postClauseClassification: build.mutation<
      ClauseClassificationResponse,
      { contractId: string; document_id: string; [key: string]: any }
    >({
      query: ({ contractId, document_id, ...additionalParams }) => {
        const url = `${clause_generation_uri_V1}/contracts/${contractId}/clause-classification`;
        return {
          body: {
            document_id,
            ...additionalParams
          },
          method: 'POST',
          url,
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json'
          }
        };
      },
      transformResponse: (response: any): ClauseClassificationResponse => {
        // console.log('Clause classification response:', response);
        return {
          risks: response?.risks || response?.data?.risks || [],
          classifications: response?.classifications || response?.data?.classifications || [],
          analysis: response?.analysis || response?.data?.analysis,
          status: response?.status || response?.data?.status || 'completed'
        };
      }
    })
  }),
  keepUnusedDataFor: 60,
  reducerPath: 'clauseGenerationAPI'
});

export const {
  useGetClauseGenerationObjectQuery,
  usePostClauseGenerationObjectMutation,
  usePostClauseGenerationObjectV1Mutation,
  usePostTextSummarizeMutation,
  usePostNlpSearchMutation,
  usePostSummarizeReplaceTextMutation,
  usePostPreprocessContractMutation,
  usePostPrepareDataMutation,
  usePostPrepareDataStatusMutation,
  usePostClauseClassificationMutation
} = clauseGenerationAPI;

export default clauseGenerationAPI;
