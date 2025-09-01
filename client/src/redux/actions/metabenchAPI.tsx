/* eslint-disable sort-keys */
import { createApi } from '@reduxjs/toolkit/query/react';
import { groupBy, isArray, isEmpty, isObject } from 'lodash';

import { HTTP_STAUTS_CODES } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';

import staggeredBaseQueryWithBailOut from './retryAPI';

export interface GenerateReportRequest {
  fromcreatedate: number | undefined;
  tocreatedate: number | undefined;
  frommodifieddate?: number | undefined;
  tomodifieddate?: number | undefined;
  createdby?: string;
  accountname?: string;
  opportunityname?: string;
  scope: 'quote' | 'contract';
}

export interface ReportData {
  name: string;
  value: number;
}

export const metabench_uri = process.env.NEXT_PUBLIC_METABENCH_URI;
const metabench_redis_url = process.env.NEXT_PUBLIC_METABENCH_URI_REDIS;
const pricing_engine_uri = process.env.NEXT_PUBLIC_PRICING_ENGINE_API_URI;
const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;

const metabenchAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(metabench_uri),
  endpoints: (build) => ({
    upsertChevronEntityAssociation: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const { payload } = requestBody;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${metabench_uri}/chevronEntityAssociation`
        });

        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          const { refetch: refetchAll } = dispatch(
            metabenchAPI.endpoints.getAllMetabenchObjects.initiate({
              pathName: ApiPathNames.Metabench.chevron_entity_association_all
            })
          );
          const entityName = !isEmpty(response?.data?.data) && response?.data?.data[0]?.id;
          refetchAll();
          if (entityName) {
            const { refetch } = dispatch(
              metabenchAPI.endpoints.getMetabenchObjectByCustomPath.initiate({
                pathName: `${ApiPathNames.Metabench.chevron_entity_association_by_entity_name}?isActive=true&entityName=${entityName}`
              })
            );
            refetch();
          }
          return response;
        }
        return response;
      }
    }),
    upsertEntityDefinition: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'PUT',
        url: `${metabench_uri}/entityDefinition`
      })
    }),
    getCustomObjectById: build.query({
      query: (id) => ({ url: `${metabench_uri}/customobjects?id=${id}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    updateCustomObject: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${metabench_uri}/customobjects`
      })
    }),
    uploadFile: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${metabench_uri}/files/import/standard`
      })
    }),
    importFile: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${metabench_uri}/files/importfile`
      })
    }),
    getMetadataByOrgId: build.query({
      providesTags: ['METADATA'],
      query: (orgId) => ({ url: `${metabench_uri}/metadata?orgId=${orgId}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getMetadataPropertiesByOrgId: build.query({
      query: (orgId) => ({ url: `${metabench_uri}/props?orgId=${orgId}` }),
      transformResponse: (response: any) => {
        return JSON.parse(response?.data);
      }
    }),
    getSelectOptions: build.query({
      keepUnusedDataFor: 3600,
      query: () => ({
        fromRedis: true,
        redisUrl: `${metabench_redis_url}/selections`,
        url: `${metabench_uri}/selections`
      }),
      transformResponse: (response: any) => {
        const selectionMap = groupBy(response?.data, 'objectName');
        return selectionMap;
      }
    }),
    upsertSelectOptions: build.mutation({
      query: (requestBody) => ({ body: requestBody, method: 'POST', url: `${metabench_uri}/selections` })
    }),
    getConfigFieldsByObject: build.query({
      query: (object) => `${admin_setup_uri}/objects/fields?objectName=${object}`,
      transformResponse: (response: any) => response?.data
    }),
    getPricePointSummary: build.mutation({
      query: ({ body, productConfigurationId }) => ({
        body,
        method: 'POST',
        url: `${pricing_engine_uri}/price-point-summary?productConfigurationId=${productConfigurationId}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getPricingFieldsByObject: build.query({
      query: (object) => `${pricing_engine_uri}/object-definitions/fields/${object}`,
      transformResponse: (response: any) => response?.data
    }),
    upsertTriggerCallback: build.mutation({
      invalidatesTags: ['TR'],
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${metabench_uri}/trigger`
      })
    }),
    //smart quote related API's
    getDatasetByName: build.query({
      keepUnusedDataFor: 0,
      query: (name) => ({
        url: `${metabench_uri}/datasets/byName?name=${name}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getSmartQuoteWorkspaceDashboard: build.query({
      query: () => ({
        url: `${metabench_uri}/smartquotes/dashboards`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getSmartQuoteJobWorkspaceDashboard: build.query({
      // eslint-disable-next-line no-unused-vars
      query: (type = 'smartquote') => ({
        //url: `${metabench_uri}/dashboards/jobs?type=${type}`
        url: `${metabench_uri}/smartquotes/jobs/dashboards`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    upsertSmartQuote: build.mutation({
      query: ({ body, type }) => ({
        body,
        method: 'POST',
        url: `${metabench_uri}/standard?apiName=${type}`
      })
    }),
    upsertSmartQuoteLineItems: build.mutation({
      query: ({ id, products }) => ({
        body: products,
        method: 'POST',
        url: `${metabench_uri}/smartQuoteLinesFromProduct?smartquoteheaderId=${id}`
      })
    }),
    getSmartQuoteDetailsByType: build.query({
      query: ({ body, type = 'smartquoteheader' }) => ({
        body,
        keepUnusedDataFor: 0,
        method: 'POST',
        url: `${metabench_uri}/standard/${type}?offset=0&limit=1`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getSmartQuoteRelatedListByType: build.query({
      query: ({ body, type = 'smartquoteheader' }) => ({
        body,
        keepUnusedDataFor: 0,
        method: 'POST',
        url: `${metabench_uri}/standard/${type}?offset=0&limit=999`
      }),
      transformResponse: (response: any) => {
        return response?.data?.results;
      }
    }),
    getSmartQuoteDataByType: build.query({
      query: ({ body, limit, offset, type }: any) => ({
        body: {
          ...body
        },
        keepUnusedDataFor: 0,
        method: 'POST',
        url: `${metabench_uri}/standard/${type}?offset=${offset}&limit=${limit}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getJobRecordsGroup: build.mutation({
      query: (body) => ({
        body,
        method: 'POST',
        url: `${metabench_uri}/submittedfiles/data/group`
      })
    }),
    getAllSubmittedFilesList: build.query({
      keepUnusedDataFor: 0,
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${metabench_uri}/submittedfiles/list`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    upsertNotes: build.mutation({
      async queryFn(...queryParams) {
        const [payload, _queryApi, , fetchWithBQ] = queryParams;
        // we can get to know the Object type from payload
        const dispatch = _queryApi.dispatch;
        await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${process.env.NEXT_PUBLIC_CRM_URI}/notes`
        });

        dispatch(
          metabenchAPI.endpoints.getNotesByRefId.initiate(payload.referenceId, {
            forceRefetch: true
          })
        );
        return { data: 'Success' };
      }
    }),
    getNotesByRefId: build.query({
      query: (id) => ({
        url: `${process.env.NEXT_PUBLIC_CRM_URI}/notes/byReference?referenceid=${id}`,
        keepUnusedDataFor: 0
      }),
      transformResponse: (response: any) => response?.data
    }),
    updateSmartQuoteApproval: build.mutation({
      query: (body) => ({
        body,
        method: 'POST',
        url: `${metabench_uri}/smartQuoteApproval`
      })
    }),
    // dataset setup related API's
    getSelectionsByObjectName: build.query({
      query: () => ({
        url: `${metabench_uri}/selections/all/byObjectName`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    upsertSmartObject: build.mutation({
      async queryFn(...queryParams) {
        const [payload, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const response: any = await fetchWithBQ({
          body: payload,
          method: 'POST',
          url: `${metabench_uri}/ontologies`
        });
        if (response?.error?.status === HTTP_STAUTS_CODES.SUCCESS) {
          dispatch(
            metabenchAPI.endpoints.getAllMetabenchObjects.initiate(
              { pathName: ApiPathNames.Metabench.ontologies_all },
              {
                forceRefetch: true
              }
            )
          );
          return { data: 'Success' };
        } else {
          return response;
        }
      }
    }),
    upsertDataset: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${metabench_uri}/datasets`
      })
    }),
    getOpportunitybyNumber: build.mutation({
      query: (id) => ({
        url: `https://app.qworks.ai/metaservice/api/v1/integrations/salesforce/opportunity?opportunityid=${id}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    // BOM releated
    upsertBOMObject: build.mutation({
      query: (requestBody) => ({
        body: requestBody,
        method: 'POST',
        url: `${metabench_uri}/template-matching/rules`
      })
    }),
    getAllMetabenchObjects: build.query({
      keepUnusedDataFor: 3600,
      query: ({ isActive = true, pathName }) => ({
        url: `${metabench_uri}/${pathName}?isActive=${isActive}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getMetabenchObjById: build.query({
      query: ({ id, isActive = true, pathName }) => ({
        url: `${metabench_uri}/${pathName}?id=${id}&isActive=${isActive}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getMetabenchObjByName: build.query({
      query: ({ isActive = true, name, pathName }) => ({
        url: `${metabench_uri}/${pathName}?name=${name}&isActive=${isActive}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getMetabenchObjectByCustomPath: build.query({
      query: ({ pathName }) => ({
        url: `${metabench_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    deleteMetabenchObjects: build.mutation({
      query: ({ pathName, requestBody }) => ({
        method: 'DELETE',
        body: requestBody,
        url: `${metabench_uri}/${pathName}`
      }),
      transformResponse: (response: any) => response?.data
    }),
    upsertMetabenchObject: build.mutation({
      async queryFn(...queryParams) {
        const [requestBody, _queryApi, , fetchWithBQ] = queryParams;
        const dispatch = _queryApi.dispatch;
        const { model, payload, pathName, getByIdPathName, getAllPathName } = requestBody;
        const response: any = await fetchWithBQ({
          body: payload,
          keepUnusedDataFor: 0,
          method: 'POST',
          url: `${metabench_uri}/${pathName}`
        });
        const status = response?.data?.statusCode;
        if (status === 200 || status === 201) {
          if (getAllPathName) {
            const { refetch: refetchAll } = dispatch(
              metabenchAPI.endpoints.getAllMetabenchObjects.initiate({ model, pathName: getAllPathName })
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
                metabenchAPI.endpoints.getMetabenchObjById.initiate({ id, model, pathName: getByIdPathName })
              );
              refetch();
            }
          }
        }
        return response;
      }
    }),
    getAllJobs: build.query({
      keepUnusedDataFor: 0,
      query: ({ pathName, payload }) => ({
        body: payload,
        method: 'POST',
        url: `${metabench_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getJobDetail: build.query({
      query: ({ payload, limit, offset, pathName }: any) => ({
        body: payload,
        keepUnusedDataFor: 0,
        method: 'POST',
        url: `${metabench_uri}/${pathName}?offset=${offset}&limit=${limit}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getFalloutData: build.query({
      query: ({ id, fromBom = false, objectName = 'BOM' }) => ({
        url: fromBom
          ? `${metabench_uri}/fallouts/job/${id}?objectName=${objectName}`
          : `${metabench_uri}/fallouts/job/${id}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getMetabenchApi: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${metabench_uri}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    postMetabenchApi: build.mutation({
      query: ({ pathName, payload }) => ({
        body: payload,
        method: 'POST',
        url: `${metabench_uri}/${pathName}`
      })
    }),
    getOptyFromSF: build.mutation({
      query: (opportunityName) => ({
        body: { opportunityName },
        method: 'POST',
        url: `${metabench_uri}/integrations/salesforce/opportunities`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    createQuoteFromSF: build.mutation({
      query: (payload) => ({
        body: payload,
        method: 'POST',
        url: `${metabench_uri}/integrations/salesforce/quotes/from-salesforce-opportunity`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    syncQuoteToSalesforce: build.mutation({
      query: (quoteId) => ({
        body: { quoteId },
        method: 'POST',
        url: `${metabench_uri}/integrations/salesforce/quote/sync`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    generateReport: build.mutation<ReportData[], any>({
      query: ({ requestBody, page = 0, size = 20 }) => ({
        body: requestBody,
        method: 'POST',
        url: `${metabench_uri}/reports/details?offset=${page}&limit=${size}`
      })
    })
  }),
  keepUnusedDataFor: 3600,
  reducerPath: 'metabenchAPI',
  tagTypes: ['METADATA', 'TR']
});

export const {
  useUpsertChevronEntityAssociationMutation,
  useUpsertEntityDefinitionMutation,
  useGetMetadataByOrgIdQuery,
  useGetMetadataPropertiesByOrgIdQuery,
  useGetSelectOptionsQuery,
  useUploadFileMutation,
  useImportFileMutation,
  useUpdateCustomObjectMutation,
  useGetCustomObjectByIdQuery,
  useGetConfigFieldsByObjectQuery,
  useGetPricePointSummaryMutation,
  useGetPricingFieldsByObjectQuery,
  useUpsertTriggerCallbackMutation,
  useGetDatasetByNameQuery,
  useGetSmartQuoteWorkspaceDashboardQuery,
  useGetSmartQuoteJobWorkspaceDashboardQuery,
  useUpsertSmartQuoteMutation,
  useUpsertSmartQuoteLineItemsMutation,
  useGetSmartQuoteDetailsByTypeQuery,
  useGetSmartQuoteRelatedListByTypeQuery,
  useGetSmartQuoteDataByTypeQuery,
  useGetJobRecordsGroupMutation,
  useGetAllSubmittedFilesListQuery,
  useUpsertNotesMutation,
  useGetNotesByRefIdQuery,
  useUpdateSmartQuoteApprovalMutation,
  useGetSelectionsByObjectNameQuery,
  useUpsertSmartObjectMutation,
  useUpsertDatasetMutation,
  useGetOpportunitybyNumberMutation,
  useUpsertBOMObjectMutation,
  useGetAllMetabenchObjectsQuery,
  useGetMetabenchObjByIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetMetabenchObjectByCustomPathQuery,
  useUpsertMetabenchObjectMutation,
  useGetAllJobsQuery,
  useGetJobDetailQuery,
  useGetFalloutDataQuery,
  useUpsertSelectOptionsMutation,
  useGetMetabenchApiQuery,
  usePostMetabenchApiMutation,
  useGetOptyFromSFMutation,
  useCreateQuoteFromSFMutation,
  useSyncQuoteToSalesforceMutation,
  useGenerateReportMutation,
  useDeleteMetabenchObjectsMutation
} = metabenchAPI;

export default metabenchAPI;
