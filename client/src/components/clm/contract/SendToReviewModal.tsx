import React, { useEffect, useState } from 'react';

import { CaretDownFilled, CaretUpFilled, CloseOutlined, PaperClipOutlined } from '@ant-design/icons';
import { Button, Checkbox, Flex, Form, SelectProps, Tag, theme, Tooltip, UploadFile } from 'antd';
import { find, isArray, isEmpty, map, omit } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import Empty from '@/components/custom/Empty';
import Modal from '@/components/custom/Modal';
import Select from '@/components/custom/Select';
import { Text } from '@/components/custom/Typography';
import { fileIcon } from '@/components/qPilot/helper';
import { FileItem } from '@/components/qPilot/QPilotItemList';
import { ApiPathNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllRbacObjectsQuery,
  useGetCrmRelatedEntitiesQuery,
  useGetDocGenObjectQuery,
  usePostClmObjectMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { classifyFileType, formatFileSize } from '@/utils/commonUtils';
import { getLocalStorage } from '@/utils/localStorage';

type Props = {
  contract: any;
  open: boolean;
  onCancel?: () => any;
  isModal?: boolean;
  handleNextStep?: () => any;
  handleBackStep?: () => any;
  handleCancel?: () => any;
  handlePreviewFile?: (id: string, tab: ClmRenderType) => void; // eslint-disable-line
};

const SendToReviewModal: React.FC<Props> = ({
  contract,
  open,
  onCancel,
  isModal = true,
  handleNextStep,
  handleBackStep,
  handleCancel: handleCancelContractModal,
  handlePreviewFile
}) => {
  const { token } = theme.useToken();
  const [form] = Form.useForm();
  const currentGiveTo = Form.useWatch('giveTo', form);
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadFile[]>([]);
  const [attachedFiles, setAttachedFiles] = useState<UploadFile[]>([]);
  const [showAttachments, setShowAttachments] = useState(true);
  const [isReset, setIsReset] = useState(false);

  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const agreementsPath = ApiPathNames.DocGen.agreement_by_contract;
  // Use agreement_by_contract to get all agreements including uploaded documents
  // const agreementsPath = ApiPathNames.DocGen.latest_agreement_by_contract;
  const agreementsByContractIdQuery = useGetDocGenObjectQuery(
    {
      pathName: `${agreementsPath}/${contract?.id}`
    },
    { skip: !contract?.id, refetchOnMountOrArgChange: true }
  );

  const relatedEntitiesQuery = useGetCrmRelatedEntitiesQuery({
    parentType: crm_types.accounts,
    requestBody: {
      name: crm_types.related_entity_contact,
      page: 0,
      parentId: contract?.accountId,
      size: 100,
      type: crm_types.related_entity_contact
    }
  });

  const [sendForReview, { isLoading: sendingForReview }] = usePostClmObjectMutation();

  useEffect(() => {
    if (contract?.id && !isReset) {
      const savedDraft = localStorage.getItem(`draft_${contract.id}`);
      form.setFieldsValue({
        subject: contract?.name
      });
      if (savedDraft) {
        try {
          const parsedDraft = JSON.parse(savedDraft);
          form.setFieldsValue({
            giveTo: parsedDraft.giveTo || [],
            cc: parsedDraft.cc || [],
            bcc: parsedDraft.bcc || [],
            subject: parsedDraft.subject || contract?.name,
            content: parsedDraft.content || ''
          });
          if (parsedDraft.attachedFiles) {
            setAttachedFiles(parsedDraft.attachedFiles);
          }
        } catch (error) {
          dispatchResponseMessage({
            entity: 'Load Draft',
            warningMessage: 'Failed to load saved draft',
            messageType: 'warning'
          });
        }
      }
    }
  }, [contract, form, isReset]);

  useEffect(() => {
    const found = find(allUsersQuery.data, (i) => i.userId === currentGiveTo?.[0]);
    form.setFieldValue(
      'content',
      `Dear ${found?.firstName || ''},
      
Please find the attached contract documents for your reference.

If you have any questions or need further assistance, feel free to reach out to our support team at support@qworks.ai.`
    );
  }, [currentGiveTo, allUsersQuery.data, form, token]);

  // useEffect(() => {
  //   if (relatedEntitiesQuery.data) {
  //     const contactEmails = map(relatedEntitiesQuery.data, (i) => i.email);
  //     form.setFieldValue('giveTo', contactEmails);
  //     form.setFieldValue('cc', contactEmails);
  //     form.setFieldValue('bcc', contactEmails);
  //   }
  // }, [relatedEntitiesQuery, form]);

  useEffect(() => {
    if (agreementsByContractIdQuery.isSuccess && agreementsByContractIdQuery.data) {
      const files = isArray(agreementsByContractIdQuery.data)
        ? agreementsByContractIdQuery.data
        : [agreementsByContractIdQuery.data];

      const associatedAgreements = map(files, (agreement) => {
        // Extract extension from agreement.name or fallback to fileType
        // const extension = agreement.name.match(/\.[^.]+$/)?.[0] || `.${agreement.fileType || 'unknown'}`;
        // Combine templateName with extension, fallback to agreement.name if templateName is missing
        // const displayName = agreement.templateName ? `${agreement.templateName}${extension}` : agreement.name;
        // const displayName = agreement.name
        //   ? `${agreement.name}_${agreement.version}`
        //   : `${agreement.templateName}${extension}`;
        const name = agreement.displayName || agreement.templateName;
        return {
          uid: agreement.id,
          name,
          status: 'done',
          type: agreement.fileType,
          url: agreement.filePath,
          originFileObj: new File([''], name, { type: agreement.fileType })
        } as UploadFile;
      });
      setAttachedFiles(associatedAgreements);
      setUploadedFiles(associatedAgreements);
    }
  }, [agreementsByContractIdQuery]);

  const iconBgColor = (file: UploadFile) => {
    const fileType = classifyFileType(file?.type as string);
    switch (fileType) {
      case 'DOC':
      case 'docx':
        return token.colorPrimaryBg;
      case 'csv':
      case 'xls':
      case 'xlsx':
      case 'xlsm':
      case 'xlsb':
        return token.colorSuccessBg;
      case 'pdf':
        return token.colorErrorBg;
      default:
        return '#E6F9F8';
    }
  };

  const mailSelectProps: SelectProps = {
    size: 'large',
    mode: 'tags',
    options: [
      ...map(allUsersQuery.data, (u) => ({ value: u.email })),
      ...map(relatedEntitiesQuery.data, (i) => ({ value: i.email }))
    ],
    allowClear: true,
    placeholder: 'to@qworks.ai,...'
  };

  const onSend = async (values: any) => {
    // Check if recipients are provided
    const hasRecipients = values?.giveTo?.length > 0 || values?.cc?.length > 0 || values?.bcc?.length > 0;

    // If no recipients are provided, skip to next step (don't attempt to send)
    if (!hasRecipients) {
      handleNextStep?.();
      if (isModal) {
        onCancel?.();
      }
      return;
    }

    // If recipients are provided but no files attached, show warning
    if (attachedFiles?.length < 1) {
      dispatchResponseMessage({
        entity: 'Send To Review',
        warningMessage: 'Please attach at least 1 File ',
        messageType: 'warning'
      });
      return;
    }
    let body = { ...values, body: values?.content };
    body = omit(body, ['content']);
    // console.log({ attachedFiles });

    const response = await sendForReview({
      pathName: ApiPathNames.Clm.contract_send_for_review,
      requestBody: {
        contractId: contract.id,
        agreementId: attachedFiles.map((f) => f.uid),
        ...body
      }
    });
    const isSuccess = dispatchResponseMessage({
      title: 'Send To Review',
      response,
      successMessage: 'Sent successfully',
      errorMessage: 'Failed to send'
    });
    if (isSuccess) {
      localStorage.removeItem(`draft_${contract.id}`);
      handleNextStep?.();
      // Reset form and state to prepare for next step
      form.resetFields();
      setUploadedFiles([]);
      setAttachedFiles([]);
      setShowCc(false);
      setShowBcc(false);
      setShowAttachments(true);
      setIsReset(true);
      if (isModal) {
        onCancel?.();
      }
    } else {
      console.log('Send failed, staying on current step');
    }
  };

  const clearContextAndClose = () => {
    setUploadedFiles([]);
    setAttachedFiles([]);
    setShowCc(false);
    setShowBcc(false);
    setShowAttachments(true);
    form.resetFields();
    console.log('SendToReviewModal form after reset:', form.getFieldsValue());
    setIsReset(true);
    if (isModal) {
      onCancel?.();
    } else {
      handleCancelContractModal?.();
    }
  };

  const handleSaveAndExit = async () => {
    try {
      // Validate all fields but allow proceeding if no recipients are provided
      await form.validateFields();
      clearContextAndClose();
    } catch (error) {
      // Validation failed, keep modal open
      console.log('Validation failed:', error);
    }
  };

  const handleCancel = () => {
    clearContextAndClose();
  };

  // eslint-disable-next-line no-unused-vars
  const handleSelectAllFiles = () => {
    if (attachedFiles.length === uploadedFiles.length) {
      setAttachedFiles([]);
    } else {
      setAttachedFiles([...uploadedFiles]);
    }
  };

  const renderContent = () => {
    return (
      <div className="h-full">
        {sendingForReview && <Loading />}
        <Form
          form={form}
          layout="vertical"
          onFinish={onSend}
          style={{ height: 'calc(100% - 48px)', overflowY: 'auto' }}
        >
          <Flex vertical className="gap-2 mb-4">
            <Flex className="items-center gap-2">
              <Text level={2}>From</Text>
              <Tag>{getLocalStorage('email')}</Tag>
            </Flex>
            <Flex className="justify-between items-center gap-2">
              <Text
                level={2}
                className="border-[1px] border-solid py-1 px-2 rounded-lg cursor-pointer"
                onClick={() => setShowCc((prev) => !prev)}
                style={{
                  color: showCc ? token.colorTextBase : token.colorTextDisabled,
                  borderColor: token.colorBorder
                }}
              >
                Cc
              </Text>
              <Text
                level={2}
                className="border-[1px] border-solid py-1 px-2 rounded-lg cursor-pointer"
                onClick={() => setShowBcc((prev) => !prev)}
                style={{
                  color: showBcc ? token.colorTextBase : token.colorTextDisabled,
                  borderColor: token.colorBorder
                }}
              >
                Bcc
              </Text>
            </Flex>
            <Form.Item
              name="giveTo"
              label="To"
              rules={[
                {
                  validator: (_, value) => {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!value || value.length === 0 || value.every((email: string) => emailRegex.test(email)))
                      return Promise.resolve();
                    return Promise.reject(new Error('Please enter valid email addresses'));
                  }
                }
              ]}
            >
              <Select {...mailSelectProps} />
            </Form.Item>
            {showCc && (
              <Flex className="items-center justify-between">
                <Flex className="flex-1 justify-center">
                  <Text level={2} className="border-[1px] border-neutral-200 border-solid py-1 px-2 rounded-lg">
                    Cc
                  </Text>
                </Flex>
                <Form.Item name="cc" className="w-[92%]">
                  <Select {...mailSelectProps} className="w-full" />
                </Form.Item>
              </Flex>
            )}
            {showBcc && (
              <Flex className="items-center justify-between">
                <Flex className="flex-1 justify-center">
                  <Text level={2} className="border-[1px] border-neutral-200 border-solid py-1 px-2 rounded-lg">
                    Bcc
                  </Text>
                </Flex>
                <Form.Item name="bcc" className="w-[92%]">
                  <Select {...mailSelectProps} className="w-full" />
                </Form.Item>
              </Flex>
            )}
          </Flex>
          <Flex
            style={{ borderBlock: '1px solid', borderColor: token.colorBorder }}
            className="h-[58px] items-center gap-[10px]"
          >
            <Text level={2} style={{ color: token.colorTextDescription }}>
              Subject:
            </Text>
            <div className="flex-1">
              <Form.Item
                name="subject"
                rules={[
                  {
                    validator: (_, value) => {
                      const formValues = form.getFieldsValue();
                      const hasRecipients =
                        formValues?.giveTo?.length > 0 || formValues?.cc?.length > 0 || formValues?.bcc?.length > 0;

                      // Only require subject if there are recipients (actually sending email)
                      if (hasRecipients && !value) {
                        return Promise.reject(new Error('Please enter a subject'));
                      }
                      return Promise.resolve();
                    }
                  }
                ]}
              >
                <input type="text" className="border-none text-[14px] outline-none w-full" />
              </Form.Item>
            </div>
          </Flex>
          <Form.Item name="content">
            <textarea
              style={{
                height: `calc(100vh - ${(showCc && showBcc ? 566 : showCc || showBcc ? 517 : 468) + (isEmpty(attachedFiles) ? 0 : 57)}px)`
              }}
              className="py-2 w-full border-none outline-none text-[14px] resize-none"
              placeholder="Content..."
            />
          </Form.Item>
          <Flex gap={10} className="mb-2 w-full overflow-auto">
            {attachedFiles.map((f) => (
              <Tooltip key={f.uid} color="black" title={f?.name}>
                <Flex
                  gap={12}
                  style={{ border: `1px solid ${token.colorBorder}`, borderRadius: 4 }}
                  className="px-2 py-1 items-center"
                >
                  <Flex
                    className="rounded [&_.anticon]:text-[18px] items-center px-1"
                    style={{ background: iconBgColor(f), color: '#FF3D57' }}
                  >
                    {fileIcon[classifyFileType(f.type as string)]}
                  </Flex>
                  <Flex vertical style={{ width: 200 }}>
                    <Text level={2} ellipsis>
                      {f?.name}
                    </Text>
                    <Text level={1} className="font-normal text-xs text-neutral-400">
                      {formatFileSize(f?.size || 0)}
                    </Text>
                  </Flex>
                  <Button
                    icon={<CloseOutlined />}
                    type="text"
                    shape="circle"
                    onClick={() => setAttachedFiles((prev) => prev.filter((file) => f.uid !== file.uid))}
                  />
                </Flex>
              </Tooltip>
            ))}
          </Flex>
          <Flex
            style={{ borderBlock: '1px solid', borderColor: token.colorBorder }}
            className="h-[58px] items-center gap-[10px]"
          >
            <Flex
              className="border-[1px] border-solid py-1 p-1 rounded-lg cursor-pointer gap-2"
              style={{ borderColor: token.colorBorder }}
              onClick={() => setShowAttachments((prev) => !prev)}
            >
              <PaperClipOutlined />
              <Text level={2}>Attachments</Text>
              {showAttachments ? <CaretUpFilled /> : <CaretDownFilled />}
            </Flex>
            {/* {showAttachments && (
              <Checkbox
                indeterminate={attachedFiles.length > 0 && attachedFiles.length < uploadedFiles.length}
                checked={attachedFiles.length === uploadedFiles.length}
                onChange={handleSelectAllFiles}
              >
                Select all
              </Checkbox>
            )} */}
          </Flex>
          {showAttachments && (
            <div className="h-[238px] pt-[10px]">
              {agreementsByContractIdQuery.isLoading && <Loading />}
              {!isEmpty(uploadedFiles) ? (
                <div className="max-w-full" style={{ height: 198, overflow: 'auto' }}>
                  {uploadedFiles.map((file) => (
                    <Flex
                      key={file.name}
                      onClick={() => {
                        if (!attachedFiles.some((f: any) => f?.uid === file?.uid)) {
                          setAttachedFiles((prev) => [...prev, file]);
                        }
                      }}
                    >
                      <Checkbox checked={attachedFiles.includes(file)} />
                      <FileItem
                        hideActions
                        item={{
                          id: file.uid,
                          type: 'file',
                          file: file.originFileObj,
                          status: !attachedFiles.some((f) => f.uid === file.uid) ? 'inprogress' : 'completed'
                        }}
                        onPreview={handlePreviewFile}
                      />
                    </Flex>
                  ))}
                </div>
              ) : (
                <Flex className="size-full items-center justify-center">
                  <Empty />
                </Flex>
              )}
            </div>
          )}
        </Form>
        {!isModal && (
          <div className="mt-3">
            <Flex justify="space-between" align="center">
              <Button onClick={handleBackStep}>Back</Button>
              <Flex gap={8}>
                <Button onClick={handleCancelContractModal}>Cancel</Button>
                <Button onClick={handleSaveAndExit}>Save and Exit</Button>
                <Button type="primary" onClick={form.submit}>
                  Next
                </Button>
              </Flex>
            </Flex>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {isModal ? (
        <Modal
          open={open}
          onOk={form.submit}
          width={800}
          title="New Message"
          onCancel={handleCancel}
          maskClosable={false}
          okText="Send"
          footer={(_, { OkBtn, CancelBtn }) => (
            <>
              {/* <Button onClick={handleSaveAndExit}>Save and Exit</Button> */}
              <CancelBtn />
              <OkBtn />
            </>
          )}
        >
          {renderContent()}
        </Modal>
      ) : (
        renderContent()
      )}
    </>
  );
};

export default SendToReviewModal;
