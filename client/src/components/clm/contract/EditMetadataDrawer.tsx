import { useState, useEffect } from 'react';

import { EditOutlined, EyeOutlined } from '@ant-design/icons';
import { Button, Collapse, Drawer, Form, FormInstance, Spin, Typography } from 'antd';
import { MessageInstance } from 'antd/es/message/interface';
import styled from 'styled-components';
import { v4 as uuidv4 } from 'uuid';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { useGetAccountByNameQuery, usePostDocGenObjectMutation } from '@/redux/actions';
import { classifyFileType } from '@/utils/commonUtils';

import DOCXPreview from './DOCXPreview';
import PDFPreview from './PDFPreview';
import { IQPilotMessage, VaultDocument } from './types';

const { Title } = Typography;

const DrawerContainer = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100%;
`;
const PreviewContainer = styled.div`
  flex: 1;
  padding: 16px;
  background: #fff;
  border-right: 1px solid #e8e8e8;
  overflow: auto;
  height: 100%;
  display: flex;
  flex-direction: column;
`;
const EditorContainer = styled.div`
  flex: 1;
  padding: 16px;
  background: #f9f9f9;
  overflow: auto;
  height: 100%;
  display: flex;
  flex-direction: column;
`;
const StickyHeader = styled.div`
  position: sticky;
  top: -21px;
  background: #fff;
  z-index: 10;
  padding: 12px 0;
  border-bottom: 1px solid #e8e8e8;
  margin-bottom: 16px;
`;
const SectionTitle = styled(Title)`
  margin: 0;
  color: #1f1f1f;
`;
const StyledPanel = styled(Collapse.Panel)`
  margin-bottom: 16px !important;
  border: 1px solid #e0e0e0 !important;
  border-radius: 4px !important;
`;
const FieldContainer = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
  background: #fff;
  padding: 10px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
`;
const FieldLabel = styled.div`
  font-weight: 600;
  color: #333;
  margin-bottom: 5px;
  text-transform: uppercase;
  font-size: 14px;
  letter-spacing: 0.5px;
`;
const FieldValue = styled.div<{ isHighlighted?: boolean }>`
  padding: 8px;
  background: ${(props) => (props.isHighlighted ? '#fff3cd' : '#f9f9f9')};
  border: ${(props) => (props.isHighlighted ? '2px solid #ffc107' : '1px solid transparent')};
  border-radius: 4px;
  word-break: break-word;
  color: #555;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;

  &:hover {
    background: ${(props) => (props.isHighlighted ? '#fff3cd' : '#f0f0f0')};
    border-color: ${(props) => (props.isHighlighted ? '#ffc107' : '#d0d0d0')};
  }

  &:after {
    position: absolute;
    top: -25px;
    left: 0;
    font-size: 11px;
    color: ${(props) => (props.isHighlighted ? '#856404' : '#666')};
    opacity: 0;
    transition: opacity 0.2s ease;
    pointer-events: none;
    background: white;
    padding: 2px 6px;
    border-radius: 3px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    white-space: nowrap;
  }

  &:hover:after {
    opacity: 1;
  }
`;

// New styled component for clause headers with number and name
const ClauseNameDisplay = styled.div`
  padding: 12px 16px;
  background: #fafafa;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  word-break: break-word;
  color: #1f1f1f;
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 12px;
  cursor: default;
  border-left: 3px solid #7161f3;

  &:hover {
    background: #f5f5f5;
    border-color: #bfbfbf;
    border-left-color: #7161f3;
  }
`;

const StickyFooter = styled.div`
  position: sticky;
  bottom: 0;
  background: #f9f9f9;
  padding: 12px 16px;
  border-top: 1px solid #e8e8e8;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  z-index: 10;
`;

const DrawerStyled = styled(Drawer)`
  height: calc(100vh - 100px) !important;
  position: absolute !important;
  top: 50px !important;
  left: 0% !important;
  right: 15% !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15) !important;
  .ant-drawer-body {
    padding: 0 !important;
    display: flex !important;
    flex-direction: column !important;
    height: 100% !important;
  }
`;

const PreviewBox = styled.div`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #fafafa;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
`;

const LoadingPreview = styled.div`
  text-align: center;
  color: #8c8c8c;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #e8e8e8;
`;

const EditorHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 0 0 12px 0;
  border-bottom: 1px solid #e8e8e8;
`;

const NoSelectionMsg = styled.div`
  padding: 16px;
  text-align: center;
  color: #8c8c8c;
`;

const FlexGrow = styled.div`
  flex: 1;
`;

const SuccessMessage = styled.div`
  text-align: center;
  padding: 32px 16px;
  background: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  margin: 16px;
  color: #52c41a;
  position: relative;
  z-index: 10;
  pointer-events: auto;
`;

const SuccessTitle = styled.div`
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #389e0d;
`;

const SuccessActions = styled.div`
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 16px;
  pointer-events: auto;
  z-index: 1;
`;

interface HighlightCoordinates {
  page_no: number;
  bbox: {
    l: number;
    t: number;
    r: number;
    b: number;
    coord_origin?: string;
  };
  charspan?: [number, number];
}

export interface EditMetadataDrawerProps {
  message: MessageInstance;
  open: boolean;
  selectedDocument: VaultDocument | null;
  editMessage: IQPilotMessage | null;
  editForm: FormInstance;
  isEditing: boolean;
  isSubmitting: boolean;
  pdfUrl: string | null;
  docxUrl?: string | null;
  isPreviewMode: boolean;
  // eslint-disable-next-line no-unused-vars
  setIsEditing: (val: boolean) => void;
  // eslint-disable-next-line no-unused-vars
  setEditState: (key: string, value: any) => void;
  // eslint-disable-next-line no-unused-vars
  handleSaveEdit: (values: any) => Promise<void>;
  // eslint-disable-next-line no-unused-vars
  upsertContract: (payload: any) => { unwrap: () => Promise<any> };
  refetch: () => Promise<any>;
  // eslint-disable-next-line no-unused-vars
  setIsPreviewMode: (val: boolean) => void;
  // eslint-disable-next-line no-unused-vars
  setIsEditDrawerOpen: (open: boolean) => void;
  // eslint-disable-next-line no-unused-vars
  setEditMessage: (val: IQPilotMessage | null) => void;
  // eslint-disable-next-line no-unused-vars
  capitalizeKey: (key: string) => string;
  // eslint-disable-next-line no-unused-vars
  setChatMessages?: (messages: IQPilotMessage[] | ((prev: IQPilotMessage[]) => IQPilotMessage[])) => void;
  onClose: () => void;
}

export default function EditMetadataDrawer({
  open,
  onClose,
  selectedDocument,
  editMessage,
  editForm,
  isEditing,
  setIsEditing,
  isSubmitting,
  handleSaveEdit,
  upsertContract,
  refetch,
  pdfUrl,
  docxUrl,
  isPreviewMode,
  capitalizeKey,
  message,
  setChatMessages,
  // eslint-disable-next-line no-unused-vars
  setEditState,
  // eslint-disable-next-line no-unused-vars
  setIsPreviewMode,
  // eslint-disable-next-line no-unused-vars
  setIsEditDrawerOpen,
  // eslint-disable-next-line no-unused-vars
  setEditMessage
}: EditMetadataDrawerProps) {
  // State for managing highlight text and form data
  const [highlightText, setHighlightText] = useState<string>('');
  const [highlightCoordinates, setHighlightCoordinates] = useState<HighlightCoordinates | null>(null);
  const [activeHighlight, setActiveHighlight] = useState<string>('');
  const [isCreatingContract, setIsCreatingContract] = useState<boolean>(false);
  const [accountNameToLookup, setAccountNameToLookup] = useState<string>('');
  const [capturedMetadata, setCapturedMetadata] = useState<any>(null);
  const [contractCreationInProgress, setContractCreationInProgress] = useState<boolean>(false);
  const [contractCreated, setContractCreated] = useState<boolean>(false);
  const [createdContractId, setCreatedContractId] = useState<string | null>(null);

  // Store edited values separately from the form
  const [editedValues, setEditedValues] = useState<any>({});

  // Initialize edited values when component mounts
  useEffect(() => {
    if (editMessage?.parsedPdf?.metadata && typeof editMessage.parsedPdf.metadata === 'object') {
      try {
        const metadata = editMessage.parsedPdf.metadata;
        const initialValues: any = {};

        // Helper function to extract displayable text from values
        const extractDisplayValue = (val: any): string => {
          if (val === null || val === undefined) return '';
          if (typeof val === 'string') return val;
          if (typeof val === 'boolean') return val.toString();
          if (typeof val === 'number') return val.toString();
          if (typeof val === 'object' && val.text) return val.text;
          if (typeof val === 'object' && val.name) return val.name; // For accountId objects
          if (typeof val === 'object') {
            // Try to find a meaningful display value
            if (val.displayName) return val.displayName;
            if (val.title) return val.title;
            if (val.label) return val.label;
            return JSON.stringify(val);
          }
          return String(val);
        };

        // Store all metadata as initial edited values
        Object.entries(metadata).forEach(([key, value]: [string, any]) => {
          console.log('Processing metadata key:', key); // Debug log
          if (key && typeof key === 'string' && 
              ![
                'account_id',
                'accountid',
                'currency_id',
                'currencyid',
                'isactive',
                'status',
                'definition of confidential info',
                'definitionofconfidentialinfo',
              ].includes(key.toLowerCase().replace(/\s+/g, ''))) {
            const initialValue = value?.value ?? (typeof value === 'string' || typeof value === 'boolean' ? value : '');
            // Store the display value instead of the raw object
            initialValues[key] = extractDisplayValue(initialValue);
          } else if (key && key.toLowerCase().includes('confidential')) {
            console.log('Excluding confidential field:', key); // Debug log
          }
        });

        setEditedValues(initialValues);
      } catch (error) {
        console.error('Error initializing edited values:', error);
        setEditedValues({});
      }
    }
  }, [editMessage]);

  // Clear highlights and reset success state when drawer is closed
  useEffect(() => {
    if (!open) {
      setHighlightText('');
      setHighlightCoordinates(null);
      setActiveHighlight('');
      setContractCreated(false);
      setCreatedContractId(null);
    }
  }, [open]);

  // RTK Query hook for getting account by name
  const {
    data: accountData,
    error: accountError,
    isLoading: isLoadingAccount
  } = useGetAccountByNameQuery(
    accountNameToLookup,
    { skip: !accountNameToLookup } // Only run query when we have an account name
  );

  // Document upload mutation
  const [uploadDoc] = usePostDocGenObjectMutation();

  // Function to attach the PDF document to the created contract
  const attachDocumentToContract = async (contractId: string, document: VaultDocument) => {
    try {
      console.log('Attaching document to contract:', contractId, document.file.name);

      // Create contract agreement metadata
      const contractAgreement = JSON.stringify({
        documentType: 'Supporting Document', // Default document type for extracted PDFs
        templateType: 'SUPPORTING_DOCUMENT',
        templateName: 'Supporting Document',
        contractId: contractId,
        fileType: classifyFileType(document.file.type || 'pdf')
      });

      // Create FormData for the upload
      const formData = new FormData();
      formData.append('file', document.file);
      formData.append('contractAgreement', contractAgreement);

      // Upload the document
      const response: any = await uploadDoc({
        pathName: ApiPathNames.DocGen.update_agreement,
        requestBody: formData,
        hasOriginalFileName: true
      });

      if (response?.error) {
        console.error('Document attachment error:', response.error);
        throw new Error(response?.error?.data?.error || 'Failed to attach document');
      } else {
        console.log('Document attached successfully:', response?.data?.data?.name);
        return response?.data?.data;
      }
    } catch (error) {
      console.error('Error attaching document:', error);
      throw error;
    }
  };

  // Effect to handle contract creation after account lookup
  useEffect(() => {
    // Prevent duplicate API calls by checking if we're already creating a contract
    if (
      accountNameToLookup &&
      !isLoadingAccount &&
      !accountError &&
      accountData &&
      isCreatingContract &&
      !contractCreationInProgress
    ) {
      let accountArray;

      try {
        // Handle different response formats
        if (Array.isArray(accountData)) {
          // Direct array response
          accountArray = accountData;
        } else if (
          accountData &&
          typeof accountData === 'object' &&
          accountData.data &&
          Array.isArray(accountData.data)
        ) {
          // Wrapped in data property
          accountArray = accountData.data;
        } else {
          console.error('❌ Unexpected response format:', accountData);
          message?.error?.('Unexpected response format from account lookup.');
          setIsCreatingContract(false);
          setAccountNameToLookup('');
          return;
        }

        // Check if we have at least one account
        if (!accountArray || accountArray.length === 0) {
          message?.error?.('Account not found. Please check the account name.');
          setIsCreatingContract(false);
          setAccountNameToLookup('');
          return;
        }

        // Get the account ID from the first item in the array
        const account = accountArray[0];
        const accountId = account?.id;

        if (!accountId) {
          message?.error?.('Account ID not found in response.');
          setIsCreatingContract(false);
          setAccountNameToLookup('');
          return;
        }

        // Create the contract immediately with both account ID and name from API
        setContractCreationInProgress(true);
        createContractWithAccountId(accountId, account.name || account.accountName || '', capturedMetadata);
      } catch (error) {
        console.error('Error processing account data:', error);
        message?.error?.('Failed to process account data.');
        setIsCreatingContract(false);
        setAccountNameToLookup('');
      }
    } else if (accountNameToLookup && !isLoadingAccount && accountError && isCreatingContract) {
      console.error('❌ Account lookup error:', accountError);
      message?.error?.('Account not found. Please verify the account name exists in the system.');
      // Don't close drawer on error, just reset the creation state
      setIsCreatingContract(false);
      setAccountNameToLookup('');
    }
  }, [
    accountData,
    accountError,
    isLoadingAccount,
    accountNameToLookup,
    isCreatingContract,
    contractCreationInProgress,
    capturedMetadata,
    message
  ]);

  const createContractWithAccountId = async (accountId: string, accountName: string, metadata: any) => {
    try {
      if (!accountId) {
        throw new Error('Account ID is required');
      }

      const contractPayload = {
        subType: metadata?.subType || null, // from edited form
        accountId: accountId, // Account ID from the lookup API response
        contractStartDate: null,
        contractEndDate: null,
        status: 'draft',
        counterpartyPaper: false,
        type: metadata?.type || null, // from edited form
        accountName: accountName || '' // Account name from the lookup API response (database name)
      };

      if (upsertContract && typeof upsertContract === 'function') {
        const contractResponse = await upsertContract(contractPayload).unwrap();

        // Show success message and add to chat
        message?.success?.('Contract created successfully');

        // Extract contract ID from response
        // The API returns: {data: Array(1), message: '...', status: 'SUCCESS', statusCode: 200}
        // The contract is in the first item of the data array
        const contractId = contractResponse?.data?.[0]?.id;

        // Attach the document to the created contract
        if (selectedDocument && contractId) {
          try {
            console.log('Attempting to attach document to contract...');
            await attachDocumentToContract(contractId, selectedDocument);
            console.log('Document attached successfully to contract');
          } catch (attachError) {
            console.error('Failed to attach document to contract:', attachError);
            // Don't fail the whole process, just log the error
            message?.warning?.(
              'Contract created successfully, but failed to attach the source document. You can manually upload it later.'
            );
          }
        }

        // Set success state for showing view button
        setContractCreated(true);
        setCreatedContractId(contractId);

        // Add success message to chat
        if (setChatMessages) {
          setChatMessages((prev: IQPilotMessage[]) => [
            ...prev,
            {
              isUser: false,
              type: 'text',
              message:
                ' Contract created successfully! Your contract has been generated and the source document has been attached.',
              message_id: uuidv4()
            }
          ]);
        }

        if (refetch && typeof refetch === 'function') {
          await refetch();
        }
      } else {
        throw new Error('upsertContract function is not available');
      }
    } catch (contractError: any) {
      console.error('Contract creation error:', contractError);
      // Show error message and add to chat
      message?.error?.(`Failed to create contract: ${contractError?.message || 'Please try again.'}`);

      // Add error message to chat
      if (setChatMessages) {
        setChatMessages((prev: IQPilotMessage[]) => [
          ...prev,
          {
            isUser: false,
            type: 'text',
            message: `❌ Failed to create contract: ${contractError?.message || 'An error occurred. Please try again.'}`,
            message_id: uuidv4()
          }
        ]);
      }
    } finally {
      setIsCreatingContract(false);
      setAccountNameToLookup('');
      setCapturedMetadata(null); // Reset captured metadata
      setContractCreationInProgress(false);
    }
  };

  const handleCreateContract = async () => {
    try {
      setIsCreatingContract(true);

      // Validate form first (but use edited values for payload)
      await editForm.validateFields();
      await handleSaveEdit(editedValues); // Pass edited values

      // Use edited values directly
      const finalMetadata = { ...editedValues };
      setCapturedMetadata(finalMetadata);

      const editedAccountName = finalMetadata?.accountName;

      if (!editedAccountName || typeof editedAccountName !== 'string') {
        message?.error?.('Account name is required to create contract');
        setIsCreatingContract(false);
        return;
      }

      // Trigger the account lookup
      setAccountNameToLookup(editedAccountName);
    } catch (error: any) {
      message?.error?.(`Failed to process request: ${error?.message || 'Please try again.'}`);
      setIsCreatingContract(false);
    }
  };

  // Helper function to extract coordinates from metadata or clause data
  const extractCoordinates = (value: any): HighlightCoordinates | null => {
    if (value && typeof value === 'object' && value.coordinates) {
      const coords = value.coordinates;
      if (coords.page_no && coords.bbox) {
        return {
          page_no: coords.page_no,
          bbox: coords.bbox,
          charspan: coords.charspan
        };
      }
    }
    return null;
  };

  // Helper function to extract text with priority for 'text' property
  const extractTextWithCoords = (value: any): { text: string; coordinates: HighlightCoordinates | null } => {
    let text = '';
    let coordinates = null;

    if (value && typeof value === 'object') {
      // Extract coordinates first
      coordinates = extractCoordinates(value);

      // Extract text
      if (value.text) {
        text = value.text;
      } else if (value.name) {
        text = value.name;
      } else if (typeof value === 'string') {
        text = value;
      } else {
        // Try to find a meaningful display value
        if (value.displayName) text = value.displayName;
        else if (value.title) text = value.title;
        else if (value.label) text = value.label;
        else text = JSON.stringify(value);
      }
    } else if (typeof value === 'string') {
      text = value;
    } else {
      text = String(value || '');
    }

    return { text, coordinates };
  };

  const handleHighlightText = (text: string, identifier: string, coordinates: HighlightCoordinates | null = null) => {
    if (text && text.trim()) {
      setHighlightText(text);
      setHighlightCoordinates(coordinates);
      setActiveHighlight(identifier);
      console.log('Highlighting text:', text, 'with coordinates:', coordinates);
    }
  };

  // Helper function to determine file type from selected document
  const getFileType = (): 'pdf' | 'docx' | 'unknown' => {
    if (!selectedDocument) return 'unknown';
    
    const fileName = selectedDocument.name?.toLowerCase() || '';
    const fileType = selectedDocument.file?.type?.toLowerCase() || '';
    
    if (fileName.endsWith('.pdf') || fileType.includes('pdf')) {
      return 'pdf';
    }
    
    if (fileName.endsWith('.docx') || fileType.includes('wordprocessingml') || fileType.includes('docx')) {
      return 'docx';
    }
    
    return 'unknown';
  };

  return (
    <DrawerStyled 
      title="Edit Metadata" 
      closable 
      onClose={onClose} 
      open={open} 
      width={'100%'}
      zIndex={1100}
    >
      {selectedDocument && editMessage ? (
        contractCreated ? (
          <SuccessMessage>
            <SuccessTitle>🎉 Contract Created Successfully!</SuccessTitle>
            <div style={{ marginBottom: '8px' }}>Your contract has been generated and saved to the system.</div>
            <div style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>
              You can now view the contract details or close this window.
            </div>
            <SuccessActions>
              <Button
                type="primary"
                icon={<EyeOutlined />}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log('View Contract clicked, contractId:', createdContractId);
                  if (createdContractId) {
                    const url = `/dashboard/clm/contract/${createdContractId}`;
                    console.log('Opening URL:', url);
                    window.open(url, '_blank');
                  } else {
                    console.warn('No contract ID available, navigating to contracts list');
                    window.open('/dashboard/clm/contract', '_blank');
                  }
                }}
                style={{
                  backgroundColor: '#7161F3',
                  borderColor: '#7161F3',
                  height: '36px',
                  fontSize: '14px',
                  cursor: 'pointer',
                  pointerEvents: 'auto'
                }}
              >
                View Contract
              </Button>
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onClose();
                }}
                style={{ height: '36px', cursor: 'pointer' }}
              >
                Close
              </Button>
            </SuccessActions>
          </SuccessMessage>
        ) : (
          <DrawerContainer>
            <PreviewContainer>
              <StickyHeader>
                <SectionTitle level={5}>Document Preview: {selectedDocument.name}</SectionTitle>
              </StickyHeader>
              <PreviewBox>
                {(() => {
                  const fileType = getFileType();
                  
                  if (fileType === 'pdf' && pdfUrl) {
                    return (
                      <PDFPreview
                        pdfUrl={pdfUrl}
                        open={isPreviewMode}
                        highlightText={highlightText}
                        highlightCoordinates={highlightCoordinates}
                      />
                    );
                  }
                  
                  if (fileType === 'docx' && docxUrl) {
                    return (
                      <DOCXPreview
                        docxUrl={docxUrl}
                        highlightText={highlightText}
                        highlightCoordinates={highlightCoordinates}
                        open={isPreviewMode}
                      />
                    );
                  }
                  
                  if (fileType === 'unknown') {
                    return (
                      <LoadingPreview>
                        <div style={{ textAlign: 'center', color: '#ff6b35' }}>
                          Unsupported file type. Only PDF and DOCX files are supported for preview.
                        </div>
                      </LoadingPreview>
                    );
                  }
                  
                  return (
                    <LoadingPreview>
                      <Spin tip={`Loading ${fileType.toUpperCase()}...`} spinning={true} />
                      <div style={{ marginTop: '16px' }}>Loading document preview...</div>
                    </LoadingPreview>
                  );
                })()}
              </PreviewBox>
            </PreviewContainer>

            <EditorContainer>
              <EditorHeader>
                <SectionTitle level={5}>Edit Metadata</SectionTitle>
                <Button
                  type="link"
                  icon={<EditOutlined />}
                  onClick={() => setIsEditing(!isEditing)}
                  style={{
                    padding: 0,
                    height: 'auto',
                    color: isEditing ? '#7161F3' : '#666'
                  }}
                >
                  {isEditing ? 'Save' : 'Edit'}
                </Button>
              </EditorHeader>

              <Form
                form={editForm}
                layout="vertical"
                onFinish={handleSaveEdit}
                disabled={isSubmitting}
                style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
              >
                <Collapse
                  defaultActiveKey={['metadata', 'clauses']}
                  expandIconPosition="right"
                  style={{ background: 'transparent', borderRadius: '8px' }}
                  ghost
                >
                  {/* Metadata Section */}
                  {editMessage.type === 'object' &&
                    editMessage.parsedPdf?.metadata &&
                    Object.keys(editMessage.parsedPdf.metadata).length > 0 && (
                      <StyledPanel
                        header={<span style={{ fontWeight: 600, color: '#333' }}>Metadata</span>}
                        key="metadata"
                      >
                        <div style={{ padding: '12px' }}>
                          {editMessage.parsedPdf.metadata &&
                            Object.entries(editMessage.parsedPdf.metadata)
                              .filter(
                                ([key]) =>
                                  key &&
                                  typeof key === 'string' &&
                                  ![
                                    'account_id',
                                    'accountid',
                                    'currency_id',
                                    'currencyid',
                                    'isactive',
                                    'status',
                                    'definition of confidential info',
                                    'definitionofconfidentialinfo',
                                  ].includes(key.toLowerCase().replace(/\s+/g, '')) &&
                                  !key.toLowerCase().includes('confidential')
                              )
                              .map(([key, value]: [string, any]) => {
                                const fieldKey = `metadata_${key}`;
                                const initialValue =
                                  value?.value ??
                                  (typeof value === 'string' || typeof value === 'boolean' ? value : '');

                                // Extract text and coordinates
                                const { text: textValue, coordinates } = extractTextWithCoords(initialValue);
                                const identifier = `metadata_${key}`;

                                return (
                                  <FieldContainer key={fieldKey}>
                                    <FieldLabel>{value?.label || capitalizeKey(key)}</FieldLabel>
                                    {isEditing ? (
                                      <GenericFormItem
                                        field={{
                                          cellClass: 'name-cell',
                                          name: fieldKey,
                                          type: FieldDataTypes.input,
                                          hide: false,
                                          isEditable: true,
                                          rules: [{ required: false, message: `Please enter ${value?.label}` }],
                                          isViewable: true,
                                          labelRenderer: <span style={{ fontSize: '14px' }}>Company Name</span>,
                                          pinned: 'left',
                                          onChange: (e: any) => {
                                            // Store the edited value directly in our state
                                            const newValue = e?.target?.value || e;
                                            setEditedValues((prev: any) => ({
                                              ...prev,
                                              [key]: newValue
                                            }));
                                            editForm.validateFields([fieldKey]).catch(() => {});
                                          },
                                          placeholder: `Enter ${value?.label}`,
                                          span: 24
                                        }}
                                        hideLabel
                                        input={{
                                          defaultValue: editedValues[key] || textValue
                                          // Remove onBlur and onPressEnter - don't exit edit mode automatically
                                        }}
                                      />
                                    ) : (
                                      <FieldValue
                                        isHighlighted={activeHighlight === identifier}
                                        onClick={() => handleHighlightText(textValue, identifier, coordinates)}
                                      >
                                        {editedValues[key] || textValue || 'N/A'}
                                      </FieldValue>
                                    )}
                                  </FieldContainer>
                                );
                              })}
                        </div>
                      </StyledPanel>
                    )}

                  {/* Clauses Section */}
                  {editMessage.type === 'object' &&
                    editMessage.parsedPdf?.clauses &&
                    Array.isArray(editMessage.parsedPdf.clauses) &&
                    editMessage.parsedPdf.clauses.length > 0 && (
                      <StyledPanel
                        header={<span style={{ fontWeight: 600, color: '#333' }}>Clauses</span>}
                        key="clauses"
                      >
                        <div style={{ padding: '12px' }}>
                          {editMessage.parsedPdf.clauses &&
                            Array.isArray(editMessage.parsedPdf.clauses) &&
                            editMessage.parsedPdf.clauses.map(
                              (clause: { clauseName: any; clauseText: any }, index: number) => {
                                const clauseTextIdentifier = `clause_${index}_text`;

                                // Extract text and coordinates for clause name and text
                                const { text: clauseNameText } = extractTextWithCoords(clause.clauseName);
                                const { text: clauseTextValue, coordinates: clauseTextCoords } = extractTextWithCoords(
                                  clause.clauseText
                                );

                                const displayClauseName = clauseNameText || `${index + 1}`;
                                const displayClauseText = clauseTextValue || 'N/A';

                                return (
                                  <FieldContainer key={index}>
                                    {/* Clause Header: "1. clause name" */}
                                    <ClauseNameDisplay>
                                      {index + 1}. {displayClauseName}
                                    </ClauseNameDisplay>

                                    {/* Clause Text - Clickable and highlightable */}
                                    <FieldValue
                                      isHighlighted={activeHighlight === clauseTextIdentifier}
                                      onClick={() =>
                                        handleHighlightText(clauseTextValue, clauseTextIdentifier, clauseTextCoords)
                                      }
                                      style={{
                                        marginTop: '4px',
                                        padding: '12px 16px',
                                        lineHeight: '1.6',
                                        fontSize: '14px'
                                      }}
                                    >
                                      {displayClauseText}
                                    </FieldValue>
                                  </FieldContainer>
                                );
                              }
                            )}
                        </div>
                      </StyledPanel>
                    )}
                </Collapse>
                <FlexGrow />
                <StickyFooter>
                  <Button onClick={onClose} style={{ borderRadius: '4px' }}>
                    Cancel
                  </Button>
                  <Button
                    type="primary"
                    onClick={handleCreateContract}
                    loading={isCreatingContract}
                    style={{ backgroundColor: '#7161F3', borderColor: '#7161F3', borderRadius: '4px' }}
                  >
                    Create Contract
                  </Button>
                </StickyFooter>
              </Form>
            </EditorContainer>
          </DrawerContainer>
        )
      ) : (
        <NoSelectionMsg>No document or message selected</NoSelectionMsg>
      )}
    </DrawerStyled>
  );
}
