import React, { useEffect, useState, useRef } from 'react';

import { Button, Divider, Flex, Progress, theme, Upload, UploadProps } from 'antd';
import { RcFile } from 'antd/es/upload/interface';
import { map } from 'lodash';
import Image from 'next/image';

import Modal from '@/components/custom/Modal';
import Select from '@/components/custom/Select';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetSelectOptionsQuery, usePostDocGenObjectMutation } from '@/redux/actions';
import { usePostPrepareDataMutation } from '@/redux/actions/clauseGenerationAPI';
import { IContract } from '@/types/clm';
import { IQuote } from '@/types/cpq/quote';
import { classifyFileType } from '@/utils/commonUtils';

const UploadDocumentModal: React.FC<{
  open: boolean;
  objectData: IContract | IQuote;
  type: string;
  onCancel: () => any;
  // eslint-disable-next-line
  refetch: (documentId?: string) => any; // Updated to accept documentId
}> = ({ open, objectData, type, refetch, onCancel }) => {
  const { token } = theme.useToken();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [process, setProcess] = useState(0);
  const [documentTypeOptions, setDocumentTypeOptions] = useState<any>([]);
  const [documentType, setDocumentType] = useState('Generated');
  const [isUploading, setIsUploading] = useState(false); // Add state to track upload status

  const [uploadDoc, { isLoading: uploading }] = usePostDocGenObjectMutation();
  const [postPrepareData] = usePostPrepareDataMutation();
  const selectionsQuery: any = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (selectionsQuery?.data) {
      setDocumentTypeOptions(
        map(selectionsQuery.data?.['document_type'], (i) => ({ label: i?.displayName, value: i?.displayName }))
      );
    }
  }, [selectionsQuery.data]);

  const validExtensions = ['pdf', 'docx', 'xls', 'json', 'csv'];

  // Function to trigger prepare-data API
  const triggerPrepareData = async (documentId: string, contractId: string) => {
    try {
      await postPrepareData({ contractId, document_id: documentId }).unwrap();
      console.log(`Prepare data triggered for contractId: ${contractId}, documentId: ${documentId}`);
    } catch (error) {
      console.error('Prepare data error:', error);
      // Don't show error message to user as this is a background process
    }
  };

  // eslint-disable-next-line no-unused-vars
  const uploadProps2: UploadProps = {
    accept: '.pdf,.docx,.xls,.json,.csv',
    showUploadList: false,
    onChange: async (info) => {
      const { status, originFileObj } = info.file;

      // Validate file extension
      const fileExtension = originFileObj?.name.split('.').pop()?.toLowerCase();
      if (fileExtension && !validExtensions.includes(fileExtension)) {
        dispatchResponseMessage({
          response: '',
          entity: 'Contract Document',
          messageType: 'error',
          errorMessage: <>`Invalid file type. Only .pdf, .docx, .xls, .json, and .csv are allowed.`</>
        });
        return;
      }

      if (status === 'uploading' && !uploading) {
        setProcess(25);
        setIsUploading(true); // Set uploading state to true
      }

      if (status === 'done' && originFileObj) {
        // console.log(info);
        setProcess(50);
        const agreement = JSON.stringify({
          documentType,
          templateType: 'SUPPORTING_DOCUMENT',
          templateName: documentType,
          ...(type === 'Contract' && { contractId: objectData.id }),
          ...(type === 'Quote' && { quoteId: objectData.id }),
          fileType: classifyFileType(info.file.type || 'docx')
        });
        const formData = new FormData();
        formData.append('file', originFileObj);
        // formData.append('templateType', 'SUPPORTING_DOCUMENT');
        // formData.append('templateName', 'SUPPORTING_DOCUMENT');
        // formData.append('contractId', contract.id);
        // formData.append('fileType', classifyFileType(info.file.type || 'docx'));
        formData.append('contractAgreement', agreement);
        // console.log(formData);

        const response: any = await uploadDoc({
          pathName: ApiPathNames.DocGen.update_agreement,
          requestBody: formData,
          hasOriginalFileName: true
        });

        if (response?.error) {
          dispatchResponseMessage({
            response,
            entity: `${type} Document`,
            messageType: 'error',
            errorMessage: response?.error?.data?.error || 'Document Upload failed'
          });
        } else {
          const uploadedDocumentId = response?.data?.data?.id;

          dispatchResponseMessage({
            response,
            entity: 'Contract Document',
            messageType: 'success',
            successMessage: `${response?.data?.data?.name || 'Document'} uploaded successfully.`
          });

          // Trigger prepare-data API after successful upload
          if (uploadedDocumentId && type === 'Contract') {
            await triggerPrepareData(uploadedDocumentId, objectData.id);
          }

          refetch(uploadedDocumentId);
          setProcess(0);
          setIsUploading(false); // Reset uploading state
          onCancel();
        }
      } else if (status === 'error') {
        setIsUploading(false); // Reset uploading state on error
        dispatchResponseMessage({
          response: '',
          entity: 'Contract Document',
          messageType: 'error',
          name: '',
          errorMessage: <>{`${info.file.name} file upload failed.`}</>
        });
      }
    }
  };

  const handleMyDeviceImport = () => {
    if (fileInputRef.current) {
      //   fileInputRef.current.click();
    }
  };

  const handleBoxImport = () => {
    console.log('Import from Box');
  };

  const handleDropboxImport = () => {
    console.log('Import from Dropbox');
  };

  const handleOneDriveImport = () => {
    console.log('Import from OneDrive');
  };

  const handleGoogleDriveImport = () => {
    console.log('Import from Google Drive');
  };

  return (
    <Modal open={open} width={1000} title="Upload Document" footer={null} onCancel={onCancel} maskClosable={false}>
      <div className="mb-5">
        <div className="mb-2">
          <Text level={2}>Document Type</Text>
        </div>
        <Select
          size="small"
          value={documentType}
          onChange={(val) => setDocumentType(val)}
          className={`mb-2 transition-all duration-300 ${isUploading ? 'w-[80px]' : 'w-[120px]'}`} // Dynamic width with smooth transition
          placeholder="Select Document Type"
          options={documentTypeOptions}
          disabled={isUploading}
          style={{
            height: 32,
            fontSize: '14px'
          }}
          dropdownStyle={{
            maxHeight: 200,
            overflow: 'auto'
          }}
          popupClassName="compact-dropdown"
        />
      </div>
      <Flex vertical className="items-center gap-2 w-full">
        <Upload.Dragger
          className="w-full h-[300px] p-0"
          style={{ border: `1px dashed ${token.colorPrimary}`, background: 'transparent' }}
          {...uploadProps2}
        >
          {process > 0 ? (
            <Flex vertical gap={12} className="size-full items-center justify-center">
              <Text level={2}>Uploading...</Text>
              <Progress percent={process} status="active" style={{ width: '80%' }} />
            </Flex>
          ) : (
            <Flex vertical className="w-full items-center rounded-lg gap-3">
              <Image alt="text-input" src={'/icons/upload.svg'} width={42} height={42} />
              <Text level={2} className="mt-3">
                Drag your file(s) to start uploading
              </Text>
              <Divider style={{ borderColor: token.colorBorder, minWidth: 200, width: 200 }}>Or</Divider>
              <Button>Browse files</Button>
              <Flex gap={40} className="mt-3">
                <Flex vertical align="center" gap={4} onClick={handleMyDeviceImport} style={{ cursor: 'pointer' }}>
                  <Image alt="my-device" src="/logos/upload-file-svgrepo-com.svg" width={20} height={20} />
                  <Text level={4} style={{ fontSize: '12px' }}>
                    My Device
                  </Text>
                </Flex>
                <Flex vertical align="center" gap={4} onClick={handleBoxImport} style={{ cursor: 'pointer' }}>
                  <Image alt="box" src="/logos/box.svg" width={20} height={20} />
                  <Text level={4} style={{ fontSize: '12px' }}>
                    Box
                  </Text>
                </Flex>
                <Flex vertical align="center" gap={4} onClick={handleDropboxImport} style={{ cursor: 'pointer' }}>
                  <Image alt="dropbox" src="/logos/dropbox-1.svg" width={20} height={20} />
                  <Text level={4} style={{ fontSize: '12px' }}>
                    Dropbox
                  </Text>
                </Flex>
                <Flex vertical align="center" gap={4} onClick={handleOneDriveImport} style={{ cursor: 'pointer' }}>
                  <Image alt="onedrive" src="/logos/OneDrive-Logo.wine.svg" width={20} height={20} />
                  <Text level={4} style={{ fontSize: '12px' }}>
                    OneDrive
                  </Text>
                </Flex>
                <Flex vertical align="center" gap={4} onClick={handleGoogleDriveImport} style={{ cursor: 'pointer' }}>
                  <Image alt="google-drive" src="/logos/Google_Drive_Logo.svg" width={20} height={20} />
                  <Text level={4} style={{ fontSize: '12px' }}>
                    Google Drive
                  </Text>
                </Flex>
              </Flex>
            </Flex>
          )}
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            accept=".pdf,.docx,.xls,.json,.csv"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const fileExtension = file.name.split('.').pop()?.toLowerCase();
                if (fileExtension && !validExtensions.includes(fileExtension)) {
                  dispatchResponseMessage({
                    response: '',
                    entity: 'Contract Document',
                    messageType: 'error',
                    errorMessage: <>`Invalid file type. Only .pdf, .docx, .xls, .json, and .csv are allowed.`</>
                  });
                  return;
                }
                const uniqueId = `rc-upload-${Date.now()}`;
                const rcFile = {
                  ...file,
                  lastModifiedDate: new Date(file.lastModified),
                  uid: uniqueId
                } as RcFile;
                uploadProps2.onChange?.({
                  file: {
                    status: 'uploading',
                    originFileObj: rcFile,
                    uid: uniqueId,
                    name: file.name
                  },
                  fileList: []
                });
              }
            }}
          />
        </Upload.Dragger>
        <Text level={2} style={{ color: token.colorTextLabel }}>
          Supports .docx, .pdf, .xls, .json and .csv files.
        </Text>
      </Flex>
    </Modal>
  );
};

export default UploadDocumentModal;
