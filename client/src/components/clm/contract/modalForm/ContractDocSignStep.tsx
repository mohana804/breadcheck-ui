import React from 'react';

import { StarOutlined, DeleteOutlined } from '@ant-design/icons';
import { Button, message, Modal } from 'antd';
import axios from 'axios';
import { renderAsync } from 'docx-preview';
import Image from 'next/image';

import ErrorResult from '@/components/common/ErrorResult';
import { getDocumentsMetadata } from '@/components/common/metadata/pricing';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { useGetDocGenObjectQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IContract } from '@/types/clm';
import { Mode } from '@/types/modal';
import { getLocalStorage } from '@/utils/localStorage';
import eSignIcon from '@public/icons/e-sign.svg';
import inlineEditIcon from '@public/icons/inline-edit.svg';

import ContractSummaryChatbot from '../ContractSummaryQnAModal';
import InlineEditModal from '../InlineEditModal';
import PreviewFileModal from '../PreviewFileModal';
import UploadDocumentModal from '../UploadDocumentModal';

const docGen_uri = process.env.NEXT_PUBLIC_DOCGEN_URI;

type Props = {
  contract: IContract;
};
const ContractDocSignStep: React.FC<Props> = ({ contract }) => {
  const bodyRef = React.useRef(null);
  const styleRef = React.useRef(null);
  // STATES
  const [docRows, setDocRows] = React.useState<any[]>([]);
  const [fileData, setFileData] = React.useState<any>(undefined);
  const [modalState, setModalState] = React.useState<{ entity: string; mode: Mode; data?: any }>();
  const [loading, setLoading] = React.useState(false);
  const [chatbotModal, setChatbotModal] = React.useState<{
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

  // QUERIES
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const agreementsByContractIdQuery = useGetDocGenObjectQuery(
    { pathName: `${ApiPathNames.DocGen.agreement_by_contract}/${contract.id}` },
    { refetchOnMountOrArgChange: true }
  );

  // EFFECTS
  React.useEffect(() => {
    if (fileData !== undefined)
      setModalState({ entity: fileData.tab || ClmRenderType.Preview, data: fileData, mode: Mode.Edit });
  }, [fileData]);

  React.useEffect(() => {
    if (agreementsByContractIdQuery.data) {
      setDocRows(agreementsByContractIdQuery.data);
      const document = agreementsByContractIdQuery.data[0];
      if (document) {
        setChatbotModal((prev) => ({
          ...prev,
          documentId: document.id,
          contractName: contract.name || '',
          fileType: document.fileType || 'pdf',
          chatbotType: prev.chatbotType || 'summary'
        }));
      }
    }
  }, [agreementsByContractIdQuery, contract.name]);

  // METHODS
  const renderDocx = async (
    arrayBuffer: any,
    bodyRef: any,
    styleRef: any,
    fileName: string,
    documentId: string,
    tab: ClmRenderType,
    file: any
  ) => {
    try {
      if (!bodyRef.current) {
        bodyRef.current = document.createElement('div');
      }
      if (!styleRef.current) {
        styleRef.current = document.createElement('div');
      }

      await renderAsync(arrayBuffer, bodyRef.current, styleRef.current, {
        className: 'docx',
        inWrapper: false,
        renderChanges: true
      });

      const content = bodyRef.current.innerHTML;

      const fullHtml = `${content}`;

      setFileData({ documentId, contractId: contract.id, fileName, html: fullHtml, tab, fileInfo: file });
    } catch (error) {
      console.error(error);
    }
  };

  const getHTMLFile = async (id: string, tab: ClmRenderType, file: any) => {
    if (tab === ClmRenderType.Preview) {
      try {
        const token = getLocalStorage('accessToken');
        axios({
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          method: 'GET',
          responseType: 'blob',
          url: `${docGen_uri}/download-agreement/${id}`
        }).then(async (response: any) => {
          if (file.fileType === 'docx')
            await Promise.all([renderDocx(response.data, bodyRef, styleRef, file?.name, id, tab, file)]);
          else {
            const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
            const fileUrl = URL.createObjectURL(pdfBlob);
            setModalState({
              entity: ClmRenderType.Preview,
              data: { documentId: id, contractId: contract.id, fileName: file?.name, url: fileUrl },
              mode: Mode.Edit
            });
          }
        });
      } catch (error: any) {
        console.log('error', error.message);
      }
    } else if (tab === ClmRenderType.InlineEdit) {
      try {
        const token = getLocalStorage('accessToken');
        axios({
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          method: 'GET',
          responseType: 'blob',
          url: `${docGen_uri}/download-agreement/${id}`
        }).then(async (response: any) => {
          if (file.fileType === 'docx')
            await Promise.all([renderDocx(response.data, bodyRef, styleRef, file?.name, id, tab, file)]);
          else {
            const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
            const fileUrl = URL.createObjectURL(pdfBlob);
            setModalState({
              entity: ClmRenderType.InlineEdit,
              data: { documentId: id, contractId: contract.id, fileName: file?.name, url: fileUrl, fileInfo: file },
              mode: Mode.Edit
            });
          }
        });
      } catch (error: any) {
        console.log('error', error.message);
      }
    }
  };

  const handlePreviewFile = async (id: string, tab: ClmRenderType) => {
    const foundFile = docRows.find((item) => item.id === id);
    console.log({ foundFile });

    if (foundFile) {
      getHTMLFile(id, tab, foundFile);
    }
    return;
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
      link.setAttribute('download', `${rowData?.name}`);
      document.body.appendChild(link);
      link.click();
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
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

  const handleOpenChatbot = (chatbotType: 'summary' | 'clauses' | 'risks' | 'qna' | 'translate' | 'reminder') => {
    if (docRows.length > 0) {
      const document = docRows[0];
      setChatbotModal({
        open: true,
        documentId: document.id,
        contractName: contract?.name || '',
        fileType: document.fileType || 'pdf',
        autoStartAnalysis: true,
        chatbotType
      });
    } else {
      console.warn('No documents available to open chatbot');
    }
  };

  const handleRefetchAgreements = () => {
    agreementsByContractIdQuery.refetch();
  };

  const handleCloseModal = () => {
    setModalState(undefined);
    setFileData(undefined);
  };

  const commonProps = (entity: string) => ({
    mode: modalState?.mode,
    open: !!modalState && modalState.mode !== Mode.Delete && modalState.entity === entity,
    editedData: modalState?.data,
    onClose: handleCloseModal,
    onRefetchData: handleRefetchAgreements
  });
  return (
    <div key="Notes and Document" className="h-[400px]">
      {agreementsByContractIdQuery.isError && (
        <ErrorResult
          error={JSON.stringify(agreementsByContractIdQuery.error)}
          errorMessage="Error while fetching data!"
        />
      )}
      {agreementsByContractIdQuery.isSuccess && (
        <Table
          loading={agreementsByContractIdQuery.isLoading || loading}
          table={{
            columnDefs: mapTableColumns({
              fields: getDocumentsMetadata(handleDownload),
              selectionMap: selectOptionsQuery?.data,
              customActions: (data: any) => {
                const restrictedDocumentStatuses = ['Draft', 'Rejected'];
                const isDocumentRestricted = restrictedDocumentStatuses.some(
                  (status) => status.toLowerCase() === data?.status?.toLowerCase()
                );

                return [
                  ...(data?.fileType === 'docx'
                    ? [
                        {
                          tooltipProps: {
                            title: 'Edit Document'
                          },
                          buttonProps: {
                            icon: <Image src={inlineEditIcon} alt="inline-edit" />,
                            onClick: () => handlePreviewFile(data.id, ClmRenderType.InlineEdit)
                          }
                        }
                      ]
                    : []),
                  ...(data?.fileType === 'docx' || data?.fileType === 'pdf'
                    ? [
                        {
                          tooltipProps: { title: 'Summary' },
                          buttonProps: {
                            icon: <StarOutlined />,
                            onClick: () => handleOpenChatbot('summary'),
                            disabled: isDocumentRestricted,
                            'aria-label': 'View document summary'
                          }
                        }
                      ]
                    : []),
                  ...(data?.fileType === 'docx' || data?.fileType === 'pdf'
                    ? [
                        {
                          tooltipProps: {
                            title: 'E-Sign'
                          },
                          buttonProps: {
                            icon: <Image src={eSignIcon} alt="e-sign" />,
                            onClick: () => handlePreviewFile(data.id, ClmRenderType.Preview),
                            disabled: data?.status !== 'Pending Review'
                          }
                        }
                      ]
                    : []),
                  {
                    tooltipProps: { title: 'Delete' },
                    buttonProps: {
                      icon: <DeleteOutlined />,
                      onClick: () => handleDeleteDocument(data)
                    }
                  }
                ];
              }
            }),
            rowData: docRows
          }}
          tableActionsProps={{
            hiddenDropdown: true,
            rightActions: (
              <Button onClick={() => setModalState({ entity: 'uploadDoc', mode: Mode.Edit })}>Upload</Button>
            )
          }}
        />
      )}

      {/* Contract Summary Chatbot Modal */}
      {contract && (
        <ContractSummaryChatbot
          open={chatbotModal.open}
          contractId={contract.id}
          documentId={chatbotModal.documentId}
          contractName={chatbotModal.contractName}
          fileType={chatbotModal.fileType}
          autoStartAnalysis={chatbotModal.autoStartAnalysis}
          chatbotType={chatbotModal.chatbotType}
          onCancel={() => setChatbotModal({ ...chatbotModal, open: false })}
        />
      )}

      {modalState && (
        <>
          <InlineEditModal
            key={'Modal-inline-edit'}
            {...commonProps(ClmRenderType.InlineEdit)}
            agreements={agreementsByContractIdQuery?.data}
          />
          <PreviewFileModal key={'Modal-preview-file'} {...commonProps(ClmRenderType.Preview)} />
          <UploadDocumentModal
            open={modalState.entity === 'uploadDoc'}
            type="Contract"
            objectData={contract}
            refetch={handleRefetchAgreements}
            onCancel={handleCloseModal}
          />
        </>
      )}
    </div>
  );
};

export default ContractDocSignStep;
