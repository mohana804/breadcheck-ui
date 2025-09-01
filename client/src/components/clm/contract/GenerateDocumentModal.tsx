'use client';
import React, { useEffect, useState, MouseEvent } from 'react';

import { UploadOutlined } from '@ant-design/icons';
import { Flex, Button, Upload, message, Progress } from 'antd';
import { groupBy, isEmpty, lowerCase, map } from 'lodash';

import ErrorResult from '@/components/common/ErrorResult';
import Loading from '@/components/common/loading/Loading';
import CheckboxGroup from '@/components/custom/CheckboxGroup';
import Modal from '@/components/custom/Modal';
import Select from '@/components/custom/Select';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  usePostDocGenObjectMutation,
  useGetSelectOptionsQuery,
  useFilterTemplatesMutation,
  useGetDocGenObjectQuery
} from '@/redux/actions';
import clmAPI from '@/redux/actions/clmAPI';
import { IContract } from '@/types/clm';
import { classifyFileType } from '@/utils/commonUtils';

type Props = {
  contract?: IContract;
  open: boolean;
  // eslint-disable-next-line
  onCancel?: (event: MouseEvent<HTMLElement>, documentId?: string) => void; // Updated type
  entityId: string;
  templateType: 'Contract' | 'Quote';
  isModal?: boolean;
  isViewContract?: boolean;
  handleNextStep?: () => void;
  handleBackStep?: () => void;
  handleCancel?: () => void;
};

interface SelectOption {
  displayName: string;
  selectValue: string;
}

const GenerateDocumentModal: React.FC<Props> = ({
  contract,
  open,
  onCancel,
  entityId,
  templateType,
  isModal = true,
  isViewContract = false, // Default to false
  handleNextStep,
  handleBackStep,
  handleCancel
}) => {
  const dispatch = useAppDispatch();

  const [generateDocSelections, setGenerateDocSelections] = useState<string[]>(contract?.type ? [contract.type] : []);
  const [generateDocByType, setGenerateDocByType] = useState<Record<string, string>>({});
  const [templatesByType, setTemplatesByType] = useState<Record<string, any>>({});
  const [generateTemplatesByType, setGenerateTemplatesByType] = useState<Record<string, any>>({});
  const [fileList, setFileList] = useState<any[]>([]);
  const [process, setProcess] = useState<number>(0);
  const [isDocumentUploaded, setIsDocumentUploaded] = useState<boolean>(false); // New state to track upload

  const [generatePdfDoc, { isLoading: isPdfLoading = false }] = usePostDocGenObjectMutation();
  const [generateWordDocForContract, { isLoading: isWordDocLoading = false }] = usePostDocGenObjectMutation();
  const [uploadDoc, { isLoading: isUploadLoading }] = usePostDocGenObjectMutation();
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [filterTemplate, { isLoading: isTemplatesLoading, isError, error: filterError }] = useFilterTemplatesMutation();
  const agreementsByContractIdQuery = useGetDocGenObjectQuery(
    {
      pathName: `${ApiPathNames.DocGen.agreement_by_contract}/${contract?.id}`
    },
    { skip: !contract?.id, refetchOnMountOrArgChange: true }
  );

  useEffect(() => {
    console.log('GenerateDocumentModal contract.CounterpartyPaper:', contract?.counterpartyPaper);
  }, [contract]);

  useEffect(() => {
    (async () => {
      const res: any = await filterTemplate({
        type: 'contractTemplates',
        filter: { filter: { entityType: templateType } },
        page: 0,
        size: 999
      });
      if (res.data) {
        const mapped = map(res?.data?.results, (e) => {
          return { templateType: e?.type, label: e?.name, value: e?.id };
        });
        const grouped = groupBy(mapped, 'templateType');
        setTemplatesByType(grouped);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterTemplate, templateType]);

  const onChangeGenerateDoc = async (list: string[]) => {
    // Prevent changes when document is uploaded
    if (isDocumentUploaded) {
      return;
    }
    setGenerateDocSelections(list);
  };

  const onSelectGenerateDocType = (type: string, genarateDoc: string) => {
    // Prevent changes when document is uploaded
    if (isDocumentUploaded) {
      return;
    }
    setGenerateDocByType({ ...generateDocByType, [genarateDoc]: type });
  };

  const onChangeTemplates = (val: any, genarateDoc: string) => {
    // Prevent changes when document is uploaded
    if (isDocumentUploaded) {
      return;
    }
    setGenerateTemplatesByType({ ...generateTemplatesByType, [genarateDoc]: val });
  };

  const handleUpload = async (file: File) => {
    if (!contract?.counterpartyPaper) {
      message.error('Upload is disabled because CounterpartyPaper is false.');
      return false;
    }

    setProcess(25); // Start upload progress

    // Clean file name by removing extension and any date suffix
    const cleanFileName = file.name.replace(/\.[^/.]+$/, '').replace(/-\d{4}-\d{2}-\d{2}.*$/, '');
    // Determine the extension based on fileType
    const fileType = classifyFileType(file.type || 'docx');
    const extension = fileType === 'pdf' ? '.pdf' : '.docx';

    const contractAgreement = JSON.stringify({
      documentType: cleanFileName, // Use cleaned file name
      templateType: cleanFileName, // Use cleaned file name
      templateName: cleanFileName, // Use cleaned file name
      contractId: entityId,
      fileType: fileType,
      name: cleanFileName // Include clean file name in payload
    });

    const formData = new FormData();
    formData.append('file', file);
    formData.append('contractAgreement', contractAgreement);

    try {
      setProcess(50); // Update progress
      const response: any = await uploadDoc({
        pathName: ApiPathNames.DocGen.update_agreement,
        requestBody: formData
      });

      if (response?.error) {
        dispatchResponseMessage({
          response,
          entity: 'Contract Document',
          messageType: 'error',
          errorMessage: response?.error?.data?.error || 'Document Upload failed'
        });
        setProcess(0);
      } else {
        // Clean response name by removing timestamp and preserve correct extension
        const responseBaseName = response?.data?.data?.name
          ? response.data.data.name.replace(/[._-]?[\d]+[._-]?[^/.]*$/, '')
          : cleanFileName;
        const responseName = `${responseBaseName}${extension}`;
        dispatchResponseMessage({
          response,
          entity: 'Contract Document',
          messageType: 'success',
          successMessage: `${responseName} uploaded successfully.`
        });
        setFileList([{ ...file, name: responseName }]);
        setIsDocumentUploaded(true); // Set upload state to true
        // Clear generate doc selections when document is uploaded
        setGenerateDocSelections([]);
        setGenerateDocByType({});
        setGenerateTemplatesByType({});
        await agreementsByContractIdQuery.refetch();
        setProcess(0);
      }
    } catch (error) {
      // dispatchResponseMessage({
      //   response: '',
      //   entity: 'Contract Document',
      //   messageType: 'error',
      //   errorMessage: <>{`${file.name} file upload failed.`}</>
      // });
      setProcess(0);
    }

    return false;
  };

  const uploadProps = {
    name: 'file',
    fileList,
    showUploadList: false,
    accept: '.doc,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword',
    beforeUpload: (file: File) => {
      if (!contract?.counterpartyPaper) {
        message.error('Upload is disabled because CounterpartyPaper is false.');
        return false;
      }

      // Validate file type for Word documents only
      const allowedTypes = [
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
        'application/msword' // .doc
      ];
      const allowedExtensions = ['.doc', '.docx'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));

      if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        message.error('Only Word document files (.doc, .docx) are allowed.');
        return false;
      }

      return handleUpload(file);
    },
    onRemove: () => {
      setFileList([]);
      setIsDocumentUploaded(false); // Re-enable generate options when file is removed
    },
    disabled: !contract?.counterpartyPaper
  };

  const handleGenerateDoc = async () => {
    // If document is uploaded, skip generation and proceed to next step
    if (isDocumentUploaded) {
      handleNextStep?.();
      return;
    }

    const arrPdf = Object.keys(generateDocByType).filter(
      (key) => generateDocByType[key] === 'pdf' && generateDocSelections.includes(key)
    );
    const arrWord = Object.keys(generateDocByType).filter(
      (key) => generateDocByType[key] === 'docx' && generateDocSelections.includes(key)
    );

    let response = null;
    let documentId: string | undefined;

    if (!isEmpty(arrPdf) && !isEmpty(Object.keys(generateDocByType))) {
      response = await generatePdfDoc({
        pathName: ApiPathNames.DocGen.pdf,
        requestBody: {
          recordData: { id: entityId, contractTypes: Object.keys(generateDocByType) },
          recordType: templateType
        }
      });
    } else if (!isEmpty(arrWord)) {
      const wordIds = map(arrWord, (i) => generateTemplatesByType[i]);
      if (!isEmpty(wordIds)) {
        response = await generateWordDocForContract({
          pathName: ApiPathNames.DocGen.word,
          requestBody: {
            recordData: { id: entityId, templateIds: wordIds },
            recordType: templateType
          }
        });
      }
    } else {
      handleNextStep?.();
      return;
    }

    if (response) {
      const isSuccess = dispatchResponseMessage({
        response,
        entity: templateType,
        messageType: 'success',
        name: '',
        successMessage: 'Document generated successfully'
      });

      if (isSuccess) {
        // Try multiple ways to extract document_id from response
        let extractedDocumentId = null;

        console.log('Full response for document ID extraction:', response);

        // Method 1: Array response with id in first element
        if ('data' in response && Array.isArray(response.data) && response.data.length > 0) {
          extractedDocumentId = response.data[0]?.id || response.data[0]?.documentId;
        }
        // Method 2: Direct data object with id
        else if ('data' in response && response.data && typeof response.data === 'object') {
          extractedDocumentId = (response.data as any)?.id || (response.data as any)?.documentId;
        }
        // Method 3: Response directly has id (cast to any to access properties safely)
        else if ((response as any)?.id || (response as any)?.documentId) {
          extractedDocumentId = (response as any).id || (response as any).documentId;
        }

        documentId = extractedDocumentId;

        if (documentId) {
          await agreementsByContractIdQuery.refetch();
          await dispatch(
            clmAPI.endpoints.getClmObject.initiate(
              { pathName: `${ApiPathNames.Clm.clauses_by_entityId}${contract?.id}` },
              { forceRefetch: true }
            )
          );
          clearContextAndClose(documentId);
          handleNextStep?.();
        } else {
          // Document generation was successful but we don't have a document ID
          // This might be expected for some document types, so just proceed
          console.warn('Document ID not found in response, but generation was successful:', response);
          await agreementsByContractIdQuery.refetch();
          clearContextAndClose();
          handleNextStep?.();
        }
      }
    }
  };
  const clearContextAndClose = (documentId?: string) => {
    setGenerateDocByType({});
    setTemplatesByType({});
    setGenerateDocSelections([]);
    setGenerateTemplatesByType({});
    setFileList([]);
    setProcess(0);
    setIsDocumentUploaded(false); // Reset upload state
    onCancel?.({} as MouseEvent<HTMLElement>, documentId);
  };

  const handleSaveAndExit = () => {
    clearContextAndClose();
    handleCancel?.();
  };

  const getFilteredOptions = (): SelectOption[] => {
    const options = selectOptionsQuery.data?.[`${lowerCase(templateType)}_type`] as SelectOption[] | undefined;
    if (templateType === 'Contract' && contract?.type) {
      return options?.filter((op) => op.selectValue === contract.type) || [];
    }
    return options || [];
  };

  const getDocumentTypeOptions = () => {
    // Remove PDF from dropdown only in contract create mode
    // Contract create mode: isModal=false (used in FormModal.tsx contract creation steps)
    const isContractCreateMode = !isModal;

    if (isContractCreateMode) {
      // Contract create mode - show only Word
      return [{ label: 'Word', value: 'docx' }];
    }

    // All other cases (detail view, quote generation, etc.) - show both
    return [
      { label: 'Pdf', value: 'pdf' },
      { label: 'Word', value: 'docx' }
    ];
  };

  const renderContent = () => {
    const contractOption =
      templateType === 'Contract' && contract?.type
        ? getFilteredOptions().find((op) => op.selectValue === contract.type)
        : null;

    return (
      <div>
        {(isPdfLoading || isWordDocLoading || isTemplatesLoading || isUploadLoading) && <Loading />}
        {!!isError && (
          <ErrorResult error={JSON.stringify(filterError)} errorMessage="Error while fetching Templates data!" />
        )}
        <Flex align="center" justify="space-between" className="mr-2 mb-2">
          <Text className="w-[37%]">Template and Doc</Text>
          <Text className="w-[20%] ml-5 text-left">Type</Text>
          <Flex className="w-[40%] text-left" justify="space-between" align="center">
            <Text>Templates</Text>
            <Flex vertical gap={8} align="flex-end">
              <Upload {...uploadProps}>
                {process > 0 ? (
                  <Flex vertical gap={12} className="items-center">
                    <Text level={2}>Uploading...</Text>
                    <Progress percent={process} status="active" style={{ width: '80%' }} />
                  </Flex>
                ) : (
                  <Button type="default" icon={<UploadOutlined />} disabled={!contract?.counterpartyPaper}>
                    Upload Document
                  </Button>
                )}
              </Upload>
              {fileList.length > 0 && (
                <Text level={2} style={{ color: '#595959' }}>
                  Document Type: {fileList[0]?.name.split('.')[0]}
                </Text>
              )}
            </Flex>
          </Flex>
        </Flex>

        <div style={{ maxHeight: 'calc(100vh - 270px)', overflowY: 'auto' }}>
          {templateType === 'Contract' && contractOption ? (
            <Flex align="center" className="items-center flex mb-4">
              <span className="w-[37%]" style={{ opacity: isDocumentUploaded ? 0.5 : 1 }}>
                {contractOption.displayName}
              </span>
              <Select
                className="w-[20%] m-[.5rem]"
                defaultValue={generateDocByType[contractOption.selectValue]}
                onChange={(val) => onSelectGenerateDocType(val, contractOption.selectValue)}
                options={getDocumentTypeOptions()}
                placeholder="Select a Type"
                disabled={isDocumentUploaded} // Disable when document is uploaded
              />
              <Select
                allowClear
                className="w-[40%]"
                disabled={generateDocByType[contractOption.selectValue] === 'pdf' || isDocumentUploaded} // Disable when document is uploaded
                onChange={(val) => onChangeTemplates(val, contractOption.selectValue)}
                options={templatesByType?.[contractOption.selectValue] ?? []}
                placeholder="Select a Template"
              />
            </Flex>
          ) : (
            <div style={{ opacity: isDocumentUploaded ? 0.5 : 1 }}>
              <CheckboxGroup
                value={generateDocSelections}
                onChange={onChangeGenerateDoc}
                className="w-full flex-col [&_label>span:nth-child(2)]:flex-1"
                disabled={isDocumentUploaded} // Disable checkbox group when document is uploaded
                options={map(getFilteredOptions(), (op) => ({
                  label: (
                    <Flex align="center" className="items-center flex">
                      <span className="w-[37%]">{op.displayName}</span>
                      <Select
                        className="w-[20%] m-[.5rem]"
                        defaultValue={generateDocByType[op.selectValue]}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onChange={(val) => onSelectGenerateDocType(val, op.selectValue)}
                        options={getDocumentTypeOptions()}
                        placeholder="Select a Type"
                        disabled={isDocumentUploaded} // Disable when document is uploaded
                      />
                      <Select
                        allowClear
                        className="w-[40%]"
                        disabled={generateDocByType[op.selectValue] === 'pdf' || isDocumentUploaded} // Disable when document is uploaded
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        options={templatesByType?.[op.selectValue] ?? []}
                        onChange={(val) => onChangeTemplates(val, op.selectValue)}
                        placeholder="Select a Template"
                      />
                    </Flex>
                  ),
                  value: op.selectValue,
                  disabled: isDocumentUploaded // Disable individual options when document is uploaded
                }))}
              />
            </div>
          )}
        </div>

        <div className="mt-4 w-full flex justify-between items-center">
          {/* Back button on the left side */}
          {isModal ? null : (
            <Button onClick={handleBackStep} type="default">
              Back
            </Button>
          )}
          {/* Buttons aligned to the right */}
          <Flex justify="flex-end" gap="small" className="w-full">
            {isModal ? (
              <>
                <Button onClick={() => clearContextAndClose()} type="default">
                  Cancel
                </Button>
                {isViewContract && (
                  <Button onClick={handleSaveAndExit} type="default">
                    Save and Exit
                  </Button>
                )}
                <Button
                  onClick={handleGenerateDoc}
                  type="primary"
                  disabled={isEmpty(generateDocSelections) && !isDocumentUploaded} // Enable when document is uploaded OR selections are made
                >
                  Submit
                </Button>
              </>
            ) : (
              <>
                <Button onClick={handleCancel} type="default">
                  Cancel
                </Button>
                {!isViewContract && (
                  <Button onClick={handleSaveAndExit} type="default">
                    Save and Exit
                  </Button>
                )}
                <Button
                  onClick={handleGenerateDoc}
                  type="primary"
                  disabled={isEmpty(generateDocSelections) && !isDocumentUploaded} // Enable when document is uploaded OR selections are made
                >
                  Next
                </Button>
              </>
            )}
          </Flex>
        </div>
      </div>
    );
  };

  return (
    <>
      {isModal ? (
        <Modal
          maskClosable={false}
          open={open}
          title="Generate Document"
          footer={null}
          onCancel={() => clearContextAndClose()}
          width={700}
        >
          {renderContent()}
        </Modal>
      ) : (
        renderContent()
      )}
    </>
  );
};

export default GenerateDocumentModal;
