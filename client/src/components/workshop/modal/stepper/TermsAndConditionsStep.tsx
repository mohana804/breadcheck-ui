'use client';
import React, { useState } from 'react';

import { EyeOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Form as AntForm, Button, Col, Divider, Flex, theme } from 'antd';

import Form from '@/components/common/form/Form';
import ModalForm from '@/components/common/modal/ModalForm';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import { getClauseMetadata } from '@/components/common/workshop/clause';
import { getSignatoriesMetadata } from '@/components/common/workshop/signatories';
import { getTermsAndConditionsMetadata } from '@/components/common/workshop/termsAndConditions';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import { Mode } from '@/types/modal';

type Props = {
  mode: Mode;
  onBack: () => any;
  onCancel: () => any;
  onNextStep: () => any;
};

const TermsAndConditionsStep: React.FC<Props> = ({ onBack, onCancel, onNextStep }) => {
  const { token }: any = theme.useToken();
  const [form] = AntForm.useForm();

  const [allFields, setAllFields] = useState<any>([]); // eslint-disable-line
  const [openClauseForm, setOpenClauseForm] = useState(false);
  const [openSignatoriesForm, setOpenSignatoriesForm] = useState(false);

  const handleAddClause = () => {
    setOpenClauseForm(true);
  };

  const handleAddSignatories = () => {
    setOpenSignatoriesForm(true);
  };

  const handleSubmit = () => {};

  return (
    <>
      <ModalForm
        title={<>Add Clause from Library</>}
        form={form}
        open={openClauseForm}
        fields={getClauseMetadata({})}
        onCancel={() => setOpenClauseForm(false)}
        onSubmit={handleSubmit}
        showResetButton
      />
      <ModalForm
        title={
          <>
            Contract
            <Divider type="vertical" />
            Creation
            <Divider type="vertical" />
            Add Signatories
          </>
        }
        form={form}
        open={openSignatoriesForm}
        fields={getSignatoriesMetadata({})}
        onCancel={() => setOpenSignatoriesForm(false)}
        onSubmit={handleSubmit}
      />
      <Form
        form={form}
        formTitle="Subscription Details"
        fields={getTermsAndConditionsMetadata({})}
        onFinish={handleSubmit}
        hideBtns
      />
      <Col span={12} offset={12}>
        <Flex gap={24}>
          <Button
            style={{ color: token.colorPrimary }}
            type="text"
            icon={<PlusCircleOutlined />}
            onClick={() => handleAddClause()}
          >
            Add Clause from Library
          </Button>

          <Button style={{ color: token.colorPrimary }} type="text" icon={<EyeOutlined />} onClick={() => {}}>
            View all
          </Button>
        </Flex>
      </Col>
      <Flex vertical className="h-full">
        <Flex align="center" justify="space-between" className="mb-2">
          <Title>{"T's & C's"}</Title>
          <Button
            style={{ color: token.colorPrimary }}
            type="text"
            icon={<PlusCircleOutlined />}
            onClick={() => handleAddClause()}
          >
            Add
          </Button>
        </Flex>
        <div style={{ height: 'calc(100% - 58px)' }}>
          <Table
            loading={false}
            style={{ height: '500px', overflow: 'auto' }}
            table={{
              rowData: [],
              columnDefs: mapTableColumns({
                fields: []
              })
            }}
          />
        </div>
      </Flex>
      <Flex vertical className="h-full">
        <Flex align="center" justify="space-between" className="mb-2">
          <Title>Signatories</Title>
          <Button
            style={{ color: token.colorPrimary }}
            type="text"
            icon={<PlusCircleOutlined />}
            onClick={() => handleAddSignatories()}
          >
            Add
          </Button>
        </Flex>
        <div style={{ height: 'calc(100% - 58px)' }}>
          <Table
            loading={false}
            style={{ height: '500px', overflow: 'auto' }}
            table={{
              rowData: [],
              columnDefs: mapTableColumns({
                fields: []
              })
            }}
          />
        </div>
      </Flex>
      <StepButtons nextText="Next" onNext={() => onNextStep()} onBack={onBack} onCancel={onCancel} />
    </>
  );
};

export default TermsAndConditionsStep;
