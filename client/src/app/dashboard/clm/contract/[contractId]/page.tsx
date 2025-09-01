'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MouseEvent } from 'react';

import {
  HistoryOutlined,
  InfoCircleOutlined,
  LoadingOutlined,
  MailOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
  SaveOutlined,
  SnippetsOutlined,
  StarOutlined,
  QuestionCircleOutlined,
  GlobalOutlined,
  ClockCircleOutlined,
  ThunderboltOutlined,
  RobotFilled,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  DownloadOutlined
} from '@ant-design/icons';
import { GridApi } from 'ag-grid-community';
import { Button, Flex, Popover, Spin, Tag, Tooltip, theme, message, Modal } from 'antd';
import axios from 'axios';
import { renderAsync } from 'docx-preview';
import { filter, find, groupBy, isEmpty, map, sortBy, uniq, startCase } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import ApprovalsModal from '@/components/approval/ApprovalsModal';
import TransactionModal from '@/components/approval/TransactionModal';
import ClauseTable from '@/components/clm/clause/ClauseTable';
import ContractHierarchy from '@/components/clm/contract/ContractHierarchy';
import ContractLineItemModal from '@/components/clm/contract/ContractLineItemModal';
import ContractSummaryChatbot from '@/components/clm/contract/ContractSummaryQnAModal';
import DocuSignatureActivity from '@/components/clm/contract/DocuSignatureActivity';
import GenerateDocumentModal from '@/components/clm/contract/GenerateDocumentModal';
import { getContractRequiredFieldsByType } from '@/components/clm/contract/helper';
import InlineEditModal from '@/components/clm/contract/InlineEditModal';
import ContractLayout from '@/components/clm/contract/Layout';
import ObligationDetailModal from '@/components/clm/contract/ObligationDetailModal';
import SendToReviewModal from '@/components/clm/contract/SendToReviewModal';
import UploadDocumentModal from '@/components/clm/contract/UploadDocumentModal';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getContractMetadata } from '@/components/common/metadata/clm';
import { getAuditLogMetadata } from '@/components/common/metadata/clm/auditLog';
import { getObligationsMetadata } from '@/components/common/metadata/clm/obligations';
import { getDocumentsMetadata } from '@/components/common/metadata/pricing';
import ScrollSpy from '@/components/common/ScrollSpy';
import StatusBar from '@/components/common/StatusBar';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import LineItemTable from '@/components/cpq/quote/LineItemTable';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import { defaultStageStatuses } from '@/components/settings/modal/ConfigureStatusModal';
import { approval_status } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import useAppSelector from '@/hooks/useAppSelector';
import usePermissions from '@/hooks/usePermissions';
import {
  docGen_uri,
  useGetApprovalWorkflowObjectQuery,
  useGetClmObjectQuery,
  useGetContractByIdQuery,
  useGetDocGenObjectQuery,
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetMetabenchObjectByCustomPathQuery,
  useGetSelectOptionsQuery,
  useGetSmartQuoteDataByTypeQuery,
  usePostClmObjectMutation,
  useFilterContractObligationsQuery,
  useUpsertContractObligationMutation,
  useDeleteContractObligationByIdMutation,
  useGetAllRbacObjectsQuery,
  usePostRetainMutation
} from '@/redux/actions';
import {
  usePostPrepareDataMutation,
  usePostPrepareDataStatusMutation,
  usePostClauseClassificationMutation
} from '@/redux/actions/clauseGenerationAPI';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { getLocalStorage } from '@/utils/localStorage';
import eSignIcon from '@public/icons/e-sign.svg';
import inlineEditIcon from '@public/icons/inline-edit.svg';
import retainIcon from '@public/icons/retain.svg';

type Props = { params: Params };

interface ContractLineItem {
  id?: string;
  quantity: number;
  listPrice: number;
  [key: string]: any;
}

interface Obligation {
  id?: string;
  name?: string;
  description?: string;
  status?: string;
  ownerName?: string;
  frequency?: string;
  dueDate?: string | number | null; // Updated to include null
  contractName?: string;
  type?: string;
  createdBy?: string;
  createdDate?: string | number;
  contractId?: string;
  documentId?: string;
}

const ContractDetail: React.FC<Props> = ({ params }) => {
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { contractId } = params;

  const { token: themeToken } = theme.useToken();
  const { entityPermission } = usePermissions(EntityNames.Clm.contract);

  const lineItemsGridApiRef = useRef<GridApi<any> | undefined>();

  const [modalState, setModalState] = useState<{
    entity: ClmRenderType;
    mode: Mode;
    data?: any;
    activeStep?: string;
  }>();
  const [openedModal, setOpenedModal] = useState<
    | 'approvals'
    | 'statusHistory'
    | 'generateDocument'
    | 'sendToReview'
    | 'uploadDoc'
    | 'lineItem'
    | 'logs'
    | 'obligationDetail'
    | undefined
  >();
  const [selectedObligation, setSelectedObligation] = useState<Obligation | null>(null);
  const [obligationModalMode, setObligationModalMode] = useState<'view' | 'edit' | 'create'>('view');
  const [approvalsByLoggedInUser, setApprovalsByLoggedInUser] = useState<any[]>([]);
  const [triggerRefetch, setTriggerRefetch] = useState(0);
  const [loading, setLoading] = useState(false);
  const [docRows, setDocRows] = useState<any[]>([]);
  const [showHierarchy, setShowHierarchy] = useState(false);
  const [fileData, setFileData] = useState<any>(null);
  const [userStatuses, setUserStatuses] = useState<any[]>([]);
  const [triggerRefetchContractLineItems, setTriggerRefetchContractLineItems] = useState(0);
  const [pagination, setPagination] = useState({ page: 0, size: 10 });
  // Enhanced state for document preparation flow (only for edit document)
  // eslint-disable-next-line
  const [prepareDataStatus, setPrepareDataStatus] = useState<string>('');
  const [, setIsPreparingData] = useState(false);
  const [detectedRisks, setDetectedRisks] = useState<any[]>([]);
  const [documentPreparationStates, setDocumentPreparationStates] = useState<{ [documentId: string]: string }>({});
  // Add this near your other refs
  const currentDocumentRisks = useRef<{ documentId: string; risks: any[] }>({ documentId: '', risks: [] });

  const [chatbotModal, setChatbotModal] = useState<{
    open: boolean;
    documentId: string;
    contractName: string;
    fileType: string;
    autoStartAnalysis: boolean;
    chatbotType: 'summary' | 'clauses' | 'risks' | 'qna' | 'translate' | 'reminder';
  }>({
    open: false,
    documentId: '',
    contractName: '',
    fileType: 'pdf',
    autoStartAnalysis: false,
    chatbotType: 'summary'
  });

  const [cachedAnalyses, setCachedAnalyses] = useState<{ [documentId: string]: boolean }>({});
  const [isHovering, setIsHovering] = useState(false);

  const RESTRICTED_STATUSES = ['signed', 'active', 'cancelled'];
  const isRestrictedStatus = (status: string | undefined) =>
    status ? RESTRICTED_STATUSES.includes(status.toLowerCase()) : false;

  const chevronsByContractQuery = useGetMetabenchObjectByCustomPathQuery({
    pathName: `${ApiPathNames.Metabench.chevron_by_name}?isActive=true&entityName=contract`
  });
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const contractByIdQuery = useGetContractByIdQuery(contractId, { skip: !contractId });
  const allClausesByContractIdQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.clauses_by_entityId}${contractId}` },
    { skip: !contractId }
  );
  const transactionsQuery = useGetApprovalWorkflowObjectQuery({
    pathName: `${ApiPathNames.ApprovalWorkflow.approvals_by_target_object}/${contractId}?targetObject=Contract`
  });
  const agreementsByContractIdQuery = useGetDocGenObjectQuery(
    { pathName: `${ApiPathNames.DocGen.agreement_by_contract}/${contractId}` },
    { skip: !contractId }
  );
  const auditLogDefQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { entityid: contractId, entitytype: 'contract' },
      limit: pagination.size,
      offset: pagination.page,
      type: 'auditlog'
    },
    { skip: !contractId }
  );
  const activityLogDefQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { entityid: contractId, entitytype: 'contract' },
      limit: pagination.size,
      offset: pagination.page,
      type: 'activitylog'
    },
    { skip: !contractId }
  );
  const objectSettingsQuery = useGetMetabenchApiQuery({
    pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=contract`
  });
  const [upsertContractObject] = usePostClmObjectMutation();
  const [upsertContractObligation] = useUpsertContractObligationMutation();
  const [deleteContractObligation] = useDeleteContractObligationByIdMutation();
  const [postPrepareDataStatus] = usePostPrepareDataStatusMutation();
  const [postClauseClassification] = usePostClauseClassificationMutation();
  const [postRetain] = usePostRetainMutation();
  const [postPrepareData] = usePostPrepareDataMutation();
  const obligationsQuery = useFilterContractObligationsQuery(
    {
      contractId,
      page: pagination.page,
      size: pagination.size
    },
    { skip: !contractId }
  );

  const allContractTeamsQuery = useGetAllRbacObjectsQuery({
    pathName: 'contractteams'
  });
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const styleRef = useRef<HTMLDivElement | null>(null);

  const useUpsertContractLines = () => {
    const [upsert] = usePostClmObjectMutation();

    const upsertContractLines = async ({
      pathName,
      requestBody
    }: {
      pathName: string;
      requestBody: ContractLineItem;
    }): Promise<any> => {
      try {
        const response = await upsert({ pathName, requestBody }).unwrap();
        return response;
      } catch (error) {
        console.error('Failed to upsert contract line item:', error);
        throw error;
      }
    };

    return upsertContractLines;
  };
  // eslint-disable-next-line
  const upsertContractLines = useUpsertContractLines();

  const [contractBasicInfo, setContractBasicInfo] = useState(undefined);
  useEffect(() => {
    if (allContractTeamsQuery.isSuccess && contractByIdQuery.isSuccess) {
      setContractBasicInfo({
        ...contractByIdQuery?.data,
        contractTeamName: find(allContractTeamsQuery.data, { id: contractByIdQuery?.data?.contractTeamId })?.name || ''
      });
    }
  }, [allContractTeamsQuery, contractByIdQuery]);

  useEffect(() => {
    const savedModalState = localStorage.getItem('inlineEditModalState');
    const modalQuery = searchParams.get('modal');
    const documentId = searchParams.get('documentId');

    if (savedModalState) {
      try {
        const parsedState = JSON.parse(savedModalState);
        if (parsedState.modalType === 'inlineEdit' && parsedState.open) {
          if (parsedState.editedData.fileInfo.fileType === 'docx') {
            setFileData(parsedState.editedData);
          } else {
            setModalState({
              entity: parsedState.editedData.tab,
              data: parsedState.editedData,
              mode: Mode.Edit
            });
          }
        }
      } catch (error) {
        console.error('Failed to parse modal state from localStorage:', error);
      }
    } else if (modalQuery === 'inlineEdit' && documentId) {
      console.log('modalQuery: ', modalQuery);
      // handlePreviewFile(documentId, ClmRenderType.InlineEdit);
    }
  }, [searchParams]);

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const handleEditObligation = (data: Obligation) => {
    setSelectedObligation(data);
    setObligationModalMode('edit');
    setOpenedModal('obligationDetail');
  };
  const handleAddObligation = () => {
    const document = docRows[0]; // Get the first document if available
    setSelectedObligation({
      contractId,
      contractName: contractByIdQuery?.data?.name || '',
      documentId: document?.id || '',
      name: '',
      description: '',
      ownerName: '',
      frequency: 'one-time',
      dueDate: null, // Set to null initially to match payload requirement
      type: ''
    });
    setObligationModalMode('create');
    setOpenedModal('obligationDetail');
  };

  const handleSaveObligation = async (changedFields: Partial<Obligation>) => {
    setLoading(true);
    try {
      const payload: Partial<Obligation> = {
        id: changedFields.id, // Ensure ID is included for updates
        name: changedFields.name || selectedObligation?.name || '',
        description: changedFields.description || selectedObligation?.description || '',
        ownerName: changedFields.ownerName || selectedObligation?.ownerName || '',
        frequency: changedFields.frequency || selectedObligation?.frequency || 'one-time',
        dueDate:
          changedFields.dueDate !== undefined
            ? changedFields.dueDate
              ? new Date(changedFields.dueDate).getTime()
              : null
            : selectedObligation?.dueDate || null,
        contractName:
          changedFields.contractName || selectedObligation?.contractName || contractByIdQuery?.data?.name || '',
        contractId: changedFields.contractId || selectedObligation?.contractId || contractId,
        documentId: changedFields.documentId || selectedObligation?.documentId || docRows[0]?.id || '',
        type: changedFields.type || selectedObligation?.type || changedFields.name || '',
        createdBy: changedFields.createdBy || selectedObligation?.createdBy || user?.email || 'system',
        createdDate: changedFields.createdDate || selectedObligation?.createdDate || Date.now()
      };

      console.log('Saving obligation with payload:', payload);

      // Always send a single object (not an array) to the upsert mutation
      await upsertContractObligation(payload).unwrap();
      message.success(payload.id ? 'Obligation updated successfully' : 'Obligation created successfully');
      await obligationsQuery.refetch();
    } catch (error: any) {
      console.error('Error saving obligation:', error.message, error.response?.data || error);
      message.error(`Failed to save obligation: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
      setSelectedObligation(null);
      setObligationModalMode('view');
      setOpenedModal(undefined);
    }
  };

  const handleDeleteObligation = async (data: Obligation) => {
    if (!data.id) {
      message.error('Obligation ID is required for deletion');
      return;
    }
    Modal.confirm({
      title: 'Confirm Deletion',
      content: `Are you sure you want to delete the obligation ?`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        setLoading(true);
        try {
          await deleteContractObligation(data.id).unwrap();
          await obligationsQuery.refetch();
          message.success('Obligation deleted successfully');
        } catch (error) {
          // console.error('Error deleting obligation:', error);
          message.error('Failed to delete obligation');
        } finally {
          setLoading(false);
        }
      }
    });
  };

  const handleDeleteDocument = async (data: any) => {
    if (!data?.id) {
      message.error('Document ID is required for deletion');
      return;
    }

    Modal.confirm({
      title: 'Confirm Deletion',
      content: `Are you sure you want to delete the document "${data.displayName || data.name}"?`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        setLoading(true);
        try {
          const token = getLocalStorage('accessToken');
          await axios({
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            method: 'DELETE',
            url: `${docGen_uri}/document/${data.id}`
          });
          message.success('Document deleted successfully');
          await agreementsByContractIdQuery.refetch();
        } catch (error: any) {
          console.error('Error deleting document:', error);
          message.error(`Failed to delete document: ${error.message || 'Unknown error'}`);
        } finally {
          setLoading(false);
        }
      }
    });
  };

  const triggerPrepareData = async (documentId: string) => {
    try {
      await postPrepareData({ contractId, document_id: documentId }).unwrap();
    } catch (error) {
      console.error('Prepare data error:', error);
      message.error('Failed to trigger document preprocessing');
    }
  };

  // Enhanced function to check prepare-data status (only for edit document)
  const checkPrepareDataStatus = async (documentId: string): Promise<string> => {
    try {
      const response = await postPrepareDataStatus({
        contractId,
        document_id: documentId
      }).unwrap();

      return response.status || 'PENDING';
    } catch (error) {
      console.error('Failed to check prepare-data status:', error);
      throw error;
    }
  };

  // Update your triggerRiskDetection function to also update the current fileData/modalState
  const triggerRiskDetection = async (documentId: string): Promise<void> => {
    try {
      const riskDetectionPayload = {
        contractId,
        document_id: documentId
      };

      const response = await postClauseClassification(riskDetectionPayload).unwrap();

      if (response.risks && Array.isArray(response.risks)) {
        // Store risks persistently
        setDetectedRisks(response.risks);
        currentDocumentRisks.current = {
          documentId: documentId,
          risks: response.risks
        };

        // CRITICAL FIX: Force immediate synchronous updates to prevent override
        const updateWithRisks = (data: any) => ({ ...data, risks: response.risks });

        // Update fileData immediately if it matches the document
        setFileData((prevData: any) => {
          if (prevData && prevData.documentId === documentId) {
            const updated = updateWithRisks(prevData);
            return updated;
          }
          return prevData;
        });

        // Update modalState immediately if it matches the document
        setModalState((prevState) => {
          if (prevState?.data && prevState.data.documentId === documentId) {
            const updated = { ...prevState, data: updateWithRisks(prevState.data) };
            return updated;
          }
          return prevState;
        });

        // CRITICAL: Force multiple updates to override any subsequent overwrites
        // Update again after a microtask to catch any async overwrites
        Promise.resolve().then(() => {
          setFileData((prevData: any) => {
            if (prevData && prevData.documentId === documentId && (!prevData.risks || prevData.risks.length === 0)) {
              return updateWithRisks(prevData);
            }
            return prevData;
          });

          setModalState((prevState) => {
            if (
              prevState?.data &&
              prevState.data.documentId === documentId &&
              (!prevState.data.risks || prevState.data.risks.length === 0)
            ) {
              return { ...prevState, data: updateWithRisks(prevState.data) };
            }
            return prevState;
          });
        });

        message.success('Risk detection analysis completed');
      } else {
        setDetectedRisks([]);
        currentDocumentRisks.current = { documentId: '', risks: [] };
        message.success('Risk detection completed - no risks detected');
      }
    } catch (error: any) {
      console.error('Risk detection failed:', error);
      message.error(`Risk detection failed: ${error.message || 'Unknown error'}`);
      setDetectedRisks([]);
      currentDocumentRisks.current = { documentId: '', risks: [] };
    }
  };
  // Enhanced function to trigger prepare-data with status monitoring (only for edit document)
  const triggerPrepareDataWithStatus = async (documentId: string): Promise<void> => {
    try {
      setIsPreparingData(true);
      setDocumentPreparationStates((prev) => ({ ...prev, [documentId]: 'PREPARING' }));

      // First trigger the prepare-data API
      await postPrepareData({ contractId, document_id: documentId }).unwrap();

      // Poll for status until SUCCESS
      let status = 'PENDING';
      let attempts = 0;
      const maxAttempts = 30; // Maximum 5 minutes (30 * 10 seconds)

      while (status !== 'SUCCESS' && attempts < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 10000)); // Wait 10 seconds

        try {
          status = await checkPrepareDataStatus(documentId);
          setPrepareDataStatus(status);
          setDocumentPreparationStates((prev) => ({ ...prev, [documentId]: status }));
          attempts++;

          if (status === 'FAILED') {
            throw new Error('Document preparation failed');
          }
        } catch (statusError) {
          console.error(`Status check failed on attempt ${attempts}:`, statusError);
          if (attempts >= maxAttempts) {
            throw new Error('Maximum status check attempts reached');
          }
        }
      }

      if (status === 'SUCCESS') {
        message.success('Document prepared successfully for analysis');
        setDocumentPreparationStates((prev) => ({ ...prev, [documentId]: 'SUCCESS' }));

        // Trigger risk detection/clause classification
        await triggerRiskDetection(documentId);
      } else {
        throw new Error('Document preparation timed out');
      }
    } catch (error: any) {
      message.error(`Failed to prepare document: ${error.message || 'Unknown error'}`);
      setDocumentPreparationStates((prev) => ({ ...prev, [documentId]: 'FAILED' }));
      throw error;
    } finally {
      setIsPreparingData(false);
      setPrepareDataStatus('');
    }
  };
  useEffect(() => {
    if (agreementsByContractIdQuery?.isSuccess && agreementsByContractIdQuery?.data && contractByIdQuery?.data) {
      setDocRows(agreementsByContractIdQuery.data);
      const document = agreementsByContractIdQuery.data[0];
      if (document) {
        setChatbotModal((prev) => ({
          ...prev,
          documentId: document.id,
          contractName: contractByIdQuery.data.name || '',
          fileType: document.fileType || 'pdf',
          chatbotType: prev.chatbotType || 'summary'
        }));
      } else {
        console.warn('No documents found in agreementsByContractIdQuery.data');
      }
    } else if (agreementsByContractIdQuery?.isError) {
      console.error('Error fetching agreements:', agreementsByContractIdQuery.error);
      setDocRows([]);
    }
  }, [agreementsByContractIdQuery, contractByIdQuery?.data]);

  // Add this useEffect to protect risks from being overwritten
  useEffect(() => {
    const currentRisks = currentDocumentRisks.current.risks;
    const currentDocId = currentDocumentRisks.current.documentId;

    if (currentRisks && currentRisks.length > 0 && currentDocId) {
      // Protect fileData
      setFileData((prevData: any) => {
        if (prevData && prevData.documentId === currentDocId && (!prevData.risks || prevData.risks.length === 0)) {
          return { ...prevData, risks: currentRisks };
        }
        return prevData;
      });

      // Protect modalState
      setModalState((prevState) => {
        if (
          prevState?.data &&
          prevState.data.documentId === currentDocId &&
          (!prevState.data.risks || prevState.data.risks.length === 0)
        ) {
          return {
            ...prevState,
            data: { ...prevState.data, risks: currentRisks }
          };
        }
        return prevState;
      });

      // Also update detectedRisks state
      if (!detectedRisks || detectedRisks.length === 0) {
        setDetectedRisks(currentRisks);
      }
    }
  }, [detectedRisks, fileData, modalState]);

  useEffect(() => {
    if (chatbotModal.documentId) {
      const storageKey = `chatbot_state_${contractId}_${chatbotModal.documentId}_${chatbotModal.chatbotType}`;
      try {
        const savedState = localStorage.getItem(storageKey);
        if (savedState) {
          const { prepared } = JSON.parse(savedState);
          setCachedAnalyses((prev) => ({ ...prev, [chatbotModal.documentId]: !!prepared }));
        } else {
          setCachedAnalyses((prev) => ({ ...prev, [chatbotModal.documentId]: false }));
        }
      } catch (error) {
        console.error('Failed to load state from local storage:', error);
        setCachedAnalyses((prev) => ({ ...prev, [chatbotModal.documentId]: false }));
      }
    }
  }, [contractId, chatbotModal.documentId, chatbotModal.chatbotType]);

  useEffect(() => {
    if (chevronsByContractQuery.isSuccess) {
      let chevrons: any[] = [];
      if (!isEmpty(chevronsByContractQuery.data)) {
        chevrons = map(
          groupBy(
            filter(sortBy(chevronsByContractQuery.data, [(o) => Number(o.sequence)]), (stt: any) => stt.isActive),
            'name'
          ),
          (statuses: any[], stageName: string) => ({
            stage: stageName,
            statuses: uniq(statuses.map((s) => s.entityStatus))
          })
        );
      } else {
        chevrons = defaultStageStatuses;
      }
      setUserStatuses(chevrons);
    }
  }, [chevronsByContractQuery]);

  useEffect(() => {
    if (agreementsByContractIdQuery?.isSuccess) {
      setDocRows(agreementsByContractIdQuery?.data);
    }
  }, [agreementsByContractIdQuery]);

  useEffect(() => {
    if (!isEmpty(transactionsQuery?.data) && transactionsQuery?.data !== 'No data found') {
      const email = getLocalStorage('email');
      const approvals = filter(transactionsQuery?.data, (transaction) => {
        return !isEmpty(
          filter(
            transaction.approvalStepTransactions,
            (approvalStep) =>
              approvalStep.approver &&
              approvalStep.approver === email &&
              (approvalStep.status === approval_status.pending || approvalStep.status === approval_status.rejected)
          )
        );
      });
      setApprovalsByLoggedInUser(approvals);
    }
  }, [transactionsQuery]);

  useEffect(() => {
    if (fileData) {
      // CRITICAL: Preserve existing risks when setting modalState
      const existingRisks = fileData.risks || currentDocumentRisks.current.risks || detectedRisks || [];

      setModalState({
        entity: fileData.tab || ClmRenderType.Preview,
        data: {
          ...fileData,
          risks: existingRisks // Ensure risks are preserved
        },
        mode: Mode.Edit
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileData]);

  const handleDownload = async (rowData: any) => {
    const token = getLocalStorage('accessToken');
    axios({
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'GET',
      responseType: 'blob',
      url: `${docGen_uri}/download-agreement/${rowData?.id}`
    }).then((response: any) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${rowData?.name}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    });
  };

  const handleAddRelatedEntity = (type: ClmRenderType) => {
    setModalState({
      mode: Mode.Create,
      entity: type,
      data: { parentId: contractByIdQuery?.data?.id, parentName: contractByIdQuery?.data?.name, parentType: 'Contract' }
    });
  };

  const handleActionRelatedEntity = (id: string, mode: Mode) => {
    const data = find(allClausesByContractIdQuery?.data, (item: any) => item.id === id);
    if (data) {
      setModalState({
        mode,
        entity: data.clauseAppliedTo,
        data: {
          ...data,
          parentId: contractByIdQuery?.data?.id,
          parentName: contractByIdQuery?.data?.name,
          parentType: 'Contract'
        }
      });
    }
  };

  const handleActionContract = (mode: Mode) => {
    setModalState({
      mode,
      entity: ClmRenderType.Contract,
      data: contractByIdQuery.data,
      activeStep: mode === Mode.Edit ? 'Contract Details' : undefined
    });
  };
  const handleViewRow = (id: string, tab: ClmRenderType) => {
    router.push(`${pathname}/${tab}/${id}?contractName=${contractByIdQuery?.data?.name}`);
    return;
  };
  const handleViewObligation = (data: Obligation) => {
    setSelectedObligation(data);
    setObligationModalMode('view');
    setOpenedModal('obligationDetail');
  };

  const getDocxToHtml = async (id: string): Promise<string | null> => {
    try {
      const token = getLocalStorage('accessToken');
      const url = `${docGen_uri}/docx-to-html/${id}`;
      const response = await axios({
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: 'GET',
        url
      });
      const contentHtml = await response?.data?.data;
      return contentHtml;
    } catch (error: any) {
      console.log('error: ', error);
    }
    return null;
  };

  const handlePreviewFile = async (id: string, tab: ClmRenderType, source?: string) => {
    const foundFile = docRows.find((item) => item.id === id);
    if (!foundFile) {
      message.error('Document not found');
      return;
    }

    setLoading(true);
    try {
      const token = getLocalStorage('accessToken');
      const response = await axios({
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        method: 'GET',
        responseType: 'blob',
        url: `${docGen_uri}/download-agreement/${id}`
      });

      // router.push(`${pathname}?modal=inlineEdit&documentId=${id}`);
      if (tab === ClmRenderType.InlineEdit) {
        router.push(`${pathname}?modal=inlineEdit&documentId=${id}`);
      }

      // Use risks from ref if available, otherwise use current state
      const availableRisks =
        currentDocumentRisks.current.documentId === id ? currentDocumentRisks.current.risks : detectedRisks;

      if (foundFile.fileType === 'docx') {
        let fullHtml = '';
        const htmlFromApi = await getDocxToHtml(id);
        if (htmlFromApi) {
          fullHtml = htmlFromApi;
        } else {
          if (!bodyRef.current) {
            bodyRef.current = document.createElement('div');
          }
          if (!styleRef.current) {
            styleRef.current = document.createElement('div');
          }
          // Ensure refs are not null
          if (bodyRef.current && styleRef.current) {
            await renderAsync(response.data, bodyRef.current, styleRef.current, {
              className: 'docx',
              inWrapper: false,
              renderChanges: true
            });
            const content = bodyRef.current.innerHTML;
            fullHtml = `${content}`;
          } else {
            throw new Error('Failed to initialize bodyRef or styleRef');
          }
        }

        // Create fileData with available risks
        const fileDataWithRisks = {
          documentId: id,
          contractId,
          fileName: foundFile.name,
          html: fullHtml,
          tab,
          fileInfo: foundFile,
          risks: availableRisks, // Use available risks
          source: source || 'edit'
        };

        localStorage.setItem(
          'inlineEditModalState',
          JSON.stringify({
            open: true,
            editedData: fileDataWithRisks,
            modalType: 'inlineEdit'
          })
        );

        setFileData(fileDataWithRisks);
      } else {
        const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
        const fileUrl = URL.createObjectURL(pdfBlob);

        // Create modalData with available risks
        const modalDataWithRisks = {
          entity: tab,
          data: {
            documentId: id,
            contractId,
            fileName: foundFile.name,
            url: fileUrl,
            fileInfo: foundFile,
            risks: availableRisks // Use available risks
          },
          mode: Mode.Edit
        };

        localStorage.setItem(
          'inlineEditModalState',
          JSON.stringify({
            open: true,
            editedData: modalDataWithRisks.data,
            modalType: 'inlineEdit'
          })
        );

        setModalState(modalDataWithRisks);
      }

      // Enhanced section for edit document flow
      if (tab === ClmRenderType.InlineEdit || source === 'edit') {
        try {
          let currentStatus = '';
          try {
            currentStatus = await checkPrepareDataStatus(id);
            console.log(`Current prepare-data status: ${currentStatus}`);
          } catch (statusError) {
            console.log('Status check failed, will trigger prepare-data');
            currentStatus = 'FAILED';
          }

          if (currentStatus === 'SUCCESS') {
            message.info('Document already prepared, running risk detection...');
            await triggerRiskDetection(id);
          } else {
            message.info('Preparing document for analysis...');
            await triggerPrepareDataWithStatus(id);
          }
        } catch (error) {
          console.error('Enhanced document preparation flow failed:', error);
        }
      } else {
        await triggerPrepareData(id);
      }
    } catch (error: any) {
      console.error('Error in handlePreviewFile:', error.message);
      message.error('Failed to load document');
    } finally {
      setLoading(false);
    }
  };
  // eslint-disable-next-line
  const renderDocx = async (
    arrayBuffer: any,
    bodyRef: React.MutableRefObject<HTMLDivElement | null>,
    styleRef: React.MutableRefObject<HTMLDivElement | null>,
    fileName: string,
    documentId: string,
    tab: ClmRenderType,
    file: any,
    risks: any[]
  ) => {
    try {
      if (!bodyRef.current) {
        bodyRef.current = document.createElement('div');
      }
      if (!styleRef.current) {
        styleRef.current = document.createElement('div');
      }
      // Ensure refs are not null
      if (bodyRef.current && styleRef.current) {
        await renderAsync(arrayBuffer, bodyRef.current, styleRef.current, {
          className: 'docx',
          inWrapper: false,
          renderChanges: true
        });

        const content = bodyRef.current.innerHTML;
        const fullHtml = `${content}`;
        setFileData({ documentId, contractId, fileName, html: fullHtml, tab, fileInfo: file, risks });
      } else {
        console.error('Error rendering docx: bodyRef or styleRef is null');
      }
    } catch (error) {
      console.error('Error rendering docx:', error);
    }
  };

  const handleRefetch = () => {
    contractByIdQuery?.refetch();
    allClausesByContractIdQuery?.refetch();
    transactionsQuery.refetch();
    agreementsByContractIdQuery.refetch();
    setTriggerRefetch((prev) => prev + 1);
  };

  const handleCloseModal = () => {
    if (openedModal === 'sendToReview' && modalState?.entity === ClmRenderType.InlineEdit) {
      setModalState(undefined);
    } else {
      setModalState(undefined);
      setOpenedModal(undefined);
    }
    setFileData(null);
    setDetectedRisks([]); // Add this line
    setSelectedObligation(null);
    setObligationModalMode('view');
    transactionsQuery.refetch();
    localStorage.removeItem('inlineEditModalState');
    router.push(pathname);
  };

  const handleBack = () => {
    if (showHierarchy) {
      setShowHierarchy(false);
    } else {
      router.push(RouteNames.Clm.contract);
    }
  };

  const handleAddLineItem = () => {
    setOpenedModal('lineItem');
  };

  const handleSaveLineItems = async () => {
    if (lineItemsGridApiRef.current) {
      const lineItems: ContractLineItem[] = [];
      lineItemsGridApiRef.current.forEachNode((node: any) => {
        lineItems.push({ ...node.data.lineItem, quantity: node.data.quantity, listPrice: node.data.listPrice });
      });
      const promises = lineItems.map(
        async (item) =>
          await upsertContractObject({
            pathName: ApiPathNames.Clm.contract_line_items,
            requestBody: { ...item }
          })
      );
      // dispatchResponseMessage({
      //   successMessage: 'Save contract line items successfully',
      // });
      await Promise.all(promises);
      setTriggerRefetchContractLineItems((prev) => prev + 1);
      message.success('Contract line items saved successfully');
    }
  };

  const handleExportClauses = async () => {
    setLoading(true);
    try {
      const token = getLocalStorage('accessToken');
      const response = await axios({
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: 'GET',
        responseType: 'blob', // Expecting a file response
        url: `${docGen_uri}/export-clause-export/${contractId}`
      });
      // Create a downloadable file from the response
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `contract_clauses_${contractId}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      message.success('Clauses exported successfully');
    } catch (error) {
      console.error('Error exporting clauses:', error);
      message.error('Failed to export clauses');
    } finally {
      setLoading(false);
    }
  };

  const onStatusChange = async (status: string, documentData: any) => {
    setLoading(true);
    try {
      const payload = { ...documentData, status };
      await upsertContractObject({
        pathName: ApiPathNames.Clm.Contract.agreements,
        requestBody: payload
      });
      if (contractByIdQuery?.data) {
        await upsertContractObject({
          pathName: `${ApiPathNames.Clm.contract}/${contractId}`,
          requestBody: { ...contractByIdQuery.data, status }
        });
      }
      await agreementsByContractIdQuery.refetch();
      await contractByIdQuery.refetch();
      message.success('Status updated successfully');
    } catch (error) {
      console.error('Error updating status:', error);
      message.error('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const getActions = useCallback(
    (common: any) => {
      // Check if all documents are PDFs
      const allDocumentsArePDF = docRows.length > 0 && docRows.every((doc) => doc.fileType === 'pdf');

      const actions = [
        {
          buttonRenderer: (
            <Tooltip title="Generate Document">
              <Button
                type="text"
                shape="circle"
                style={{ color: themeToken.cyan }}
                icon={<SnippetsOutlined />}
                onClick={() => setOpenedModal('generateDocument')}
                disabled={isRestrictedStatus(contractByIdQuery.data?.status)}
              />
            </Tooltip>
          )
        },
        {
          buttonRenderer: (
            <Tooltip title="Send To Review">
              <Button
                type="text"
                disabled={
                  isEmpty(docRows) || isRestrictedStatus(contractByIdQuery.data?.status) || allDocumentsArePDF // Disable if all documents are PDFs
                }
                shape="circle"
                icon={
                  <MailOutlined
                    style={{
                      color: isEmpty(docRows) || allDocumentsArePDF ? themeToken.geekblue3 : themeToken.colorError
                    }}
                  />
                }
                onClick={() => setOpenedModal('sendToReview')}
              />
            </Tooltip>
          )
        },
        common.onGraph(() => setShowHierarchy(true))
      ];
      if (
        entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) &&
        !isRestrictedStatus(contractByIdQuery.data?.status)
      ) {
        actions.push(common.onEdit(() => handleActionContract(Mode.Edit)));
      }
      if (
        entityPermission?.permissionTypes?.includes(PermissionType.DELETE) &&
        !isRestrictedStatus(contractByIdQuery.data?.status)
      ) {
        actions.push(common.onDelete(() => handleActionContract(Mode.Delete)));
      }
      return actions;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entityPermission?.permissionTypes, contractByIdQuery, docRows]
  );

  const handleOpenChatbot = (chatbotType: 'summary' | 'clauses' | 'risks' | 'qna' | 'translate' | 'reminder') => {
    if (docRows.length > 0) {
      const document = docRows[0];
      setChatbotModal({
        open: true,
        documentId: document.id,
        contractName: contractByIdQuery.data?.name || '',
        fileType: document.fileType || 'pdf',
        autoStartAnalysis: !cachedAnalyses[document.id],
        chatbotType
      });
    } else {
      console.warn('No documents available to open chatbot');
    }
  };

  const handleRetain = async (id: string) => {
    try {
      await postRetain({ id }).unwrap();
      handleRefetch();
    } catch (error) {
      console.error('Retain failed!');
    }
  };

  const layout =
    contractByIdQuery.data?.type === 'SOW'
      ? [
          <Flex key="detail-renderer" vertical gap={24}>
            <div>
              <DetailRenderer
                items={[
                  ...getContractMetadata({ entityDef: entityDefQuery?.data }),
                  ...getContractRequiredFieldsByType({ type: contractByIdQuery.data?.type })
                ]}
                numCols={3}
                objectDetail={contractBasicInfo}
                selectionMap={selectOptionsQuery?.data}
              />
            </div>
          </Flex>,
          <ClauseTable
            key={ClmRenderType.TC}
            contractId={contractId}
            tab={ClmRenderType.TC}
            triggerRefetch={triggerRefetch}
            contractStatus={contractByIdQuery.data?.status}
            onAdd={
              isRestrictedStatus(contractByIdQuery.data?.status)
                ? undefined
                : () => handleAddRelatedEntity(ClmRenderType.TC)
            }
            onView={(id) => handleViewRow(id, ClmRenderType.TC_KEY)}
            onEdit={
              isRestrictedStatus(contractByIdQuery.data?.status)
                ? undefined
                : (id: string) => handleActionRelatedEntity(id, Mode.Edit)
            }
            onDelete={
              isRestrictedStatus(contractByIdQuery.data?.status)
                ? undefined
                : (id: string) => handleActionRelatedEntity(id, Mode.Delete)
            }
            exportButton={
              <Button
                icon={<DownloadOutlined />}
                onClick={handleExportClauses}
                disabled={isRestrictedStatus(contractByIdQuery.data?.status)}
              >
                Export
              </Button>
            }
          />,
          <Flex key="line-item-section" vertical>
            {entityPermission?.permissionTypes?.includes(PermissionType.CREATE) &&
              !isRestrictedStatus(contractByIdQuery.data?.status) && (
                <Flex key="line-item-buttons" align="center" justify="flex-end" className="mb-2 gap-2">
                  <Button
                    icon={<SaveOutlined />}
                    onClick={handleSaveLineItems}
                    disabled={isRestrictedStatus(contractByIdQuery.data?.status)}
                  >
                    Save
                  </Button>
                  <Button
                    icon={<PlusCircleOutlined />}
                    onClick={handleAddLineItem}
                    disabled={isRestrictedStatus(contractByIdQuery.data?.status)}
                  >
                    Add
                  </Button>
                </Flex>
              )}
            <LineItemTable
              key={ClmRenderType.LineItems}
              isSOW={true}
              apiRef={lineItemsGridApiRef}
              onView={(id) => handleViewRow(id, ClmRenderType.LineItems)}
              parentData={contractByIdQuery?.data}
              tab={ClmRenderType.LineItems}
              triggerRefetch={triggerRefetchContractLineItems}
            />
          </Flex>,
          <div key={ClmRenderType.Documents} className="h-[400px]">
            {agreementsByContractIdQuery.isError && (
              <ErrorResult
                error={JSON.stringify(agreementsByContractIdQuery.error)}
                errorMessage="Error while fetching documents!"
              />
            )}
            {agreementsByContractIdQuery.isSuccess && (
              <Table
                key={`${ClmRenderType.Documents}-table`}
                loading={agreementsByContractIdQuery.isLoading}
                table={{
                  columnDefs: mapTableColumns({
                    fields: getDocumentsMetadata(
                      handleDownload,
                      onStatusChange,
                      selectOptionsQuery?.data?.[SelectionNames.Clm.Contract.Notes_Attachements.status]
                    ),
                    selectionMap: selectOptionsQuery?.data,
                    customActions: (data: any) => {
                      const restrictedDocumentStatuses = ['Draft', 'Rejected'];
                      const isDocumentRestricted = restrictedDocumentStatuses.some(
                        (status) => status.toLowerCase() === data?.status?.toLowerCase()
                      );

                      return [
                        ...(data?.status === 'Archived'
                          ? [
                              {
                                tooltipProps: { title: 'Retain' },
                                buttonProps: {
                                  icon: <Image src={retainIcon} alt="retain" />,
                                  onClick: () => {
                                    handleRetain(data?.id);
                                  },
                                  disabled: isRestrictedStatus(contractByIdQuery.data?.status)
                                }
                              }
                            ]
                          : []),
                        ...(data?.fileType === 'docx' &&
                        !isRestrictedStatus(contractByIdQuery.data?.status) &&
                        data?.status !== 'Archived'
                          ? [
                              {
                                tooltipProps: {
                                  title:
                                    documentPreparationStates[data.id] === 'PREPARING'
                                      ? `Preparing document (${documentPreparationStates[data.id]})...`
                                      : 'Edit Document'
                                },
                                buttonProps: {
                                  icon:
                                    documentPreparationStates[data.id] === 'PREPARING' ? (
                                      <LoadingOutlined />
                                    ) : (
                                      <Image src={inlineEditIcon} alt="inline-edit" />
                                    ),
                                  onClick: () => handlePreviewFile(data.id, ClmRenderType.InlineEdit, 'edit'),
                                  disabled:
                                    isRestrictedStatus(contractByIdQuery.data?.status) ||
                                    documentPreparationStates[data.id] === 'PREPARING',
                                  loading: documentPreparationStates[data.id] === 'PREPARING'
                                }
                              }
                            ]
                          : []),
                        ...((data?.fileType === 'docx' || data?.fileType === 'pdf') &&
                        !isRestrictedStatus(contractByIdQuery.data?.status)
                          ? [
                              {
                                tooltipProps: { title: 'Summary' },
                                buttonProps: {
                                  icon: <StarOutlined />,
                                  onClick: () => handleOpenChatbot('summary'),
                                  disabled: isRestrictedStatus(contractByIdQuery.data?.status) || isDocumentRestricted,
                                  'aria-label': 'View document summary'
                                }
                              }
                            ]
                          : []),
                        ...(((data?.fileType === 'docx' || data?.fileType === 'pdf') &&
                          !isRestrictedStatus(contractByIdQuery.data?.status) &&
                          !isDocumentRestricted &&
                          data?.status === 'Accepted') ||
                        data?.status === 'Pending Review'
                          ? [
                              {
                                tooltipProps: { title: 'E-Sign' },
                                buttonProps: {
                                  icon: <Image src={eSignIcon} alt="e-sign" />,
                                  onClick: () => handlePreviewFile(data.id, ClmRenderType.Preview),
                                  disabled: isRestrictedStatus(contractByIdQuery.data?.status)
                                }
                              }
                            ]
                          : []),
                        ...(data?.status === 'Sent for E-Sign'
                          ? [
                              {
                                tooltipProps: { title: 'History' },
                                buttonProps: {
                                  icon: (
                                    <Popover
                                      placement="leftTop"
                                      content={
                                        <div className="w-[840px] h-[150px]">
                                          <DocuSignatureActivity documentId={data.id} />
                                        </div>
                                      }
                                    >
                                      <InfoCircleOutlined className="text-[20px]" />
                                    </Popover>
                                  )
                                }
                              }
                            ]
                          : []),

                        ...(!isRestrictedStatus(contractByIdQuery.data?.status)
                          ? [
                              {
                                tooltipProps: { title: 'Delete' },
                                buttonProps: {
                                  icon: <DeleteOutlined />,
                                  onClick: () => handleDeleteDocument(data),
                                  disabled: isRestrictedStatus(contractByIdQuery.data?.status)
                                }
                              }
                            ]
                          : [])
                      ];
                    }
                  }),
                  rowData: docRows.filter((item) => item?.version !== 0)
                }}
                tableActionsProps={{
                  hiddenDropdown: true,
                  rightActions: (
                    <Button
                      onClick={() => setOpenedModal('uploadDoc')}
                      disabled={isRestrictedStatus(contractByIdQuery.data?.status)}
                    >
                      Upload
                    </Button>
                  )
                }}
              />
            )}
          </div>,
          <div key="Obligation" id="Obligation" className="min-h-[400px] h-auto">
            <Flex justify="flex-end" align="center" className="mb-4" gap={8}>
              <Tooltip title="Obligation & Renewal" placement="top">
                <Button
                  type="primary"
                  size="large"
                  icon={<ClockCircleOutlined style={{ fontSize: 20 }} />}
                  style={{
                    borderRadius: '50%',
                    width: 48,
                    height: 48,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    background: isHovering ? themeToken.colorPrimaryHover : themeToken.colorPrimary,
                    transition: 'background 0.3s ease'
                  }}
                  onMouseEnter={() => setIsHovering(true)}
                  onMouseLeave={() => setIsHovering(false)}
                  disabled={isEmpty(docRows)}
                  onClick={() => handleOpenChatbot('reminder')}
                />
              </Tooltip>
              <Button
                icon={<PlusCircleOutlined />}
                onClick={handleAddObligation}
                disabled={isRestrictedStatus(contractByIdQuery.data?.status)}
              >
                Add
              </Button>
            </Flex>
            {obligationsQuery.isError && (
              <ErrorResult
                error={JSON.stringify(obligationsQuery.error)}
                errorMessage="Error while fetching obligations!"
              />
            )}
            {obligationsQuery.isLoading && (
              <Flex justify="center" align="center" className="min-h-[400px]">
                <Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} />
              </Flex>
            )}
            {obligationsQuery.isSuccess && (
              <>
                {isEmpty(obligationsQuery.data?.data) ? (
                  <Flex justify="center" align="center" className="min-h-[400px] flex-col">
                    <Image src="/icons/no-data--colorful.svg" alt="No data" width={120} height={120} />
                    <Text style={{ color: '#999999', fontWeight: 500, opacity: 0.8, fontSize: '12px' }}>No data</Text>
                  </Flex>
                ) : (
                  <Table
                    key="Obligations-table"
                    loading={obligationsQuery.isLoading}
                    table={{
                      columnDefs: mapTableColumns({
                        fields: getObligationsMetadata(),
                        selectionMap: selectOptionsQuery?.data,
                        customActions: (data: any) => [
                          {
                            tooltipProps: { title: 'View' },
                            buttonProps: {
                              icon: <EyeOutlined />,
                              onClick: () => handleViewObligation(data)
                            }
                          },
                          {
                            tooltipProps: { title: 'Edit' },
                            buttonProps: {
                              icon: <EditOutlined />,
                              onClick: () => handleEditObligation(data),
                              disabled: isRestrictedStatus(contractByIdQuery.data?.status)
                            }
                          },
                          {
                            tooltipProps: { title: 'Delete' },
                            buttonProps: {
                              icon: <DeleteOutlined />,
                              onClick: () => handleDeleteObligation(data),
                              disabled: isRestrictedStatus(contractByIdQuery.data?.status)
                            }
                          }
                        ]
                      }),
                      rowData:
                        obligationsQuery.data?.data.map((item: any) => ({
                          ...item,
                          status: item.status || 'Draft'
                        })) || []
                    }}
                    pagination={{
                      total: obligationsQuery.data?.totalElements || 0,
                      size: 'small',
                      current: obligationsQuery.data?.currentPage || 1,
                      defaultPageSize: pagination.size,
                      onChange: handlePaginationChange
                    }}
                  />
                )}
              </>
            )}
          </div>,
          <Table
            key={ClmRenderType.AuditLogs}
            table={{
              columnDefs: mapTableColumns({
                fields: getAuditLogMetadata(),
                selectionMap: selectOptionsQuery?.data
              }),
              rowData: auditLogDefQuery?.data?.results || []
            }}
            pagination={{
              total: auditLogDefQuery?.data?.totalRecords || 0,
              size: 'small',
              current: 1,
              defaultPageSize: pagination.size,
              onChange: handlePaginationChange
            }}
          />,
          <Table
            key={ClmRenderType.ActivityLog}
            table={{
              columnDefs: mapTableColumns({
                fields: getAuditLogMetadata(),
                selectionMap: selectOptionsQuery?.data
              }),
              rowData: activityLogDefQuery?.data?.results || []
            }}
            pagination={{
              total: activityLogDefQuery?.data?.totalRecords || 0,
              size: 'small',
              current: 1,
              defaultPageSize: pagination.size,
              onChange: handlePaginationChange
            }}
          />
        ]
      : [
          <Flex key="detail-renderer" vertical gap={24}>
            <div>
              <DetailRenderer
                items={getContractMetadata({ entityDef: entityDefQuery?.data })}
                numCols={3}
                objectDetail={contractBasicInfo}
                selectionMap={selectOptionsQuery?.data}
              />
            </div>
            <div>
              <DetailRenderer
                items={getContractRequiredFieldsByType({ type: contractByIdQuery.data?.type })}
                numCols={3}
                objectDetail={contractByIdQuery?.data}
                selectionMap={selectOptionsQuery?.data}
              />
            </div>
            {/* <div>
              <Title>Optional Fields</Title>
              <Divider style={{ borderColor: themeToken.colorBorder }} />
              <DetailRenderer
                items={getContractOptionalFieldsByType({ type: contractByIdQuery.data?.type })}
                numCols={3}
                objectDetail={contractByIdQuery?.data}
                selectionMap={selectOptionsQuery?.data}
              />
            </div> */}{' '}
            {/* Added from snippet */}
          </Flex>,
          <ClauseTable
            key={ClmRenderType.TC}
            contractId={contractId}
            tab={ClmRenderType.TC}
            triggerRefetch={triggerRefetch}
            contractStatus={contractByIdQuery.data?.status}
            onAdd={
              isRestrictedStatus(contractByIdQuery.data?.status)
                ? undefined
                : () => handleAddRelatedEntity(ClmRenderType.TC)
            }
            onView={(id) => handleViewRow(id, ClmRenderType.TC_KEY)}
            onEdit={
              isRestrictedStatus(contractByIdQuery.data?.status)
                ? undefined
                : (id: string) => handleActionRelatedEntity(id, Mode.Edit)
            }
            onDelete={
              isRestrictedStatus(contractByIdQuery.data?.status)
                ? undefined
                : (id: string) => handleActionRelatedEntity(id, Mode.Delete)
            }
            exportButton={
              <Button
                icon={<DownloadOutlined />}
                onClick={handleExportClauses}
                disabled={isRestrictedStatus(contractByIdQuery.data?.status)}
              >
                Export
              </Button>
            }
          />,
          <div key={ClmRenderType.Documents} className="h-[400px]">
            {agreementsByContractIdQuery.isError && (
              <ErrorResult
                error={JSON.stringify(agreementsByContractIdQuery.error)}
                errorMessage="Error while fetching documents!"
              />
            )}
            {agreementsByContractIdQuery.isSuccess && (
              <Table
                key={`${ClmRenderType.Documents}-table`}
                loading={agreementsByContractIdQuery.isLoading}
                table={{
                  columnDefs: mapTableColumns({
                    fields: getDocumentsMetadata(
                      handleDownload,
                      onStatusChange,
                      selectOptionsQuery?.data?.[SelectionNames.Clm.Contract.Notes_Attachements.status]
                    ),
                    selectionMap: selectOptionsQuery?.data,
                    customActions: (data: any) => {
                      const restrictedDocumentStatuses = ['Draft', 'Rejected'];
                      const isDocumentRestricted = restrictedDocumentStatuses.some(
                        (status) => status.toLowerCase() === data?.status?.toLowerCase()
                      );

                      return [
                        ...(data?.status === 'Archived'
                          ? [
                              {
                                tooltipProps: { title: 'Retain' },
                                buttonProps: {
                                  icon: <Image src={retainIcon} alt="retain" />,
                                  onClick: () => {
                                    handleRetain(data?.id);
                                  },
                                  disabled: isRestrictedStatus(contractByIdQuery.data?.status)
                                }
                              }
                            ]
                          : []),
                        ...(data?.fileType === 'docx' &&
                        !isRestrictedStatus(contractByIdQuery.data?.status) &&
                        data?.status !== 'Archived'
                          ? [
                              {
                                tooltipProps: {
                                  title:
                                    documentPreparationStates[data.id] === 'PREPARING'
                                      ? `Preparing document (${documentPreparationStates[data.id]})...`
                                      : 'Edit Document'
                                },
                                buttonProps: {
                                  icon:
                                    documentPreparationStates[data.id] === 'PREPARING' ? (
                                      <LoadingOutlined />
                                    ) : (
                                      <Image src={inlineEditIcon} alt="inline-edit" />
                                    ),
                                  onClick: () => handlePreviewFile(data.id, ClmRenderType.InlineEdit, 'edit'),
                                  disabled:
                                    isRestrictedStatus(contractByIdQuery.data?.status) ||
                                    documentPreparationStates[data.id] === 'PREPARING',
                                  loading: documentPreparationStates[data.id] === 'PREPARING'
                                }
                              }
                            ]
                          : []),
                        ...((data?.fileType === 'docx' || data?.fileType === 'pdf') &&
                        !isRestrictedStatus(contractByIdQuery.data?.status)
                          ? [
                              {
                                tooltipProps: { title: 'Summary' },
                                buttonProps: {
                                  icon: <StarOutlined />,
                                  onClick: () => handleOpenChatbot('summary'),
                                  disabled: isRestrictedStatus(contractByIdQuery.data?.status) || isDocumentRestricted,
                                  'aria-label': 'View document summary'
                                }
                              }
                            ]
                          : []),
                        ...(((data?.fileType === 'docx' || data?.fileType === 'pdf') &&
                          !isRestrictedStatus(contractByIdQuery.data?.status) &&
                          !isDocumentRestricted &&
                          data?.status === 'Accepted') ||
                        data?.status === 'Pending Review'
                          ? [
                              {
                                tooltipProps: { title: 'E-Sign' },
                                buttonProps: {
                                  icon: <Image src={eSignIcon} alt="e-sign" />,
                                  onClick: () => handlePreviewFile(data.id, ClmRenderType.Preview),
                                  disabled: isRestrictedStatus(contractByIdQuery.data?.status)
                                }
                              }
                            ]
                          : []),
                        ...(data?.status === 'Sent for E-Sign'
                          ? [
                              {
                                tooltipProps: { title: 'History' },
                                buttonProps: {
                                  icon: (
                                    <Popover
                                      placement="leftTop"
                                      content={
                                        <div className="w-[840px] h-[150px]">
                                          <DocuSignatureActivity documentId={data.id} />
                                        </div>
                                      }
                                    >
                                      <InfoCircleOutlined className="text-[20px]" />
                                    </Popover>
                                  )
                                }
                              }
                            ]
                          : []),

                        ...(!isRestrictedStatus(contractByIdQuery.data?.status)
                          ? [
                              {
                                tooltipProps: { title: 'Delete' },
                                buttonProps: {
                                  icon: <DeleteOutlined />,
                                  onClick: () => handleDeleteDocument(data),
                                  disabled: isRestrictedStatus(contractByIdQuery.data?.status)
                                }
                              }
                            ]
                          : [])
                      ];
                    }
                  }),
                  rowData: docRows.filter((item) => item?.version !== 0)
                }}
                tableActionsProps={{
                  hiddenDropdown: true,
                  rightActions: (
                    <Button
                      onClick={() => setOpenedModal('uploadDoc')}
                      disabled={isRestrictedStatus(contractByIdQuery.data?.status)}
                    >
                      Upload
                    </Button>
                  )
                }}
              />
            )}
          </div>,
          <div key="Obligation" id="Obligation" className="min-h-[400px] h-auto">
            <Flex justify="flex-end" align="center" className="mb-4" gap={8}>
              <Tooltip title="Obligation & Renewal" placement="top">
                <Button
                  type="primary"
                  size="large"
                  icon={<ClockCircleOutlined style={{ fontSize: 18 }} />}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    background: isHovering ? themeToken.colorPrimaryHover : themeToken.colorPrimary,
                    transition: 'background 0.3s ease'
                  }}
                  onMouseEnter={() => setIsHovering(true)}
                  onMouseLeave={() => setIsHovering(false)}
                  disabled={isEmpty(docRows)}
                  onClick={() => handleOpenChatbot('reminder')}
                />
              </Tooltip>
              <Button
                icon={<PlusCircleOutlined />}
                onClick={handleAddObligation}
                disabled={isRestrictedStatus(contractByIdQuery.data?.status)}
              >
                Add
              </Button>
            </Flex>
            {obligationsQuery.isError && (
              <ErrorResult
                error={JSON.stringify(obligationsQuery.error)}
                errorMessage="Error while fetching obligations!"
              />
            )}
            {obligationsQuery.isLoading && (
              <Flex justify="center" align="center" className="min-h-[400px]">
                <Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} />
              </Flex>
            )}
            {obligationsQuery.isSuccess && (
              <>
                {isEmpty(obligationsQuery.data?.data) ? (
                  <Flex justify="center" align="center" className="min-h-[400px] flex-col">
                    <Image src="/icons/no-data--colorful.svg" alt="No data" width={120} height={120} />
                    <Text style={{ color: '#999999', fontWeight: 500, opacity: 0.8, fontSize: '12px' }}>No data</Text>
                  </Flex>
                ) : (
                  <Table
                    key="Obligations-table"
                    loading={obligationsQuery.isLoading}
                    table={{
                      columnDefs: mapTableColumns({
                        fields: getObligationsMetadata(),
                        selectionMap: selectOptionsQuery?.data,
                        customActions: (data: any) => [
                          {
                            tooltipProps: { title: 'View' },
                            buttonProps: {
                              icon: <EyeOutlined />,
                              onClick: () => handleViewObligation(data)
                            }
                          },
                          {
                            tooltipProps: { title: 'Edit' },
                            buttonProps: {
                              icon: <EditOutlined />,
                              onClick: () => handleEditObligation(data),
                              disabled: isRestrictedStatus(contractByIdQuery.data?.status)
                            }
                          },
                          {
                            tooltipProps: { title: 'Delete' },
                            buttonProps: {
                              icon: <DeleteOutlined />,
                              onClick: () => handleDeleteObligation(data),
                              disabled: isRestrictedStatus(contractByIdQuery.data?.status)
                            }
                          }
                        ]
                      }),
                      rowData:
                        obligationsQuery.data?.data.map((item: any) => ({
                          ...item,
                          status: item.status || 'Draft'
                        })) || []
                    }}
                    pagination={{
                      total: obligationsQuery.data?.totalElements || 0,
                      size: 'small',
                      current: obligationsQuery.data?.currentPage || 1,
                      defaultPageSize: pagination.size,
                      onChange: handlePaginationChange
                    }}
                  />
                )}
              </>
            )}
          </div>,
          <Table
            key={ClmRenderType.AuditLogs}
            table={{
              columnDefs: mapTableColumns({
                fields: getAuditLogMetadata(),
                selectionMap: selectOptionsQuery?.data
              }),
              rowData: auditLogDefQuery?.data?.results || []
            }}
            pagination={{
              total: auditLogDefQuery?.data?.totalRecords || 0,
              size: 'small',
              current: 1,
              defaultPageSize: pagination.size,
              onChange: handlePaginationChange
            }}
          />,
          <Table
            key={ClmRenderType.ActivityLog}
            table={{
              columnDefs: mapTableColumns({
                fields: getAuditLogMetadata(),
                selectionMap: selectOptionsQuery?.data
              }),
              rowData: activityLogDefQuery?.data?.results || []
            }}
            pagination={{
              total: activityLogDefQuery?.data?.totalRecords || 0,
              size: 'small',
              current: 1,
              defaultPageSize: pagination.size,
              onChange: handlePaginationChange
            }}
          />
        ];

  const settingsScrollSpySections: string[] = objectSettingsQuery.data?.[0]?.customFields?.scrollSpy ?? [];
  const defaultSections =
    contractByIdQuery?.data?.type === 'SOW'
      ? [
          ClmRenderType.Contract,
          ClmRenderType.TC,
          ClmRenderType.LineItems,
          ClmRenderType.Documents,
          ClmRenderType.Obligation,
          ClmRenderType.AuditLogs,
          ClmRenderType.ActivityLog
        ]
      : [
          ClmRenderType.Contract,
          ClmRenderType.TC,
          ClmRenderType.Documents,
          ClmRenderType.Obligation,
          ClmRenderType.AuditLogs,
          ClmRenderType.ActivityLog
        ];
  const scrollSpySections = isEmpty(settingsScrollSpySections)
    ? defaultSections
    : defaultSections.filter((section) => settingsScrollSpySections.includes(section));

  return (
    <>
      <Spin
        spinning={contractByIdQuery.isLoading || loading}
        indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />}
        style={{ maxHeight: '100%' }}
      />
      {contractByIdQuery.isError && (
        <ErrorResult
          error={JSON.stringify(contractByIdQuery.error)}
          errorMessage="Error while fetching contract details!"
        />
      )}
      <TransactionModal
        open={openedModal === 'statusHistory'}
        onCancel={handleCloseModal}
        approvalTransactions={transactionsQuery?.data}
      />
      {contractByIdQuery?.data && (
        <ApprovalsModal
          open={openedModal === 'approvals'}
          onCancel={handleCloseModal}
          approvalTransactions={transactionsQuery?.data}
        />
      )}
      {openedModal === 'lineItem' && (
        <ContractLineItemModal contract={contractByIdQuery.data} onCancel={handleCloseModal} />
      )}
      {contractByIdQuery?.data && (
        <ContractSummaryChatbot
          open={chatbotModal.open}
          contractId={contractId}
          documentId={chatbotModal.documentId}
          contractName={chatbotModal.contractName}
          fileType={chatbotModal.fileType}
          autoStartAnalysis={chatbotModal.autoStartAnalysis}
          chatbotType={chatbotModal.chatbotType}
          onCancel={() => setChatbotModal({ ...chatbotModal, open: false })}
        />
      )}
      {selectedObligation && (
        <ObligationDetailModal
          open={openedModal === 'obligationDetail'}
          obligation={selectedObligation}
          mode={obligationModalMode}
          onCancel={handleCloseModal}
          onSave={handleSaveObligation}
          onDelete={handleDeleteObligation}
        />
      )}
      <InlineEditModal
        editedData={{
          ...(fileData || modalState?.data || {}),
          risks:
            fileData?.risks && fileData.risks.length > 0
              ? fileData.risks
              : modalState?.data?.risks && modalState.data.risks.length > 0
                ? modalState.data.risks
                : detectedRisks && detectedRisks.length > 0
                  ? detectedRisks
                  : currentDocumentRisks.current.risks && currentDocumentRisks.current.risks.length > 0
                    ? currentDocumentRisks.current.risks
                    : []
        }}
        open={
          (!!fileData && fileData.tab === ClmRenderType.InlineEdit) || modalState?.entity === ClmRenderType.InlineEdit
        }
        onClose={() => {
          currentDocumentRisks.current = { documentId: '', risks: [] }; // Clear risks ref on close
          handleCloseModal();
        }}
        onRefetchData={async (documentId?: string) => {
          if (documentId) {
            await triggerPrepareData(documentId);
          } else if (fileData?.documentId || modalState?.data?.documentId) {
            const currentDocId = fileData?.documentId || modalState?.data?.documentId;
            await triggerPrepareData(currentDocId);
          }
          handleRefetch();
        }}
        agreements={agreementsByContractIdQuery?.data}
      />

      <ContractLayout
        contractType={contractByIdQuery.data?.type}
        contract={contractByIdQuery.data}
        agreements={agreementsByContractIdQuery?.data}
        layoutProps={{
          separateContent: (
            <StatusBar
              statuses={userStatuses.map((item) => ({ content: item.stage }))}
              activeStatus={
                contractByIdQuery?.data?.status && userStatuses.length > 0
                  ? userStatuses.find((item) =>
                      // eslint-disable-next-line no-unused-vars
                      item.statuses.some((s: string) => contractByIdQuery.data.status.toLowerCase())
                    )?.stage ||
                    userStatuses[0]?.stage ||
                    ''
                  : userStatuses[0]?.stage || ''
              }
            />
          )
        }}
        headingProps={{
          title: (
            <Flex align="center" gap={12}>
              {contractByIdQuery.data?.name}
              {contractByIdQuery.data?.status && (
                <Tag color="processing" className="px-2 py-1 text-[14px]">
                  {startCase(contractByIdQuery.data.status)}
                </Tag>
              )}
            </Flex>
          ),
          onBack: handleBack,
          breadcrumb: [
            { title: 'Contracts', href: RouteNames.Clm.contract },
            {
              title: contractByIdQuery?.data?.name,
              href: showHierarchy ? `/dashboard/clm/contract/${contractId}` : undefined
            },
            ...(showHierarchy ? [{ title: 'Hierarchy' }] : [])
          ],
          buttons: [
            <>
              {!isEmpty(approvalsByLoggedInUser) && (
                <Button size="large" onClick={() => setOpenedModal('approvals')}>
                  Approvals
                </Button>
              )}
              {!chatbotModal.open && (
                <Popover
                  content={
                    <Flex
                      wrap="wrap"
                      gap={16}
                      style={{
                        padding: themeToken.paddingLG,
                        maxWidth: 400,
                        background: '#fff',
                        borderRadius: themeToken.borderRadiusLG,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                      }}
                    >
                      {[
                        { key: 'summary', label: 'Summary', icon: <StarOutlined /> },
                        { key: 'clauses', label: 'Clause Classification', icon: <SnippetsOutlined /> },
                        { key: 'qna', label: 'Q&A', icon: <QuestionCircleOutlined /> },
                        { key: 'translate', label: 'Multilingual Agent', icon: <GlobalOutlined /> },
                        { key: 'reminder', label: 'Obligation & Renewal', icon: <ClockCircleOutlined /> },
                        { key: 'risks', label: 'Risk Detection', icon: <ThunderboltOutlined /> }
                      ].map((option) => (
                        <Button
                          key={option.key}
                          type="default"
                          icon={option.icon}
                          style={{
                            width: 167,
                            height: 120,
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                            borderRadius: themeToken.borderRadiusLG,
                            background: themeToken.colorBgContainer,
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
                            transition: 'all 0.3s ease',
                            fontSize: 14,
                            color: themeToken.colorText,
                            border: '1px solid #f0f0f0'
                          }}
                          onClick={() => handleOpenChatbot(option.key as any)}
                          disabled={isEmpty(docRows)}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = themeToken.colorPrimaryBg;
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = themeToken.colorBgContainer;
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.05)';
                          }}
                        >
                          {option.label}
                        </Button>
                      ))}
                    </Flex>
                  }
                  trigger="click"
                  placement="bottomRight"
                  overlayStyle={{ padding: 0 }}
                >
                  <Tooltip title="AI Agents" placement="bottom" overlayStyle={{ fontSize: '14px', fontWeight: 500 }}>
                    <Button
                      type="primary"
                      size="large"
                      icon={<RobotFilled style={{ fontSize: 18, paddingLeft: 2 }} />}
                      style={{
                        borderRadius: '50%',
                        width: 36,
                        height: 36,
                        background: isHovering ? themeToken.colorPrimaryHover : themeToken.colorPrimary,
                        transition: 'background 0.3s ease'
                      }}
                      onMouseEnter={() => setIsHovering(true)}
                      onMouseLeave={() => setIsHovering(false)}
                      disabled={isEmpty(docRows)}
                    >
                      <span />
                    </Button>
                  </Tooltip>
                </Popover>
              )}
            </>
          ],
          dropDownProps: {
            menu: {
              items: [
                {
                  key: '1',
                  label: <Text style={{ fontSize: 14, fontWeight: 400 }}>Refresh</Text>,
                  icon: <ReloadOutlined className="text-sm mr-2" />,
                  onClick: handleRefetch
                },
                {
                  key: '2',
                  label: <Text style={{ fontSize: 14, fontWeight: 400 }}>View History</Text>,
                  icon: <HistoryOutlined className="text-sm mr-2" />,
                  onClick: () => setOpenedModal('statusHistory')
                }
              ]
            }
          },
          iconButtons: getActions
        }}
        error={contractByIdQuery.error}
        modalState={modalState}
        onRefetchData={async (documentId?: string) => {
          // ADD THIS - Trigger prepare-data API when refetching data
          if (documentId) {
            await triggerPrepareData(documentId);
          }
          handleRefetch();
        }}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          {showHierarchy ? (
            <ContractHierarchy contractId={contractId} />
          ) : (
            <>
              <div className="h-full">
                <ScrollSpy
                  initialSection={searchParams?.get('tab')}
                  sections={scrollSpySections}
                  titles={
                    contractByIdQuery?.data?.type === 'SOW'
                      ? [
                          'Details',
                          'Terms & Conditions',
                          'Line Items',
                          'Documents',
                          'Obligations Management',
                          'Audit Logs',
                          'Activity Log'
                        ]
                      : [
                          'Details',
                          'Terms & Conditions',
                          'Documents',
                          'Obligations Management',
                          'Audit Logs',
                          'Activity Log'
                        ]
                  }
                >
                  {layout}
                </ScrollSpy>
              </div>
            </>
          )}
        </Flex>
      </ContractLayout>
      {openedModal === 'generateDocument' && (
        <GenerateDocumentModal
          contract={contractByIdQuery.data}
          templateType="Contract"
          entityId={contractId}
          open={openedModal === 'generateDocument'}
          onCancel={(_event: MouseEvent<HTMLElement>, documentId?: string) => {
            if (documentId) {
              triggerPrepareData(documentId).catch((error) => {
                console.error('Failed to trigger prepare data for documentId:', documentId, error);
                message.error('Failed to prepare document');
              });
            } else setOpenedModal(undefined);
          }}
        />
      )}
      {contractByIdQuery.data && openedModal === 'sendToReview' && (
        <SendToReviewModal
          contract={contractByIdQuery.data}
          open={openedModal === 'sendToReview'}
          onCancel={() => setOpenedModal(undefined)}
          handlePreviewFile={(id, tab) => handlePreviewFile(id, tab, 'preview')}
        />
      )}
      {openedModal === 'uploadDoc' && contractByIdQuery.data && (
        <UploadDocumentModal
          objectData={contractByIdQuery.data}
          open={openedModal === 'uploadDoc'}
          type="Contract"
          refetch={async (documentId?: string) => {
            if (documentId) {
              await triggerPrepareData(documentId);
            } else agreementsByContractIdQuery.refetch();
          }}
          onCancel={() => setOpenedModal(undefined)}
        />
      )}
    </>
  );
};

export default ContractDetail;
