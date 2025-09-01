import React from 'react';

import { DatePicker, Form } from 'antd';
import { Dayjs } from 'dayjs';

import Button from '../custom/Button';
import Modal from '../custom/Modal';

interface ManualInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  // eslint-disable-next-line no-unused-vars
  onSubmit: (startDate: Dayjs, endDate: Dayjs) => void;
}

const ManualInvoiceModal: React.FC<ManualInvoiceModalProps> = ({ open, onClose, onSubmit }) => {
  const [form] = Form.useForm();

  const handleFinish = (values: { startDate: Dayjs; endDate: Dayjs }) => {
    onSubmit(values.startDate, values.endDate);
    form.resetFields();
    onClose();
  };

  return (
    <Modal title="Invoice Run" open={open} onCancel={onClose} footer={null} width={340}>
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item
          name="endDate"
          label="Invoice Run Date"
          rules={[{ required: true, message: 'Please select an end date' }]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="primary" htmlType="submit">
            Submit
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default ManualInvoiceModal;
