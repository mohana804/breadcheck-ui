import React, { useEffect, useState } from 'react';

import { Form, SelectProps, Tag, theme } from 'antd';
import { find, map } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import Modal from '@/components/custom/Modal';
import Select from '@/components/custom/Select';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllRbacObjectsQuery,
  useUpsertNotificationsObjectMutation,
  useUpsertSmartQuoteMutation
} from '@/redux/actions';
import { IContract } from '@/types/clm';
import { getLocalStorage } from '@/utils/localStorage';

type Props = {
  contract?: IContract;
  open: boolean;
  onCancel: () => any;
  invoiceHeaderId: string;
  getQuery: any;
};

const SendInvoiceModal: React.FC<Props> = ({ open, onCancel, invoiceHeaderId, getQuery }) => {
  const { token } = theme.useToken();
  const [form] = Form.useForm();
  const currentGiveTo = Form.useWatch('recipient', form);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const [updateHeader] = useUpsertSmartQuoteMutation();
  const [sendEmail] = useUpsertNotificationsObjectMutation();

  const [enableCcBcc, setEnableCcBcc] = useState(false);

  useEffect(() => {
    const found = find(allUsersQuery.data, (i) => i.userId === currentGiveTo?.[0]);
    form.setFieldValue(
      'body',
      `Dear ${found?.firstName || ''},

Please find the attached billing invoice for your reference.

If you have any questions or need further assistance, feel free to reach out to our support team at support@qworks.ai.`
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentGiveTo]);

  const mailSelectProps: SelectProps = {
    size: 'large',
    mode: 'tags',
    options: map(allUsersQuery.data, (u) => ({ value: u.email })),
    allowClear: true,
    placeholder: 'to@example.com,...'
  };

  const onSend = async (values: any) => {
    const payload = {
      ...values,
      template: { event: 'invoice-document-download' },
      variables: {},
      imagePaths: {}
    };

    setIsLoading(true);
    const response = await sendEmail({
      pathName: `emails/invoice/send?invoiceId=${invoiceHeaderId}`,
      payload
    });
    await updateHeader({
      body: {
        id: invoiceHeaderId,
        status: 'Invoice Sent'
      },
      type: 'invoiceheader'
    });
    getQuery?.refetch();
    dispatchResponseMessage({
      entity: 'Send Invoice',
      response,
      successMessage: 'Sent successfully',
      errorMessage: 'Failed to send'
    });

    onCancel();
  };

  return (
    <Modal
      open={open}
      onOk={form.submit}
      width={800}
      title="New Message"
      onCancel={onCancel}
      maskClosable={false}
      okText="Send"
    >
      {isLoading && <Loading />}
      <Form form={form} layout="vertical" onFinish={onSend}>
        <div className="flex flex-col gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Text level={2}>From</Text>
            <Tag>{getLocalStorage('email')}</Tag>
          </div>
          <div className="flex justify-between items-center">
            <Text level={2}>To</Text>
            <Text
              level={2}
              onClick={() => setEnableCcBcc((prev) => !prev)}
              style={{
                color: enableCcBcc ? token.colorTextBase : token.colorTextDisabled,
                border: `1px solid ${token.colorBorder}`,
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                cursor: 'pointer'
              }}
            >
              Cc Bcc
            </Text>
          </div>
          <Form.Item
            name={'recipient'}
            rules={[
              { required: true },
              {
                validator: (_, value) => {
                  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Email regex pattern
                  if (!value || value.every((email: string) => emailRegex.test(email))) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Please enter valid email addresses'));
                }
              }
            ]}
          >
            <Select {...mailSelectProps} />
          </Form.Item>
          {enableCcBcc &&
            ['Cc', 'Bcc'].map((label) => (
              <div key={label} className="flex items-center justify-between">
                <span className="flex-1">
                  <Text level={2} className="border border-neutral-200 py-1 px-2 rounded-lg">
                    {label}
                  </Text>
                </span>
                <Form.Item name={label.toLowerCase()} className="w-[92%]">
                  <Select {...mailSelectProps} className="w-full" />
                </Form.Item>
              </div>
            ))}
        </div>

        <div
          style={{ borderBlock: '1px solid', borderColor: token.colorBorder }}
          className="h-[58px] flex items-center gap-[10px]"
        >
          <Text level={2} style={{ color: token.colorTextDescription }}>
            SUBJECT:
          </Text>
          <div className="flex-1">
            <Form.Item name="subject" rules={[{ required: true }]}>
              <input type="text" className="border-none w-full outline-none" />
            </Form.Item>
          </div>
        </div>

        <Form.Item name="body">
          <textarea
            style={{
              height: `calc(100vh - ${enableCcBcc ? 566 : 468}px)`
            }}
            className="py-2 w-full border-none outline-none text-[14px] resize-none"
            placeholder="Content..."
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default SendInvoiceModal;
