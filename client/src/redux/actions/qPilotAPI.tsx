/* eslint-disable sort-keys */
import { createApi } from '@reduxjs/toolkit/query/react';
import { map } from 'lodash';

import { IAgent, IQPilotItem, IQPilotMessage } from '@/types/qPilot';
import { isTabularResponse, parseOpportunityResponse } from '@/utils/qpilotUtils';

import staggeredBaseQueryWithBailOut from './retryAPI';

const data_analysis_uri = process.env.NEXT_PUBLIC_QPILOT_DATA_ANALYSIS_URI;
const advanced_analytics_uri = process.env.NEXT_PUBLIC_QPILOT_ADVANCED_ANALYTICS_URI;
const q2c_uri = process.env.NEXT_PUBLIC_QPILOT_Q2C_URI;
const pdf_uri = process.env.NEXT_PUBLIC_QPILOT_PDF_URI;
const contract_pdf_uri = process.env.NEXT_PUBLIC_QPILOT_CONTRACT_PDF_URI;
const ai_solution_uri = process.env.NEXT_PUBLIC_AI_SOLUTION_URI;
const ask_pdf_url = process.env.NEXT_PUBLIC_ASK_PDF_URI;
const npl_search_url = process.env.NEXT_PUBLIC_NLP_SEARCH_URI;
const sf_agent_uri = process.env.NEXT_PUBLIC_SF_AGENT_URI;

// Type for the chat history API response
interface ChatHistoryResponse {
  conversation_id: string;
  history: {
    message_id: string;
    question: string;
    answer: string;
    timestamp: string;
    faqs?: string[];
    process_id?: string | null;
  }[];
}

const getUrl = (agentType: IAgent, path: string) => {
  if (!agentType?.key) {
    console.error('Invalid agentType:', agentType);
    throw new Error('Agent type is undefined');
  }

  let url: string = '';
  switch (agentType.key) {
    case 'dataAnalysis':
      if (!data_analysis_uri) throw new Error('data_analysis_uri is not defined');
      url = `${data_analysis_uri}/${path}`;
      break;
    case 'advancedAnalytics':
      if (!advanced_analytics_uri) throw new Error('advanced_analytics_uri is not defined');
      url = `${advanced_analytics_uri}/${path}`;
      break;
    case 'q2c':
      if (!q2c_uri) throw new Error('q2c_uri is not defined');
      url = `${q2c_uri}/${path}`;
      break;
    case 'pdf':
      if (!pdf_uri) throw new Error('pdf_uri is not defined');
      url = `${pdf_uri}/${path}`;
      break;
    case 'contractPdf':
      if (!contract_pdf_uri) throw new Error('contract_pdf_uri is not defined');
      url = `${contract_pdf_uri}/${path}`;
      break;
    case 'askPdf':
      if (!ask_pdf_url) throw new Error('ask_pdf_url is not defined');
      url = `${ask_pdf_url}/${path}`;
      break;
    case 'nlpSearch':
      if (!npl_search_url) throw new Error('npl_search_url is not defined');
      url = `${npl_search_url}/search`;
      break;
    case 'Opportunity':
      if (!sf_agent_uri) throw new Error('sf_agent_uri is not defined');
      url = `${sf_agent_uri}/${path}`;
      break;
    default:
      console.error(`Unsupported agentType.key: ${agentType.key}`);
      throw new Error(`Unsupported agent type: ${agentType.key}`);
  }
  console.log(`getUrl: agentType=${agentType.key}, path=${path}, url=${url}`);
  return url;
};

const getAllFilesPath = (agentType: IAgent) => {
  let path: string = '';
  switch (agentType.key) {
    case 'dataAnalysis':
      path = 'files';
      break;
    case 'advancedAnalytics':
      path = 'datasets';
      break;
    case 'q2c':
      path = 'files';
      break;
    case 'contractPdf':
      path = 'contracts';
      break;
    case 'pdf':
    case 'askPdf':
      path = 'pdfs';
      break;
    case 'Opportunity':
      path = ''; // Opportunity does not support file operations
      break;
    default:
      path = 'files';
  }
  return path;
};

const getUploadFilesPath = (agentType: IAgent, userId?: string) => {
  let path: string = '';
  switch (agentType.key) {
    case 'dataAnalysis':
      path = 'upload';
      break;
    case 'advancedAnalytics':
      path = 'upload-datasets';
      break;
    case 'pdf':
    case 'askPdf':
      path = `pdf/upload?user_id=${userId}`;
      break;
    case 'q2c':
      path = 'upload';
      break;
    case 'contractPdf':
      path = `contract/upload?user_id=${userId}`;
      break;
    case 'Opportunity':
      path = ''; // Opportunity does not support file uploads
      break;
    default:
      path = 'upload';
  }
  return path;
};

const getDeleteFilePath = (agentType: IAgent, userId: string, fileId: string) => {
  switch (agentType.key) {
    case 'dataAnalysis':
      return { path: 'delete-file', method: 'POST' };
    case 'pdf':
    case 'askPdf':
      return { path: `pdf/${fileId}?user_id=${userId}`, method: 'DELETE' };
    case 'contractPdf':
      return { path: `contract/${fileId}?user_id=${userId}`, method: 'DELETE' };
    case 'Opportunity':
      return { path: '', method: '' }; // Opportunity does not support file deletion
    default:
      return { path: '', method: '' };
  }
};

const getPdfStatusPath = (agentType: IAgent) => {
  switch (agentType.key) {
    case 'pdf':
    case 'askPdf':
      return 'pdf/status';
    case 'contractPdf':
      return 'contract/status';
    default:
      return '';
  }
};

const qPilotAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(data_analysis_uri),
  endpoints: (build) => ({
    getAllFiles: build.query({
      async queryFn(...queryParams) {
        const [{ agentType, userId }, , , fetchWithBQ] = queryParams;
        if (agentType.key === 'Opportunity') {
          return { data: [] }; // Opportunity does not support file operations
        }
        const path = getAllFilesPath(agentType);
        if (!path) {
          return { data: [] };
        }
        const url = `${getUrl(agentType, path)}?user_id=${userId}`;
        const response: any = await fetchWithBQ({ url });
        console.log(`getAllFiles: agentType=${agentType.key}, response=`, response);

        let allFiles: IQPilotItem[] = [];
        allFiles = map(response.data.files, (file) => {
          const lastIndexType = file?.file_name?.lastIndexOf('.');
          const type = file?.file_name?.substring(lastIndexType + 1);
          const sizeInBytes = file?.size;
          const blobContent = new Uint8Array(sizeInBytes);
          return {
            type: 'file',
            id: file.file_id || file.file_name,
            file: new File([blobContent], file?.file_name, { type }),
            updatedAt: file.upload_date,
            status: file.status?.toLowerCase()
          };
        });

        return { data: allFiles };
      },
      keepUnusedDataFor: 3600
    }),
    getRecentConversationsByUserId: build.query({
      async queryFn(...queryParams) {
        const [{ agentType, userId }, , , fetchWithBQ] = queryParams;
        const url = `${getUrl(agentType, 'conversations/recent')}?user_id=${userId}`;
        const response: any = await fetchWithBQ({ url });
        console.log(`getRecentConversations: agentType=${agentType.key}, response=`, response);

        const conversations = map(response.data.conversations, (conv) => ({
          id: conv.conversation_id,
          fileName: conv?.file_name || conv?.file_names[0],
          messages: map(conv.messages, (mess) => ({ ...mess, isUser: mess.is_user })),
          updatedAt: conv.updated_at,
          createdAt: conv.created_at,
          user_id: conv.user_id
        }));

        return { data: conversations };
      },
      keepUnusedDataFor: 0
    }),
    getConversationsByUserId: build.query({
      async queryFn(...queryParams) {
        const [{ agentType, userId }, , , fetchWithBQ] = queryParams;
        const path = agentType.key === 'Opportunity' ? 'conversations' : 'get_conversations';
        const url = getUrl(agentType, path);
        console.log(`Fetching conversations: agentType=${agentType.key}, url=${url}, userId=${userId}`);
        const response: any = await fetchWithBQ({
          url,
          method: 'POST',
          body: { user_id: userId }
        });
        console.log(`getConversationsByUserId: agentType=${agentType.key}, response=`, response);

        const conversations = map(response.data.conversations, (conv) => ({
          id: conv.conversation_id,
          fileNames: conv?.file_names || [conv?.title || 'Conversation'],
          messages: map(conv.messages?.[0] || [], (mess) => ({
            isUser: mess.is_user,
            type: 'text',
            message: mess.message
          })),
          updatedAt: conv.updated_at,
          createdAt: conv.created_at,
          user_id: conv.user_id
        }));

        return { data: conversations };
      },
      keepUnusedDataFor: 3600
    }),
    getChatHistoryByConversationId: build.query<
      IQPilotMessage[],
      { agentType: IAgent; conversationId: string; limit?: number }
    >({
      async queryFn(...queryParams) {
        const [{ agentType, conversationId, limit = 20 }, , , fetchWithBQ] = queryParams;
        const path =
          agentType.key === 'Opportunity' ? `conversations/${conversationId}/history` : 'conversations/history';
        const url = `${getUrl(agentType, path)}?limit=${limit}`;
        console.log(
          `Fetching history: agentType=${agentType.key}, url=${url}, conversationId=${conversationId}, limit=${limit}`
        );
        const response = await fetchWithBQ({
          url,
          method: 'GET'
        });

        console.log(`getChatHistoryByConversationId: agentType=${agentType.key}, response=`, response);

        if ('error' in response || !response.data) {
          console.warn(`No valid history data for conversationId=${conversationId}`);
          return { data: [] };
        }

        const typedResponse = response as { data: ChatHistoryResponse };
        const messages: IQPilotMessage[] = map(typedResponse.data.history, (item) => {
          const isTabular =
            agentType.key === 'Opportunity' && (isTabularResponse(item.answer) || /table|tabular/i.test(item.question));
          let botMessage: IQPilotMessage = {
            isUser: false,
            message: item.answer,
            type: 'text' as const,
            message_id: item.message_id,
            timestamp: item.timestamp,
            faqs: item.faqs || []
          };

          if (agentType.key === 'Opportunity' && isTabular) {
            const parsed = parseOpportunityResponse(item.answer);
            botMessage = {
              ...botMessage,
              tabular: parsed.type === 'table' || /table|tabular/i.test(item.question),
              message: parsed.type === 'list' ? parsed.data : item.answer,
              data: parsed.type === 'table' ? parsed.data : undefined,
              columns: parsed.type === 'table' ? parsed.columns : undefined,
              footer: parsed.type === 'table' ? parsed.footer : undefined
            };
          }

          return [
            {
              isUser: true,
              message: item.question,
              type: 'text' as const,
              tabular: isTabular,
              message_id: item.message_id,
              faqs: item.faqs,
              timestamp: item.timestamp
            },
            botMessage
          ];
        }).flat();

        return { data: messages };
      },
      keepUnusedDataFor: 3600,
      providesTags: ['ChatHistory']
    }),
    chat: build.mutation({
      async queryFn(...queryParams) {
        const [{ agentType, payload }, , , fetchWithBQ] = queryParams;
        let url: string;
        let chatPayload: any;

        if (agentType.key === 'Opportunity') {
          if (payload.create_new) {
            url = getUrl(agentType, 'conversations/start');
            chatPayload = { user_id: payload.user_id };
            console.log(`Starting conversation: agentType=${agentType.key}, url=${url}, payload=`, chatPayload);
          } else {
            url = getUrl(agentType, 'query');
            chatPayload = {
              user_id: payload.user_id,
              user_input: payload.user_input,
              conversation_id: payload.conversation_id || ''
            };
            console.log(`Chat query: agentType=${agentType.key}, url=${url}, payload=`, chatPayload);
          }
        } else {
          url = getUrl(agentType, 'chat');
          chatPayload = payload;
          console.log(`Chat request: agentType=${agentType.key}, url=${url}, payload=`, chatPayload);
        }

        try {
          const response: any = await fetchWithBQ({
            body: chatPayload,
            url,
            method: 'POST'
          });
          console.log(`Chat response: agentType=${agentType.key}, response=`, response);
          return response;
        } catch (error: any) {
          console.error(`Chat error: agentType=${agentType.key}, status=${error.status}, error=`, error);
          throw error;
        }
      },
      invalidatesTags: ['ChatHistory', 'Conversations']
    }),
    getCurrentContext: build.query({
      async queryFn(...queryParams) {
        const [{ agentType }, , , fetchWithBQ] = queryParams;
        const url = getUrl(agentType, 'current-context');
        const response: any = await fetchWithBQ({ url });
        console.log(`getCurrentContext: agentType=${agentType.key}, response=`, response);
        return { data: map(response.data.messages, (mess) => ({ isUser: mess.is_user, message: mess.message })) };
      },
      keepUnusedDataFor: 0
    }),
    setContext: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, , , fetchWithBQ] = queryParams;
        const { agentType, payload }: { agentType: IAgent; payload: any } = requestBody;
        const url = getUrl(agentType, 'update-context');
        console.log(`Set context: agentType=${agentType.key}, url=${url}, payload=`, payload);
        const response: any = await fetchWithBQ({
          body: payload,
          method: 'POST',
          url
        });
        console.log(`setContext: agentType=${agentType.key}, response=`, response);
        return response;
      }
    }),
    uploadChatFile: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, , , fetchWithBQ] = queryParams;
        const { agentType, userId, payload }: { agentType: IAgent; userId?: string; payload: any } = requestBody;
        const path = getUploadFilesPath(agentType, userId);
        if (!path) {
          throw new Error(`File upload not supported for agent: ${agentType.key}`);
        }
        const url = getUrl(agentType, path);
        console.log(`Upload file: agentType=${agentType.key}, url=${url}, payload=`, payload);
        const response: any = await fetchWithBQ({
          body: payload,
          method: 'POST',
          url
        });
        console.log(`uploadChatFile: agentType=${agentType.key}, response=`, response);
        return response;
      }
    }),
    updateDataAnalysisConfiguration: build.mutation({
      query: (userId) => {
        const payload = {
          user_id: userId,
          sources: {
            csv: { size: 5242880, mode: true },
            xls: { size: 5242880, mode: true },
            pdf: { size: 5242880, mode: true },
            azure_sql: { size: '', mode: true },
            azure_cosmos: { size: '', mode: true }
          }
        };
        console.log(`updateDataAnalysisConfiguration: url=${data_analysis_uri}/config/update, payload=`, payload);
        return {
          url: `${data_analysis_uri}/config/update`,
          method: 'POST',
          body: payload
        };
      }
    }),
    getPdfStatus: build.query({
      query: ({ agentType, userId, fileName }) => {
        const url = getUrl(agentType, `${getPdfStatusPath(agentType)}?file_name=${fileName}&user_id=${userId}`);
        console.log(`getPdfStatus: agentType=${agentType.key}, url=${url}`);
        return { url };
      }
    }),
    deleteFile: build.mutation({
      query: ({ agent, userId, fileId }) => {
        const pathObj = getDeleteFilePath(agent, userId, fileId);
        if (!pathObj.path) {
          throw new Error(`File deletion not supported for agent: ${agent.key}`);
        }
        const payload = { file_id: fileId, user_id: userId };
        console.log(`deleteFile: agentType=${agent.key}, url=${getUrl(agent, pathObj.path)}, payload=`, payload);
        return {
          url: getUrl(agent, pathObj.path),
          body: payload,
          method: pathObj.method
        };
      }
    }),
    deleteConversation: build.mutation({
      query: ({ agent, userId, conversationId }) => {
        const url = getUrl(agent, `conversations/${conversationId}`);
        const payload = { user_id: userId };
        console.log(`deleteConversation: agentType=${agent.key}, url=${url}, payload=`, payload);
        return {
          url,
          method: 'DELETE',
          body: payload
        };
      }
    }),
    getSupportedSources: build.query({
      query: () => {
        console.log(`getSupportedSources: url=${data_analysis_uri}/supported-sources`);
        return { url: `${data_analysis_uri}/supported-sources` };
      }
    }),
    createContractByAccountName: build.mutation({
      query: (payload) => {
        console.log(`createContractByAccountName: url=${ai_solution_uri}/contractByAccount, payload=`, payload);
        return {
          body: payload,
          url: `${ai_solution_uri}/contractByAccount`,
          method: 'POST',
          keepUnusedDataFor: 0
        };
      }
    }),
    putPdfFile: build.mutation({
      query: ({ fileId, payload }) => {
        console.log(`putPdfFile: url=${pdf_uri}/pdf/${fileId}, payload=`, payload);
        return {
          body: payload,
          url: `${pdf_uri}/pdf/${fileId}`,
          method: 'PUT',
          keepUnusedDataFor: 0
        };
      }
    })
  }),
  reducerPath: 'qPilotAPI',
  tagTypes: ['Conversations', 'ChatHistory']
});

export const {
  useGetAllFilesQuery,
  useGetRecentConversationsByUserIdQuery,
  useGetConversationsByUserIdQuery,
  useGetChatHistoryByConversationIdQuery,
  useChatMutation,
  useGetCurrentContextQuery,
  useSetContextMutation,
  useUploadChatFileMutation,
  useUpdateDataAnalysisConfigurationMutation,
  useGetPdfStatusQuery,
  useDeleteFileMutation,
  useDeleteConversationMutation,
  useGetSupportedSourcesQuery,
  useCreateContractByAccountNameMutation,
  usePutPdfFileMutation
} = qPilotAPI;

export default qPilotAPI;
