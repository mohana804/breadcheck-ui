/* eslint-disable no-unused-vars */
'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  DoubleRightOutlined,
  DownloadOutlined,
  DownOutlined,
  EyeOutlined,
  PlusOutlined,
  RobotFilled,
  SearchOutlined
} from '@ant-design/icons';
import type { UploadProps } from 'antd';
import {
  AutoComplete,
  Button,
  Card,
  Collapse,
  Dropdown,
  Form,
  Layout,
  MenuProps,
  message,
  Modal,
  Spin,
  Upload
} from 'antd';
import axios from 'axios';
import { debounce, find } from 'lodash';
import { useRouter, useSearchParams } from 'next/navigation';
import styled from 'styled-components';
import { v4 as uuidv4 } from 'uuid';

import ChatModal from '@/components/clm/contract/ChatModal';
import ContractTableView from '@/components/clm/contract/ContractTable';
import ContractLayout from '@/components/clm/contract/Layout';
import PdfDrawer from '@/components/clm/contract/PdfDrawer';
import {
  IQPilotMessage,
  ModalState,
  NlpSearchContract,
  ParsedPdfObjectType,
  SummarySections,
  VaultDocument
} from '@/components/clm/contract/types';
import RowActions from '@/components/common/table/RowAction';
import CustomTable from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import useCatalog from '@/hooks/useCatalog';
import useFilterClm from '@/hooks/useFilterClm';
import usePermissions from '@/hooks/usePermissions';
import {
  useChatMutation,
  useDeleteClmObjectByIdMutation,
  useDeleteFileMutation,
  useGetAllFilesQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  usePostClauseGenerationObjectMutation,
  usePostNlpSearchMutation,
  useSetContextMutation,
  useUpsertContractMutation
} from '@/redux/actions';
import { docGen_uri, usePostClmObjectMutation } from '@/redux/actions/clmAPI';
import qPilotAPI, { useUploadChatFileMutation } from '@/redux/actions/qPilotAPI';
import { clm_types } from '@/types/api';
import { IContract, MinimalContract } from '@/types/clm';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { mapToUnixDate } from '@/utils/dateUtils';
import { getLocalStorage, setLocalStorage } from '@/utils/localStorage';

import EditMetadataDrawer from '../../../../components/clm/contract/EditMetadataDrawer';

// Styled Components
const Heading = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
`;
const HeadingRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
`;
const SearchSection = styled.div`
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  position: relative;
  z-index: 1;
`;
const SearchRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;
const StyledAutoComplete = styled(AutoComplete)`
  width: 350px;
  position: relative;
  z-index: 10;
  .ant-select-selector {
    border: 2px solid #7161f3 !important;
    border-radius: 6px !important;
    background-color: #f0f5ff !important;
    padding-left: 40px !important;
  }
  .ant-select-selector::before {
    content: '';
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1em' height='1em' fill='%237161f3' viewBox='0 0 1024 1024'%3E%3Cpath d='M909.6 854.5L649.9 594.8C690.2 542.7 712 479 712 412c0-80.2-31.3-155.4-87.9-212.1-56.6-56.7-132-87.9-212.1-87.9s-155.5 31.3-212.1 87.9C143.2 256.5 112 331.8 112 412c0 80.1 31.3 155.5 87.9 212.1C256.5 680.8 331.8 712 412 712c67 0 130.6-21.8 182.7-62l259.7 259.6a8.2 8.2 0 0 0 11.6 0l43.6-43.5a8.2 8.2 0 0 0 0-11.6zM570.4 570.4C528 612.7 471.8 636 412 636s-116-23.3-158.4-65.6C211.3 528 188 471.8 188 412s23.3-116.1 65.6-158.4C296 211.3 352.2 188 412 188s116.1 23.2 158.4 65.6S636 352.2 636 412s-23.3 116.1-65.6 158.4z'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-size: contain;
    z-index: 2;
  }
  .ant-select-selection-search-input {
    height: 100% !important;
  }
  .ant-select-dropdown {
    z-index: 1050 !important;
  }
`;
const AISearchButton = styled(Button)`
  background-color: #7161f3 !important;
  border-color: #7161f3 !important;
  color: white !important;
  
  &:hover {
    color: white !important;
  }
  
  &:focus {
    color: white !important;
  }
  
  &:active {
    color: white !important;
  }
`;
const CollapsePanel = styled.div`
  max-height: 400px;
  overflow-y: auto;
  overflow-x: auto;
  padding: 10px;
  background: #fafafa;
  border-radius: 6px;
  width: 100%;
  
  .ag-theme-custom {
    width: 100% !important;
    min-width: 100% !important;
  }
  
  .ag-root-wrapper,
  .ag-root-wrapper-body {
    width: 100% !important;
    min-width: 100% !important;
  }
  
  .ag-center-cols-clipper,
  .ag-center-cols-container {
    width: 100% !important;
    min-width: 100% !important;
  }
  
  .ag-body-clipper {
    width: 100% !important;
  }
  
  .ag-body-horizontal-scroll-viewport,
  .ag-body-viewport {
    width: 100% !important;
  }
  
  .ag-header-viewport,
  .ag-header-container {
    width: 100% !important;
  }
`;
const StyledCard = styled(Card)`
  margin-bottom: 10px;
  border: 1px solid #e8e8e8;
`;

const OptionWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  .anticon {
    color: #7161f3;
  }
`;

const StyledCollapse = styled(Collapse)`
  width: 100%;
  margin-top: 10px;
`;

const DocHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
`;

const DocContentWrapper = styled.div`
  padding: 12px;
  background: #f5f5f5;
  border-radius: 6px;
`;

const LoadingWrapper = styled.div`
  text-align: center;
  padding: 20px;
`;

const LoadingText = styled.div`
  margin-top: 8px;
  color: #666;
`;

const EmptyContent = styled.div`
  text-align: center;
  padding: 20px;
  color: #999;
`;

// Function to capitalize keys for display
const capitalizeKey = (key: string): string => {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .replace(/Id$/i, 'ID');
};

// Function to format parsedPdf for display
// eslint-disable-next-line
const formatPdfOutput = (parsedPdf: ParsedPdfObjectType | undefined): JSX.Element => {
  if (!parsedPdf || typeof parsedPdf !== 'object') {
    return <span>No data available</span>;
  }

  const { metadata, clauses } = parsedPdf;

  return (
    <div style={{ padding: '5px' }}>
      {/* Metadata Section */}
      {metadata && (
        <div style={{ marginBottom: '10px' }}>
          <strong style={{ fontSize: '14px' }}>Metadata:</strong>
          {Object.entries(metadata).map(([key, value]: [string, any]) => {
            const displayLabel = value?.label || capitalizeKey(key);
            const displayValue =
              value?.value ?? (typeof value === 'string' || typeof value === 'boolean' ? value : null);
            return (
              <p key={key} style={{ margin: '5px 0' }}>
                <strong>{displayLabel}:</strong> {displayValue ?? 'N/A'}
              </p>
            );
          })}
        </div>
      )}

      {/* Clauses Section */}
      {clauses && Array.isArray(clauses) && clauses.length > 0 && (
        <div>
          <strong style={{ fontSize: '14px' }}>Clauses:</strong>
          {clauses.map((clause: { clauseName: string; clauseText: string }, index: number) => (
            <p key={index} style={{ margin: '5px 0' }}>
              <strong>{clause.clauseName || `Clause ${index + 1}`}:</strong>{' '}
              {clause.clauseText || 'No clause text provided'}
            </p>
          ))}
        </div>
      )}

      {!metadata && (!clauses || clauses.length === 0) && <span>No metadata or clauses available</span>}
    </div>
  );
};

const ContractPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const { setContractId } = useCatalog();
  const { entityPermission } = usePermissions(EntityNames.Clm.contract);

  const [rowData, setRowData] = useState<IContract[]>([]);
  const [aiSearchResults, setAiSearchResults] = useState<NlpSearchContract[]>([]);
  const [activeKey, setActiveKey] = useState<string>('Table');
  const [modalState, setModalState] = useState<ModalState | undefined>();
  const [selectedRows, setSelectedRows] = useState<IContract[]>([]);
  const [isReloading, setIsReloading] = useState<boolean>(false);
  const [currentFilterOptions, setCurrentFilterOptions] = useState<any>({ isActive: true });
  const [isChatbotOpen, setIsChatbotOpen] = useState<boolean>(false);
  const [isPdfAiOpen, setIsPdfAiOpen] = useState<boolean>(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState<boolean>(false);
  const [editMessage, setEditMessage] = useState<IQPilotMessage | null>(null);
  const [chatMessages, setChatMessages] = useState<IQPilotMessage[]>([]);
  const [userInput, setUserInput] = useState<string>('');
  const [sessionId, setSessionId] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [contractType, setContractType] = useState<string>('NDA');
  const ndaChatInputRef = useRef<any>(null);
  const [openedModal, setOpenedModal] = useState<'clone' | undefined>();
  const [isContractCreated, setIsContractCreated] = useState<boolean>(false);
  const [createdContractId, setCreatedContractId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [aiSearchInput, setAiSearchInput] = useState<string>('');
  const [recentSearchKeywords, setRecentSearchKeywords] = useState<string[]>([]);
  const [lastSearchQuery, setLastSearchQuery] = useState<string>('');
  const [filteredAiResults, setFilteredAiResults] = useState<NlpSearchContract[]>([]);
  const [docContents, setDocContents] = useState<{ [id: string]: string }>({});
  const [loadingDocs, setLoadingDocs] = useState<{ [id: string]: boolean }>({});
  // eslint-disable-next-line
  const [selectedDocument, setSelectedDocument] = useState<VaultDocument | null>(null);
  // eslint-disable-next-line
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [docxUrl, setDocxUrl] = useState<string | null>(null);
  const [editForm] = Form.useForm();
  const chatBoxRef = useRef<HTMLDivElement>(null);
  const { Sider, Content } = Layout;
  // State for Sidebar Collapse
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  const [uploadChatFile] = useUploadChatFileMutation();
  const [chat] = useChatMutation();
  const [deleteFile] = useDeleteFileMutation();
  const [setContext] = useSetContextMutation();
  const [upsertContract, { isLoading: upsertingContract }] = useUpsertContractMutation(); // Add this line
  const [editStates, setEditStates] = useState<{ [key: string]: boolean }>({});
  const setEditState = (key: string, value: boolean) => {
    setEditStates((prev) => ({ ...prev, [key]: value }));
  };
  const [isEditing, setIsEditing] = useState(false);
  const {
    data: vaultDocumentsRaw,
    isLoading: isVaultLoading,
    refetch: refetchFiles
  } = useGetAllFilesQuery({
    agentType: { key: 'contractPdf' },
    userId: user?.id || ''
  });

  const vaultDocuments: VaultDocument[] = useMemo(() => {
    return (vaultDocumentsRaw || [])
      .filter((item: any) => item.file)
      .map((item: any) => ({
        ...item,
        name: item.file!.name || item.id,
        uploadDate: item.updatedAt
          ? typeof item.updatedAt === 'string'
            ? item.updatedAt
            : item.updatedAt instanceof Date
              ? item.updatedAt.toISOString()
              : String(item.updatedAt)
          : new Date().toISOString(),
        file: item.file!,
        pinned: item.pinned || false,
        status: item.status || 'completed',
        type: 'contractPdf'
      }));
  }, [vaultDocumentsRaw]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [deleteReq] = useDeleteClmObjectByIdMutation();
  const [postClauseGeneration] = usePostClauseGenerationObjectMutation();
  const [postNlpSearch] = usePostNlpSearchMutation();
  const [upsertAmendment] = usePostClmObjectMutation();
  // const [upsertContract, { isLoading: upsertingContract }] = usePostClmObjectMutation();
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);

  const searchParams = useSearchParams();
  const endDateDays = searchParams?.get('endDateDays');
  const status = searchParams?.get('status');
  const isWorkshop = typeof window !== 'undefined' && window.location.pathname.includes(RouteNames.Workshop);

  const defaultOptions: any = {
    createdBy: getLocalStorage('userContracts') === 'true' ? user?.id : undefined
  };
  if (endDateDays) {
    const today2 = new Date();
    const thirtyDaysInMs = Number(endDateDays) * 24 * 60 * 60 * 1000;
    const futureDate = new Date(today2.getTime() + thirtyDaysInMs);
    defaultOptions.contractEndDate = mapToUnixDate(futureDate);
  }
  if (status) defaultOptions.status = status;

  const {
    filter,
    refetch,
    filterConfig,
    data: filteredData,
    error: filterError,
    isLoading: filtering
  } = useFilterClm({ type: clm_types.contracts, defaultOptions });
  const { filter: filterByContractNumber, data: contractData } = useFilterClm({ type: clm_types.contracts });

  const memoizedRowData = useMemo(() => rowData, [rowData]);

  const minimalRowData = useMemo<MinimalContract[]>(() => {
    return memoizedRowData.map((item) => ({
      id: item.id,
      contractNumber: item.contractNumber ?? 'N/A',
      name: item.name,
      type: item.type,
      status: item.status ?? undefined,
      subType: item.subType ?? undefined,
      accountId: item.accountId ?? undefined,
      accountName: item.accountName ?? undefined,
      externalContractNumber: item.externalContractNumber ?? undefined
    }));
  }, [memoizedRowData]);

  const TypeOptions = selectOptionsQuery?.data?.[SelectionNames.Clm.Contract.type] || [];
  const isTypeOptionsLoading = selectOptionsQuery.isLoading || selectOptionsQuery.isFetching;

  const dropdownMenu: MenuProps = {
    items: TypeOptions.map((option: any) => ({
      key: option.selectValue,
      label: option.displayName,
      onClick: () => {
        setContractType(option.selectValue);
        setModalState({
          mode: Mode.Create,
          initialValues: {
            type: option.selectValue,
            typeDisplayName: option.displayName
          },
          entity: ClmRenderType.Contract
        });
      }
    }))
  };

  const activeFilterCount = useMemo(() => {
    return Object.keys(currentFilterOptions).filter(
      (key) =>
        key !== 'isActive' &&
        key !== 'createdBy' &&
        currentFilterOptions[key] !== undefined &&
        currentFilterOptions[key] !== null &&
        currentFilterOptions[key] !== '' &&
        (!Array.isArray(currentFilterOptions[key]) || currentFilterOptions[key].length > 0)
    ).length;
  }, [currentFilterOptions]);

  useEffect(() => {
    filter({ options: { ...currentFilterOptions, ...defaultOptions }, page: 0, size: 20 });
    setRowData([]);
    setAiSearchResults([]);
    // Load recent search keywords from localStorage
    const storedKeywords = getLocalStorage('recentNlpSearchKeywords');
    if (storedKeywords) {
      try {
        const keywords = JSON.parse(storedKeywords);
        setRecentSearchKeywords(keywords);
      } catch (error) {
        console.error('Error parsing stored keywords:', error);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (filteredData) {
      setRowData(filteredData.data || []);
      setAiSearchResults([]);
      const backendPage = filteredData.currentPage || 0;
      const displayPage = backendPage;
      setCurrentPage(displayPage);
    }
  }, [filteredData]);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [chatMessages]);
  useEffect(() => {
    if (isChatbotOpen && ndaChatInputRef.current) {
      setTimeout(() => {
        ndaChatInputRef.current?.focus();
      }, 100);
    }
  }, [isChatbotOpen]);

  useEffect(() => {
    const inProgressDocs = vaultDocuments.filter((f) => f.status === 'inprogress');

    if (!intervalId && inProgressDocs.length > 0) {
      console.log(`🔄 Starting continuous polling for ${inProgressDocs.length} in-progress documents`);
      const newIntervalId = setInterval(async () => {
        try {
          // Poll each document that was in-progress when polling started
          let hasCompletedDocs = false;
          const currentInProgressDocs = inProgressDocs.filter((doc) => doc.status === 'inprogress');

          for (const doc of currentInProgressDocs) {
            try {
              const statusRes = await dispatch(
                qPilotAPI.endpoints.getPdfStatus.initiate(
                  { agentType: { key: 'contractPdf' }, userId: user?.id || '', fileName: doc.file.name },
                  { forceRefetch: true }
                )
              ).unwrap();

              if (statusRes.status.toLowerCase() === 'completed') {
                console.log(`Document ${doc.file.name} processing completed!`);
                hasCompletedDocs = true;

                // Automatically open PdfDrawer and components when any document completes processing
                try {
                  // First, open the PdfDrawer if it's not already open
                  if (!isPdfAiOpen) {
                    setIsPdfAiOpen(true);
                  }

                  // Select the completed document automatically
                  const completedDocument = vaultDocuments.find((vDoc) => vDoc.file.name === doc.file.name) || doc;
                  setSelectedDocument(completedDocument);

                  let parsedPdf;
                  try {
                    parsedPdf = JSON.parse(statusRes.output);
                  } catch (error) {
                    parsedPdf = undefined;
                  }

                  // Open PDF preview and metadata editor
                  setEditMessage({ isUser: false, type: 'object', parsedPdf, message_id: uuidv4() });
                  setIsEditDrawerOpen(true);
                  setIsPreviewMode(true);

                  // Determine file type and fetch appropriate preview URL
                  const fileName = completedDocument.name?.toLowerCase() || '';
                  const fileType = completedDocument.file?.type?.toLowerCase() || '';
                  const isPdf = fileName.endsWith('.pdf') || fileType.includes('pdf');
                  const isDocx = fileName.endsWith('.docx') || fileType.includes('wordprocessingml') || fileType.includes('docx');

                  if (isPdf && !pdfUrl) {
                    try {
                      const token = getLocalStorage('accessToken');
                      const response = await axios.get(
                        `${process.env.NEXT_PUBLIC_QPILOT_CONTRACT_PDF_URI}/contract/${completedDocument.name}?user_id=${user.id}`,
                        {
                          headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json'
                          },
                          responseType: 'blob'
                        }
                      );
                      const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
                      setPdfUrl(URL.createObjectURL(pdfBlob));
                    } catch (error) {
                      console.error('Failed to fetch PDF preview:', error);
                    }
                  } else if (isDocx && !docxUrl) {
                    try {
                      const token = getLocalStorage('accessToken');
                      const response = await axios.get(
                        `${process.env.NEXT_PUBLIC_QPILOT_CONTRACT_PDF_URI}/contract/${completedDocument.name}?user_id=${user.id}`,
                        {
                          headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json'
                          },
                          responseType: 'blob'
                        }
                      );
                      const docxBlob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
                      setDocxUrl(URL.createObjectURL(docxBlob));
                    } catch (error) {
                      console.error('Failed to fetch DOCX preview:', error);
                    }
                  }

                  // Add notification message
                  setChatMessages((prev) => [
                    ...prev,
                    {
                      isUser: false,
                      type: 'text',
                      message: ` Document "${doc.file.name}" processing completed! Document drawer, PDF preview and metadata editor opened automatically`,
                      message_id: uuidv4()
                    }
                  ]);

                  // Set form fields if parsedPdf is available
                  if (parsedPdf) {
                    const { metadata, clauses } = parsedPdf;
                    const initialValues: Record<string, any> = {};
                    if (metadata) {
                      Object.entries(metadata).forEach(([key, value]) => {
                        initialValues[`metadata_${key}`] =
                          (value as any)?.value ??
                          (typeof value === 'string' || typeof value === 'boolean' ? value : '');
                      });
                    }
                    if (clauses && Array.isArray(clauses)) {
                      clauses.forEach((clause: any, index: number) => {
                        initialValues[`clause_${index}_name`] = clause.clauseName || `Clause ${index + 1}`;
                        initialValues[`clause_${index}_text`] = clause.clauseText || '';
                      });
                    }
                    editForm.setFieldsValue(initialValues);
                  }
                } catch (error) {
                  console.error('Error auto-opening components for completed document:', error);
                }
              }
            } catch (error) {
              console.error(`❌ Error polling status for ${doc.file.name}:`, error);
              // Continue polling even if individual requests fail
            }
          }

          // Always refresh the file list to update UI
          if (hasCompletedDocs) {
            await refetchFiles();
          }
        } catch (error) {
          console.error('❌ Error in polling cycle:', error);
        }
      }, 2000); // Poll every 2 seconds
      setIntervalId(newIntervalId);
    } else if (intervalId && inProgressDocs.length === 0) {
      console.log(' All documents completed, stopping global polling');
      clearInterval(intervalId);
      setIntervalId(null);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [intervalId, vaultDocuments, refetchFiles, dispatch, user?.id]);

  const formatFilterValues = (options: any) => {
    const formattedOptions: any = {};

    // List all possible date fields that may appear in filters
    const dateFields = [
      'contractEndDate',
      'contractStartDate',
      'startDate',
      'endDate',
      'effectiveDate',
      'companySignedDate',
      'customerSignedDate',
      'amendmentEffectiveDate',
      'activatedDate',
      'lastModifiedDate',
      'createdDate',
      'expirationDate'
    ];

    Object.keys(options).forEach((key) => {
      const value = options[key];

      // Skip undefined, null, empty string, empty arrays, and empty objects
      if (
        value === undefined ||
        value === null ||
        value === '' ||
        (Array.isArray(value) && value.length === 0) ||
        (typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 0)
      ) {
        return;
      }

      // Handle all date fields robustly
      if (dateFields.includes(key) && value) {
        if (typeof value === 'object' && typeof value.getTime === 'function') {
          formattedOptions[key] = value.getTime();
        } else if (typeof value === 'string' || typeof value === 'number') {
          const dateObj = new Date(value);
          if (!isNaN(dateObj.getTime())) {
            formattedOptions[key] = dateObj.getTime();
          }
        }
      }
      // Handle select fields
      else if (['status', 'type', 'subType', 'contractCategory'].includes(key)) {
        if (value !== 'Please Select' && value !== 'All') {
          formattedOptions[key] = value;
        }
      }
      // Handle account/relationship fields
      else if (key === 'accountId' && value) {
        formattedOptions[key] = value;
      }
      // Handle text fields
      else if (typeof value === 'string' && value.trim() !== '') {
        formattedOptions[key] = value.trim();
      }
      // Handle other types
      else {
        formattedOptions[key] = value;
      }
    });

    return formattedOptions;
  };

  // Add this function to handle filter application
  const handleApplyFilters = (filterValues: any) => {
    // Format the filter values properly
    const formattedOptions = formatFilterValues(filterValues);

    // Merge with default options
    const newOptions = { ...formattedOptions, ...defaultOptions };

    // Update current filter options state
    setCurrentFilterOptions(newOptions);

    // Clear AI search results when applying filters
    setAiSearchResults([]);

    // Apply the filter
    filter({
      ...filterConfig,
      options: newOptions,
      page: 0,
      size: 20
    });

    // Reset pagination
    setCurrentPage(1);

    message.success('Filters applied successfully');
  };

  const handleSearchText = (val: string) => {
    const newOptions = { ...currentFilterOptions, ...defaultOptions };

    if (val && val.trim() !== '') {
      newOptions.name = val;
    } else {
      delete newOptions.name;
    }

    setCurrentFilterOptions(newOptions);
    setAiSearchResults([]);

    filter({
      ...filterConfig,
      options: newOptions,
      page: 0
    });
  };

  const handleAiSearch = async (value: string) => {
    if (!value.trim()) {
      message.info('Please enter a search query');
      return;
    }

    const keyword = value.trim();
    setLastSearchQuery(keyword);

    // Store the search keyword - keep last 5 unique searches
    const updatedKeywords = [keyword, ...recentSearchKeywords.filter((k) => k !== keyword)].slice(0, 5);
    setRecentSearchKeywords(updatedKeywords);
    setLocalStorage('recentNlpSearchKeywords', JSON.stringify(updatedKeywords));

    setIsSubmitting(true);
    try {
      const searchResults: NlpSearchContract[] = await postNlpSearch({
        user_input: value
      }).unwrap();

      if (searchResults.length > 0) {
        setAiSearchResults(searchResults);
        setFilteredAiResults(searchResults); // Initialize filtered results with all results
        message.success(`Found ${searchResults.length} contract(s) matching your query`);
      } else {
        setAiSearchResults([]);
        setFilteredAiResults([]);
        message.info('No contracts found');
      }
    } catch (error) {
      console.error('AI search error:', error);
      message.error('Failed to process AI search');
      setAiSearchResults([]);
      setFilteredAiResults([]);
    } finally {
      setIsSubmitting(false);
      setAiSearchInput('');
    }
  };



  const handleExecuteBulkAction = async (action: string) => {
    if (action === 'delete') {
      const promises = selectedRows.map((item) =>
        deleteReq({ id: item?.id, pathName: ApiPathNames.Clm.contract, getAllPathName: ApiPathNames.Clm.contract })
      );
      await Promise.all(promises);
      setSelectedRows([]);
    }
  };

  const handlePaginationChange = (page: number, size: number) => {
    filter({ ...filterConfig, page: page - 1, size });
    setSelectedRows([]);
  };

  const handleOpenModal = useCallback(
    (mode: Mode, id?: string) => {
      if (id) setContractId(id);
      const selectedData = id ? rowData.find((item: any) => item.id === id) : undefined;

      if (mode === Mode.Clone) {
        setOpenedModal('clone');
        setModalState({
          mode: Mode.Clone,
          data: selectedData,
          entity: ClmRenderType.Contract
        });
      } else {
        setModalState({
          mode,
          data: selectedData,
          initialValues: {
            type: selectedData?.type,
            typeDisplayName: selectedData?.type
          },
          activeStep: mode === Mode.Edit ? 'Contract Details' : undefined,
          entity: ClmRenderType.Contract
        });
        if (selectedData?.type) {
          setContractType(selectedData.type);
        }
        setOpenedModal(undefined);
      }
    },
    [rowData, setContractId]
  );

  const handleCloseModal = () => {
    setModalState(undefined);
    setOpenedModal(undefined);
  };

  const handleReload = async () => {
    setIsReloading(true);
    message.info('Reloading data...');

    try {
      await refetch();
      setAiSearchResults([]);
      setTimeout(() => {
        message.success('Data reloaded successfully');
      }, 500);
    } catch (error) {
      message.error('Failed to reload data');
    } finally {
      setTimeout(() => {
        setIsReloading(false);
      }, 500);
    }
  };

  const handleClearFilters = () => {
    setCurrentFilterOptions(defaultOptions);
    filter({ ...filterConfig, options: defaultOptions, page: 0 });
    setRowData([]);
    setAiSearchResults([]);
    message.success('Filters cleared');
  };

  const handleOpenChatbot = async () => {
    const newSessionId = `session-${Date.now()}`;
    setSessionId(newSessionId);
    setIsChatbotOpen(true);
    setChatMessages([]);
    setIsContractCreated(false);
    setCreatedContractId(null);
    setIsSubmitting(false);

    // Show initial greeting messages with better UX
    setChatMessages([
      {
        isUser: false,
        type: 'text',
        message: '👋 Welcome to NDA.Ai - Your Smart NDA Creation Assistant!',
        message_id: uuidv4()
      },
      {
        isUser: false,
        type: 'text',
        message: " Let's get started! Please provide Account Name to begin.",
        message_id: uuidv4()
      }
    ]);

    try {
      // Still make the API call to initialize the session, but don't use the response for display
      await postClauseGeneration({
        pathName: 'contract-agent/generate-contract',
        requestBody: {
          message: 'Initiate NDA creation',
          session_id: newSessionId
        }
      }).unwrap();
    } catch (error) {
      console.warn('Failed to initialize NDA session, but continuing with fixed messages');
      // Don't show error to user since we're using fixed messages anyway
    }
  };

  const handleOpenPdfAi = () => {
    setIsPdfAiOpen(true);
    setChatMessages([]);
    setUserInput('');
    setSelectedDocument(null);
    setSessionId('');
    setIsEditDrawerOpen(false);
    setEditMessage(null);
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || isSubmitting || isContractCreated) return;

    setIsSubmitting(true);
    addUserMessage(userInput);

    try {
      const response = await generateContractResponse(userInput);

      if (shouldCreateContract(response)) {
        await handleContractCreation(response);
      } else {
        // Provide more helpful responses based on the API response
        const responseText =
          response?.response ||
          'Thank you for that information! Please continue providing the details I need to create your NDA.';
        addBotMessage(responseText);

        // Add helpful follow-up if the response seems generic
        if (!response?.response || response.response.length < 50) {
          setTimeout(() => {
            addBotMessage(
              "💡 **Need help?** Feel free to provide details about:\n\n• Company names and contact information\n• What confidential information needs protection\n• Duration of the agreement\n• Any specific requirements or terms\n\nI'll use this information to create a comprehensive NDA for you!"
            );
          }, 1000);
        }
      }
    } catch (error) {
      handleError(error);
    } finally {
      cleanupAfterSubmit();
    }
  };

  const addUserMessage = (message: string) => {
    setChatMessages((prev) => [
      ...prev,
      {
        isUser: true,
        type: 'text',
        message,
        message_id: uuidv4()
      } as IQPilotMessage
    ]);
  };

  const addBotMessage = (message: string, contractId?: string) => {
    setChatMessages((prev) => [
      ...prev,
      {
        isUser: false,
        type: 'text',
        message,
        message_id: uuidv4(),
        contractId
      } as IQPilotMessage
    ]);
  };

  const generateContractResponse = async (message: string) => {
    return await postClauseGeneration({
      pathName: 'contract-agent/generate-contract',
      requestBody: { message, session_id: sessionId }
    }).unwrap();
  };

  const shouldCreateContract = (response: any) => {
    return response.completed && response.contract_details?.contractNumber && !isContractCreated;
  };

  const handleContractCreation = async (response: any) => {
    const contractNumber = response.contract_details.contractNumber;
    let contractId = contractNumber;

    try {
      await filterByContractNumber({
        options: { contractNumber },
        page: 0,
        size: 1
      });

      if (contractData?.data?.[0]?.id) {
        contractId = contractData.data[0].id;
      } else {
        console.warn('No contract found for contractNumber:', contractNumber);
        message.warning('Could not fetch contract UUID. Using contract number as fallback.');
      }
    } catch (error) {
      console.error('Failed to fetch contract UUID:', error);
      message.error('Failed to fetch contract details. Using contract number as fallback.');
    }

    setIsContractCreated(true);
    setCreatedContractId(contractId);
    addBotMessage(response.response || 'Contract created successfully.', contractId);
  };

  const handleError = (error: any) => {
    console.error('API Error:', error);
    message.error('Failed to process message');
    addBotMessage(
      "⚠️ I'm having trouble processing your request right now. Don't worry - you can continue providing the NDA details and I'll help you create the agreement!"
    );

    // Add helpful follow-up after error
    setTimeout(() => {
      addBotMessage(
        "📋 **Let's continue with your NDA creation:**\n\nPlease share any of these details:\n• Company/organization names\n• Types of confidential information\n• Agreement duration (e.g., 2 years, indefinite)\n• Contact information\n• Special requirements\n\nI'll make sure to create a comprehensive NDA based on your input! 💪"
      );
    }, 1500);
  };

  const cleanupAfterSubmit = () => {
    setIsSubmitting(false);
    setUserInput('');
  };

  const handleGetPdfOutput = async (file: File, fileId: string) => {
    setIsSubmitting(true);
    try {
      const pdfStatusRes: any = await dispatch(
        qPilotAPI.endpoints.getPdfStatus.initiate(
          { agentType: { key: 'contractPdf' }, userId: user?.id || '', fileName: file.name },
          { forceRefetch: true }
        )
      ).unwrap();

      let parsedPdf: ParsedPdfObjectType | undefined;
      try {
        parsedPdf = JSON.parse(pdfStatusRes.output);
      } catch (error) {
        console.error('JSON Parse Error:', error);
        parsedPdf = undefined;
      }

      if (pdfStatusRes.status.toLowerCase() === 'completed') {
        setChatMessages((prev) => [
          ...prev,
          {
            isUser: false,
            type: 'object',
            parsedPdf,
            message_id: uuidv4()
          }
        ]);
      } else {
        setChatMessages((prev) => [
          ...prev,
          {
            isUser: false,
            type: 'text',
            message: pdfStatusRes.error?.message || `Failed to process PDF: Status "${pdfStatusRes.status}"`,
            message_id: uuidv4()
          }
        ]);
      }
    } catch (error) {
      console.error('Error getting PDF output:', error);
      message.error('Failed to process PDF');
      setChatMessages((prev) => [
        ...prev,
        {
          isUser: false,
          type: 'text',
          message: 'Error processing PDF.',
          message_id: uuidv4()
        }
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateChatContext = async (fileName: string) => {
    setIsSubmitting(true);
    try {
      const payload = {
        user_id: user?.id || '',
        file_name: fileName
      };
      await setContext({ agentType: { key: 'contractPdf' }, payload }).unwrap();
      setChatMessages((prev) => [
        ...prev,
        {
          isUser: false,
          type: 'text',
          message: `Chat context has been updated for document "${fileName}"`,
          message_id: uuidv4()
        }
      ]);
    } catch (error) {
      console.error('Set context error:', error);
      message.error('Failed to update chat context');
      setChatMessages((prev) => [
        ...prev,
        {
          isUser: false,
          type: 'text',
          message: 'Failed to update chat context',
          message_id: uuidv4()
        }
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDocumentClick = async (document: VaultDocument) => {
    setSelectedDocument(document);
    setChatMessages([]);
    const newConversationId = uuidv4();
    setSessionId(newConversationId);
    setIsSubmitting(true);
    try {
      setChatMessages([
        {
          isUser: true,
          type: 'file',
          file: document.file,
          message: `Selected document: ${document.name}`,
          message_id: uuidv4()
        }
      ]);
      // Check PDF status
      const pdfStatusRes = await dispatch(
        qPilotAPI.endpoints.getPdfStatus.initiate(
          { agentType: { key: 'contractPdf' }, userId: user?.id || '', fileName: document.file.name },
          { forceRefetch: true }
        )
      ).unwrap();
      const isCompleted = pdfStatusRes.status.toLowerCase() === 'completed';

      // Only update chat context if document processing is completed
      if (isCompleted) {
        try {
          const payload = { user_id: user?.id || '', file_name: document.file.name };
          await setContext({ agentType: { key: 'contractPdf' }, payload }).unwrap();
          setChatMessages((prev) => [
            ...prev,
            {
              isUser: false,
              type: 'text',
              message: ` Document ready! Chat context updated for "${document.file.name}" - You can now interact with this document.`,
              message_id: uuidv4()
            }
          ]);
        } catch (error) {
          message.error('Failed to update chat context');
        }
      } else {
        setChatMessages((prev) => [
          ...prev,
          {
            isUser: false,
            type: 'text',
            message: `⏳ Document "${document.file.name}" is still processing. Continuous polling active - will notify when ready for interaction.`,
            message_id: uuidv4()
          }
        ]);
      }
      // Fetch document preview (PDF or DOCX)
      try {
        const token = getLocalStorage('accessToken');
        const fileName = document.name?.toLowerCase() || '';
        const fileType = document.file?.type?.toLowerCase() || '';
        const isPdf = fileName.endsWith('.pdf') || fileType.includes('pdf');
        const isDocx = fileName.endsWith('.docx') || fileType.includes('wordprocessingml') || fileType.includes('docx');

        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_QPILOT_CONTRACT_PDF_URI}/contract/${document.name}?user_id=${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            responseType: 'blob'
          }
        );

        if (isPdf) {
          const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
          setPdfUrl(URL.createObjectURL(pdfBlob));
        } else if (isDocx) {
          const docxBlob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
          setDocxUrl(URL.createObjectURL(docxBlob));
        }
      } catch (error) {
        message.error('Failed to load PDF preview');
      }
      // Get parsed PDF data
      let parsedPdf;
      try {
        parsedPdf = JSON.parse(pdfStatusRes.output);
      } catch (error) {
        parsedPdf = undefined;
      }
      if (!isCompleted) {
        setChatMessages((prev) => [
          ...prev,
          {
            isUser: false,
            type: 'text',
            message: `🔄 Processing document "${document.name}"... API polling every 2 seconds. EditMetadataDrawer will auto-open when complete.`,
            message_id: uuidv4()
          }
        ]);

        // Enhanced polling for completion with retry logic
        let pollAttempts = 0;
        const maxPollAttempts = 300; // 10 minutes max (300 * 2 seconds)

        const pollInterval = setInterval(async () => {
          pollAttempts++;

          try {
            const statusRes = await dispatch(
              qPilotAPI.endpoints.getPdfStatus.initiate(
                { agentType: { key: 'contractPdf' }, userId: user?.id || '', fileName: document.file.name },
                { forceRefetch: true }
              )
            ).unwrap();

            if (statusRes.status.toLowerCase() === 'completed') {
              clearInterval(pollInterval);

              let parsedPdf;
              try {
                parsedPdf = JSON.parse(statusRes.output);
              } catch (error) {
                parsedPdf = undefined;
              }

              // Ensure PdfDrawer is open and automatically open PDF preview and metadata editor when processing is complete
              if (!isPdfAiOpen) {
                setIsPdfAiOpen(true);
              }

              setEditMessage({ isUser: false, type: 'object', parsedPdf, message_id: uuidv4() });
              setIsEditDrawerOpen(true);
              setIsPreviewMode(true);

              // Update context when processing completes
              try {
                const payload = { user_id: user?.id || '', file_name: document.file.name };
                await setContext({ agentType: { key: 'contractPdf' }, payload }).unwrap();
                setChatMessages((prev) => [
                  ...prev,
                  {
                    isUser: false,
                    type: 'text',
                    message: ` Document processing completed! Document drawer, PDF preview and metadata editor opened automatically for "${document.file.name}"`,
                    message_id: uuidv4()
                  }
                ]);
              } catch (error) {
                message.error('Failed to update chat context');
              }

              // Set form fields automatically
              if (parsedPdf) {
                const { metadata, clauses } = parsedPdf;
                const initialValues: Record<string, any> = {};
                if (metadata) {
                  Object.entries(metadata).forEach(([key, value]) => {
                    initialValues[`metadata_${key}`] =
                      (value as any)?.value ?? (typeof value === 'string' || typeof value === 'boolean' ? value : '');
                  });
                }
                if (clauses && Array.isArray(clauses)) {
                  clauses.forEach((clause: any, index: number) => {
                    initialValues[`clause_${index}_name`] = clause.clauseName || `Clause ${index + 1}`;
                    initialValues[`clause_${index}_text`] = clause.clauseText || '';
                  });
                }
                editForm.setFieldsValue(initialValues);
              }
            } else {
              // Still processing - show progress
              if (pollAttempts % 5 === 0) {
                // Update message every 10 seconds
                setChatMessages((prev) => [
                  ...prev.slice(0, -1), // Remove last progress message
                  {
                    isUser: false,
                    type: 'text',
                    message: `⏳ Still processing "${document.name}"... Polling attempt ${pollAttempts}/${maxPollAttempts}. Please wait.`,
                    message_id: uuidv4()
                  }
                ]);
              }
            }
          } catch (error) {
            console.error(`❌ Error polling status for ${document.file.name}:`, error);
            // Continue polling even on error - don't stop!
          }

          // Only stop if max attempts reached
          if (pollAttempts >= maxPollAttempts) {
            console.error(`⛔ Max polling attempts reached for ${document.file.name}`);
            clearInterval(pollInterval);
            setChatMessages((prev) => [
              ...prev,
              {
                isUser: false,
                type: 'text',
                message: `⛔ Processing timeout for "${document.file.name}". Please try refreshing or re-uploading the document.`,
                message_id: uuidv4()
              }
            ]);
            return;
          }
        }, 2000);

        // Store interval reference for cleanup if needed
        setTimeout(() => {
          if (pollInterval) {
            // Polling interval registered
          }
        }, 100);
      } else {
        // Document is completed, automatically open PdfDrawer, PDF preview and metadata editor
        if (!isPdfAiOpen) {
          setIsPdfAiOpen(true);
        }

        setEditMessage({ isUser: false, type: 'object', parsedPdf, message_id: uuidv4() });
        setIsEditDrawerOpen(true);
        setIsPreviewMode(true);

        // Add a success message to indicate automatic opening
        setChatMessages((prev) => [
          ...prev,
          {
            isUser: false,
            type: 'text',
            message: ` Document ready! Document drawer, PDF preview and metadata editor opened automatically for "${document.file.name}"`,
            message_id: uuidv4()
          }
        ]);

        // Set form fields
        if (parsedPdf) {
          const { metadata, clauses } = parsedPdf;
          const initialValues: Record<string, any> = {};
          if (metadata) {
            Object.entries(metadata).forEach(([key, value]) => {
              initialValues[`metadata_${key}`] =
                (value as any)?.value ?? (typeof value === 'string' || typeof value === 'boolean' ? value : '');
            });
          }
          if (clauses && Array.isArray(clauses)) {
            clauses.forEach((clause: any, index: number) => {
              initialValues[`clause_${index}_name`] = clause.clauseName || `Clause ${index + 1}`;
              initialValues[`clause_${index}_text`] = clause.clauseText || '';
            });
          }
          editForm.setFieldsValue(initialValues);
        }
      }
    } catch (error) {
      message.error('Failed to process document');
      setChatMessages((prev) => [
        ...prev,
        { isUser: false, type: 'text', message: 'Error processing document.', message_id: uuidv4() }
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditResponse = async (message: IQPilotMessage) => {
    if (!selectedDocument) {
      // message.error('No document selected for editing');
      return;
    }
    setIsPreviewMode(true);
    setEditMessage(message);
    setIsEditDrawerOpen(true);

    try {
      const token = getLocalStorage('accessToken');
      const fileName = selectedDocument.name?.toLowerCase() || '';
      const fileType = selectedDocument.file?.type?.toLowerCase() || '';
      const isPdf = fileName.endsWith('.pdf') || fileType.includes('pdf');
      const isDocx = fileName.endsWith('.docx') || fileType.includes('wordprocessingml') || fileType.includes('docx');

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_QPILOT_CONTRACT_PDF_URI}/contract/${selectedDocument.name}?user_id=${user.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          responseType: 'blob'
        }
      );

      if (isPdf) {
        const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
        const fileUrl = URL.createObjectURL(pdfBlob);
        setPdfUrl(fileUrl);
      } else if (isDocx) {
        const docxBlob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        const fileUrl = URL.createObjectURL(docxBlob);
        setDocxUrl(fileUrl);
      }
    } catch (error: any) {
      console.error('Error fetching document:', error.message);
    }

    if (message.type === 'object' && message.parsedPdf) {
      const { metadata, clauses } = message.parsedPdf;
      const initialValues: any = {};

      // Map metadata to form fields
      if (metadata) {
        Object.entries(metadata).forEach(([key, value]: [string, any]) => {
          initialValues[`metadata_${key}`] =
            value?.value ?? (typeof value === 'string' || typeof value === 'boolean' ? value : '');
        });
      }

      // Map clauses to form fields
      if (clauses && Array.isArray(clauses)) {
        clauses.forEach((clause: { clauseName: string; clauseText: string }, index: number) => {
          initialValues[`clause_${index}_name`] = clause.clauseName || `Clause ${index + 1}`;
          initialValues[`clause_${index}_text`] = clause.clauseText || '';
        });
      }

      editForm.setFieldsValue(initialValues);
    } else {
      editForm.setFieldsValue({ text: message.message || '' });
    }
  };

  const handleSaveEdit = async (values: any) => {
    if (!editMessage || !selectedDocument) return;

    setIsSubmitting(true);
    try {
      const updatedMessage: IQPilotMessage = {
        ...editMessage,
        type: editMessage.type === 'object' ? 'object' : 'text',
        parsedPdf:
          editMessage.type === 'object'
            ? {
              metadata: {},
              clauses: []
            }
            : undefined,
        message: editMessage.type === 'text' ? values.text : editMessage.message
      };

      if (editMessage.type === 'object' && updatedMessage.parsedPdf) {
        // Reconstruct metadata
        Object.keys(values).forEach((key) => {
          if (key.startsWith('metadata_')) {
            const metadataKey = key.replace('metadata_', '');
            updatedMessage.parsedPdf!.metadata[metadataKey] = { value: values[key] };
          } else if (key.startsWith('clause_') && key.endsWith('_name')) {
            const index = parseInt(key.match(/clause_(\d+)_name/)![1], 10);
            if (!updatedMessage.parsedPdf!.clauses[index]) {
              updatedMessage.parsedPdf!.clauses[index] = { clauseName: '', clauseText: '' };
            }
            updatedMessage.parsedPdf!.clauses[index].clauseName = values[key];
          } else if (key.startsWith('clause_') && key.endsWith('_text')) {
            const index = parseInt(key.match(/clause_(\d+)_text/)![1], 10);
            if (!updatedMessage.parsedPdf!.clauses[index]) {
              updatedMessage.parsedPdf!.clauses[index] = { clauseName: '', clauseText: '' };
            }
            updatedMessage.parsedPdf!.clauses[index].clauseText = values[key];
          }
        });
      }

      setChatMessages((prev) => prev.map((msg) => (msg.message_id === editMessage.message_id ? updatedMessage : msg)));
      // Don't close drawer here - it will close only when contract is successfully created
    } catch (error) {
      console.error('Error saving edited metadata:', error);
      message.error('Failed to save edited metadata');
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleFileAction = async (action: 'pin' | 'unpin' | 'delete', document: VaultDocument) => {
    if (action === 'pin' || action === 'unpin') {
      const updatedDocuments = vaultDocuments.map((item) =>
        item.id === document.id ? { ...item, pinned: action === 'pin' } : item
      );
      setChatMessages((prev) => [
        ...prev,
        {
          isUser: false,
          type: 'text',
          message: `Document "${document.name}" ${action === 'pin' ? 'pinned' : 'unpinned'}.`,
          message_id: uuidv4()
        }
      ]);
      await refetchFiles();
    } else if (action === 'delete') {
      try {
        await deleteFile({
          agent: { key: 'contractPdf' },
          fileId: document.id,
          userId: user?.id || ''
        }).unwrap();

        // Show success message directly
        message.success(`Document "${document.name}" deleted successfully`);

        // Add success message to chat
        setChatMessages((prev) => [
          ...prev,
          {
            isUser: false,
            type: 'text',
            message: `🗑️ Document "${document.name}" has been deleted successfully.`,
            message_id: uuidv4()
          }
        ]);

        await refetchFiles();
        if (selectedDocument?.id === document.id) {
          setSelectedDocument(null);
          setChatMessages([]);
          setSessionId('');
          setIsEditDrawerOpen(false);
          setEditMessage(null);
        }
      } catch (error) {
        console.error('Error deleting file:', error);
        message.error(`Failed to delete document "${document.name}"`);

        // Add error message to chat
        setChatMessages((prev) => [
          ...prev,
          {
            isUser: false,
            type: 'text',
            message: `❌ Failed to delete document "${document.name}". Please try again.`,
            message_id: uuidv4()
          }
        ]);
      }
    }
  };

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: true,
    accept: '.pdf,.docx',
    beforeUpload: (file) => {
      const isPDF = file.type === 'application/pdf';
      const isDOCX = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || file.name.toLowerCase().endsWith('.docx');

      if (!isPDF && !isDOCX) {
        message.error(`${file.name} must be a PDF or DOCX file`);
        return Upload.LIST_IGNORE;
      }
      return true;
    },
    onChange(info) {
      const { status } = info.file;
      if (status === 'done') {
        message.success(`${(info.file as any).name} file uploaded successfully.`);
        refetchFiles();
      } else if (status === 'error') {
        message.error(`${(info.file as any).name} file upload failed.`);
      }
    },
    customRequest: async ({ file, onSuccess, onError }) => {
      try {
        const formData = new FormData();
        formData.set('pdf_files', file as File);
        const response = await uploadChatFile({
          agentType: { key: 'contractPdf' },
          userId: user?.id,
          payload: formData
        }).unwrap();

        const uploadedFile = response?.files?.[0] || { id: uuidv4(), name: (file as File).name };
        setChatMessages([
          {
            isUser: true,
            type: 'file',
            file: file as File,
            message: `Uploaded document: ${(file as File).name}`,
            message_id: uuidv4()
          }
        ]);
        setSelectedDocument({
          id: uploadedFile.id,
          name: (file as File).name,
          uploadDate: new Date().toISOString(),
          file: file as File,
          status: 'inprogress',
          type: 'contractPdf'
        });

        const pdfStatusRes: any = await dispatch(
          qPilotAPI.endpoints.getPdfStatus.initiate(
            { agentType: { key: 'contractPdf' }, userId: user?.id || '', fileName: (file as File).name },
            { forceRefetch: true }
          )
        ).unwrap();

        if (pdfStatusRes.status.toLowerCase() === 'inprogress') {
          setChatMessages((prev) => [
            ...prev,
            {
              isUser: false,
              type: 'text',
              message: `File analysis is in progress for "${(file as File).name}", please check status in Files list`,
              message_id: uuidv4()
            }
          ]);
        } else if (pdfStatusRes.status.toLowerCase() === 'completed') {
          await updateChatContext((file as File).name);
          await handleGetPdfOutput(file as File, uploadedFile.id);
        } else {
          setChatMessages((prev) => [
            ...prev,
            {
              isUser: false,
              type: 'text',
              message: pdfStatusRes.error?.message || `Failed to upload file: Status "${pdfStatusRes.status}"`,
              message_id: uuidv4()
            }
          ]);
        }
        onSuccess?.(response);
      } catch (error: any) {
        console.error('Upload error:', error);
        message.error('Failed to upload file');
        setChatMessages([
          {
            isUser: false,
            type: 'text',
            message:
              error?.data?.errors?.[0] || error?.data?.error || `Failed to upload document: ${(file as File).name}`,
            message_id: uuidv4()
          }
        ]);
        const fileName = error?.data?.errors?.[0]?.split(' ')[0];
        const existingFile = find(vaultDocuments, (_item) => _item.file?.name === fileName);
        if (existingFile && existingFile.file) {
          await handleGetPdfOutput(existingFile.file, existingFile.id);
        }
        onError?.(new Error('Upload failed'));
      }
    }
  };

  const debouncedHandleAmendmentClick = useCallback(
    (id: string) => {
      const executeAmendment = async () => {
        try {
          const response = await upsertAmendment({
            pathName: `${ApiPathNames.Clm.Contract.amendment}?contractId=${id}`,
            requestBody: {}
          }).unwrap();

          const isSuccess = dispatchResponseMessage({
            entity: 'Amendment',
            response,
            successMessage: <>Amendment has been created successfully.</>,
            errorMessage: <>Amendment failed.</>
          });

          if (isSuccess) {
            setTimeout(() => {
              refetch();
              message.success('Amendment created successfully');
            }, 500);
          }
        } catch (error) {
          message.error('Failed to create amendment');
          console.error('Amendment error:', error);
        }
      };

      return debounce(executeAmendment, 300)();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [upsertAmendment, refetch, dispatchResponseMessage]
  );

  const handleAmendmentClick = (id: string) => {
    debouncedHandleAmendmentClick(id);
  };

  const upsertContractHandler = async (id: any, contractName: string) => {
    const payload: any = {
      ...find(rowData, (item: any) => item.id === id),
      isActive: undefined,
      status: 'cancelled'
    };

    try {
      const response: any = await upsertContract(payload).unwrap();
      message.success(`${contractName} cancelled successfully`);
      await refetch();
    } catch (error) {
      message.error(`Failed to cancel ${contractName}`);
    }
  };

  const handleCancel = async (id: string) => {
    if (id) {
      const contract = find(rowData, (item: any) => item.id === id);
      const contractName = contract?.name || 'Contract';
      Modal.confirm({
        title: 'Cancel Confirmation',
        content: `Are you sure you want to cancel ${contractName}?`,
        okText: 'Yes',
        cancelText: 'No',
        onOk() {
          upsertContractHandler(id, contractName);
        }
      });
    }
  };

  const parseSummarySections = (text: string): SummarySections => {
    let cleanedText = text.replace(/<[^>]+>/g, '');
    const lines = cleanedText.split('\n').map((line) => line.trim());
    let currentSection: 'conciseSummary' | 'keyThemes' | 'keywords' | null = null;
    const sections: SummarySections = { conciseSummary: '', keyThemes: '', keywords: '' };

    for (const line of lines) {
      if (line.startsWith('## Concise Summary') || line.startsWith('### Concise Summary')) {
        currentSection = 'conciseSummary';
        continue;
      } else if (line.startsWith('## Key Themes') || line.startsWith('### Key Themes')) {
        currentSection = 'keyThemes';
        continue;
      } else if (line.startsWith('## Keywords') || line.startsWith('### Keywords')) {
        currentSection = 'keywords';
        continue;
      }

      if (currentSection && line) {
        let cleanLine = line
          .replace(/^\s*[-*+]\s/gm, '')
          // eslint-disable-next-line
          .replace(/\*\*([^\*]+)\*\*/g, '$1')
          .replace(/__([^_]+)__/g, '$1')
          // eslint-disable-next-line
          .replace(/\*([^\*]+)\*\*/g, '$1')
          .replace(/_([^_]+)_/g, '$1')
          .trim();

        if (cleanLine) {
          sections[currentSection] += (sections[currentSection] ? '\n' : '') + cleanLine;
        }
      }
    }

    sections.conciseSummary = sections.conciseSummary.trim();
    sections.keyThemes = sections.keyThemes.trim();
    sections.keywords = sections.keywords.trim();

    return sections;
  };

  const handleSendPdfQuery = async () => {
    if (!userInput.trim() || isSubmitting || !selectedDocument) {
      message.error('Please select a document and enter a query');
      return;
    }

    setIsSubmitting(true);
    setChatMessages((prev) => [...prev, { isUser: true, type: 'text', message: userInput, message_id: uuidv4() }]);

    try {
      const response = await chat({
        agentType: { key: 'contractPdf' },
        payload: {
          user_id: user?.id || '',
          user_input: userInput,
          conversation_id: sessionId,
          file_id: selectedDocument.id
        }
      }).unwrap();

      setChatMessages((prev) => [
        ...prev,
        {
          isUser: false,
          type: 'text',
          message: response?.response || 'No response received.',
          message_id: uuidv4()
        }
      ]);
    } catch (error) {
      console.error('Chat error:', error);
      message.error('Failed to process query');
      setChatMessages((prev) => [
        ...prev,
        { isUser: false, type: 'text', message: 'Error processing your query.', message_id: uuidv4() }
      ]);
    } finally {
      setIsSubmitting(false);
      setUserInput('');
    }
  };

  const getDocxToHtml = async (id: string) => {
    setLoadingDocs((prev: any) => ({ ...prev, [id]: true }));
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
      setDocContents((prev: any) => ({ ...prev, [id]: contentHtml }));
      return contentHtml;
    } catch (error: any) {
      setDocContents((prev: any) => ({ ...prev, [id]: null }));
      console.error('Error fetching document content:', error);
    } finally {
      setLoadingDocs((prev: any) => ({ ...prev, [id]: false }));
    }
  };

  const handleChange = (activeKeys: any) => {
    const opened = Array.isArray(activeKeys) ? activeKeys : [activeKeys];
    opened.forEach((docId) => {
      if (!docContents[docId] && !loadingDocs[docId]) {
        getDocxToHtml(docId);
      }
    });
  };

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
      link.setAttribute('download', `${rowData?.name}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    });
  };

  return (
    <ContractLayout
      headingProps={{
        title: (
          <Heading>
            <HeadingRow>
              <span className="text-2xl font-semibold">Contracts</span>
            </HeadingRow>
            <SearchSection>
              <SearchRow>
                <StyledAutoComplete
                  value={aiSearchInput}
                  onChange={(value) => setAiSearchInput(value as string)}
                  onSelect={(value) => setAiSearchInput(value as string)}
                  options={recentSearchKeywords.map((keyword) => ({
                    value: keyword,
                    label: (
                      <OptionWrapper>
                        <SearchOutlined />
                        <span>{keyword}</span>
                      </OptionWrapper>
                    )
                  }))}
                  placeholder="Need help? Ask AI to find the right contracts"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAiSearch(aiSearchInput);
                    }
                  }}
                  disabled={isSubmitting}
                  allowClear
                  filterOption={false}
                />
                <AISearchButton
                  type="primary"
                  icon={<RobotFilled />}
                  onClick={() => handleAiSearch(aiSearchInput)}
                  disabled={isSubmitting || !aiSearchInput.trim()}
                  loading={isSubmitting}
                >
                  AI Search
                </AISearchButton>
              </SearchRow>

              {aiSearchResults.length > 0 && (
                <StyledCollapse defaultActiveKey={['1']} expandIconPosition="right">
                  <Collapse.Panel
                    header={
                      <span>
                        AI Search Results: &quot;{lastSearchQuery}&quot; ({aiSearchResults.length} contracts found)
                        <Button
                          type="link"
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAiSearchResults([]);
                          }}
                          style={{ marginLeft: 10 }}
                        >
                          Clear
                        </Button>
                      </span>
                    }
                    key="1"
                  >
                    <CollapsePanel>
                      <CustomTable
                        style={{ width: '100%', minWidth: '100%' }}
                        table={{
                          rowData: aiSearchResults,
                          domLayout: 'normal',
                          suppressHorizontalScroll: false,
                          suppressAutoSize: true,
                          suppressColumnVirtualisation: false,
                          defaultColDef: {
                            flex: 1,
                            minWidth: 100,
                            maxWidth: undefined, // Remove maxWidth constraint
                            sortable: true,
                            resizable: true
                          },
                          columnDefs: [
                            {
                              field: 'contractName',
                              cellRenderer: 'agGroupCellRenderer',
                              flex: 2,
                              minWidth: 200,
                              maxWidth: undefined,
                              cellRendererParams: {
                                onClick: (params: any) => {
                                  if (params.data?.contractId) {
                                    router.push(`/dashboard/clm/contract/${params.data.contractId}`);
                                  }
                                },
                                style: { cursor: 'pointer', color: '#1890ff', textDecoration: 'underline' }
                              }
                            },
                            { 
                              field: 'contractNumber', 
                              flex: 1, 
                              minWidth: 150,
                              maxWidth: undefined
                            },
                            {
                              headerName: 'Actions',
                              width: 100,
                              pinned: 'right',
                              cellRendererSelector: (params: any) => {
                                return {
                                  component: RowActions,
                                  params: {
                                    id: params.data?.contractId,
                                    customActions: () => [
                                      {
                                        tooltipProps: { title: 'View Contract Details' },
                                        buttonProps: {
                                          icon: <EyeOutlined />,
                                          onClick: () => {
                                            if (params.data?.contractId) {
                                              router.push(`/dashboard/clm/contract/${params.data.contractId}`);
                                            }
                                          }
                                        }
                                      }
                                    ]
                                  }
                                };
                              }
                            }
                          ],
                          masterDetail: true,
                          suppressMovableColumns: true,
                          isRowMaster: (data: any) => {
                            return data?.documents && Object.keys(data.documents).length > 0;
                          },
                          detailCellRendererParams: {
                            detailGridOptions: {
                              suppressMovableColumns: true,
                              domLayout: 'autoHeight',
                              columnDefs: [
                                { headerName: 'Document Name', field: 'documentName', flex: 1, minWidth: 200 },
                                {
                                  headerName: 'actions',
                                  width: 300,
                                  pinned: 'right',
                                  cellRendererSelector: (params: any) => {
                                    const record = params.data;
                                    return {
                                      component: RowActions,
                                      params: {
                                        id: record.data?.id,
                                        customActions: () => [
                                          {
                                            tooltipProps: { title: 'View' },
                                            buttonProps: {
                                              icon: <EyeOutlined />,
                                              onClick: () =>
                                                window.open(
                                                  `/dashboard/clm/contract/${record.contractId}/document/${record.documentId}`,
                                                  '_blank'
                                                )
                                            }
                                          },
                                          {
                                            tooltipProps: {
                                              title: 'Download'
                                            },
                                            buttonProps: {
                                              icon: <DownloadOutlined />,
                                              onClick: () =>
                                                handleDownload({ id: record.documentId, name: record.documentName })
                                            }
                                          }
                                        ]
                                      }
                                    };
                                  }
                                }
                              ]
                            },
                            getDetailRowData: (params: any) => {
                              const documents = params.data.documents;
                              const docDetails = Object.keys(documents).map((docId, index) => ({
                                documentId: docId,
                                documentName: `Document ${index + 1}`,
                                contractId: params.data.contractId
                              }));
                              params.successCallback(docDetails);
                            }
                          }
                        }}
                      />
                    </CollapsePanel>
                  </Collapse.Panel>
                </StyledCollapse>
              )}
            </SearchSection>
          </Heading>
        ),
        ...(entityPermission?.permissionTypes?.includes(PermissionType.CREATE) && {
          buttons: [
            <Dropdown key="addCrmEntityButton" menu={dropdownMenu} trigger={['hover']} disabled={isTypeOptionsLoading}>
              <Button
                size="large"
                type="primary"
                icon={isTypeOptionsLoading ? <Spin size="small" /> : <PlusOutlined />}
              >
                Contracts <DownOutlined />
              </Button>
            </Dropdown>,
            <Button
              key="createAiNdaButton"
              size="large"
              type="primary"
              icon={<RobotFilled style={{ fontSize: 16, marginRight: 5 }} />}
              onClick={handleOpenChatbot}
              style={{ backgroundColor: '#7161F3', borderColor: '#7161F3' }}
            >
              Create NDA.Ai
            </Button>,
            <Button
              key="pdfAiButton"
              size="large"
              type="primary"
              icon={isPdfAiOpen ? <DoubleRightOutlined /> : <RobotFilled style={{ fontSize: 16, marginRight: 5 }} />}
              onClick={handleOpenPdfAi}
              style={{ backgroundColor: '#7161F3', borderColor: '#7161F3' }}
            >
              {isPdfAiOpen ? 'Close SmartDocs ' : 'SmartDocs '}
            </Button>
          ]
        })
      }}
      error={filterError}
      contractType={contractType}
      modalState={modalState ? { ...modalState, entity: ClmRenderType.Contract } : undefined}
      onCloseModal={handleCloseModal}
      onRefetchData={refetch}
    >
      <ContractTableView
        isLoading={filtering || isReloading || upsertingContract}
        filterOptions={currentFilterOptions}
        selectedRows={selectedRows}
        isWorkshop={isWorkshop}
        permission={entityPermission?.permissionTypes}
        data={{
          rowData: memoizedRowData,
          minimalRowData,
          entityDef: entityDefQuery?.data,
          contractType,
          selectionMap: selectOptionsQuery?.data
        }}
        handlers={{
          onExecuteBulkAction: handleExecuteBulkAction,
          onSearch: handleSearchText,
          onApplyFilters: handleApplyFilters,
          onReload: handleReload,
          onSelectionChange: setSelectedRows,
          onOpenModal: handleOpenModal,
          onCancel: handleCancel,
          onAmendmentClick: handleAmendmentClick,
          onClearFilters: handleClearFilters,
          setModalState,
          router
        }}
        uiState={{
          activeKey,
          setActiveKey,
          activeFilterCount
        }}
        pagination={{
          currentPage,
          totalElements: filteredData?.totalElements,
          onPageChange: handlePaginationChange
        }}
      />

      <ChatModal
        isChatbotOpen={isChatbotOpen}
        chatMessages={chatMessages}
        userInput={userInput}
        isSubmitting={isSubmitting}
        isContractCreated={isContractCreated}
        setUserInput={setUserInput}
        setIsChatbotOpen={setIsChatbotOpen}
        handleSendMessage={handleSendMessage}
      // handleEditResponse={handleEditResponse}
      />

      <PdfDrawer
        chatBoxRef={chatBoxRef}
        isPdfAiOpen={isPdfAiOpen}
        vaultDocuments={vaultDocuments}
        isVaultLoading={isVaultLoading}
        selectedDocument={selectedDocument}
        isSidebarCollapsed={isSidebarCollapsed}
        uploadProps={uploadProps}
        chatMessages={chatMessages}
        isSubmitting={isSubmitting}
        refetchFiles={refetchFiles}
        setIsPdfAiOpen={setIsPdfAiOpen}
        formatPdfOutput={formatPdfOutput}
        handleFileAction={handleFileAction}
        handleDocumentClick={handleDocumentClick}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
      />

      <EditMetadataDrawer
        open={isEditDrawerOpen}
        message={message}
        selectedDocument={selectedDocument}
        editMessage={editMessage}
        editForm={editForm}
        isSubmitting={isSubmitting}
        isEditing={isEditing}
        pdfUrl={pdfUrl}
        docxUrl={docxUrl}
        isPreviewMode={isPreviewMode}
        setIsEditing={setIsEditing}
        setEditState={setEditState}
        handleSaveEdit={handleSaveEdit}
        upsertContract={upsertContract}
        refetch={refetch}
        setIsPreviewMode={setIsPreviewMode}
        setIsEditDrawerOpen={setIsEditDrawerOpen}
        setEditMessage={setEditMessage}
        setChatMessages={setChatMessages}
        capitalizeKey={capitalizeKey}
        onClose={() => {
          setIsEditDrawerOpen(false);
          setEditMessage(null);
          editForm.resetFields();
        }}
      />
    </ContractLayout>
  );
};

export default ContractPage;
