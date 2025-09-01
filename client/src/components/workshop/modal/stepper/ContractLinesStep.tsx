'use client';
import React, { useEffect, useState } from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { Button, Divider, Flex, theme } from 'antd';
import { Form as AntForm } from 'antd';
import { useRouter } from 'next/navigation';

import ModalForm from '@/components/common/modal/ModalForm';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import { getContractLinesMetadata } from '@/components/common/workshop/contractLines';
import { getSLAMetadata } from '@/components/common/workshop/SLA';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import { useGetSelectOptionsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';

type Props = {
  mode: Mode;
  productOptions: any;
  onBack: () => any;
  onCancel: () => any;
  onNextStep: () => any;
};

const ContractLinesStep: React.FC<Props> = ({ productOptions, onBack, onCancel, onNextStep }) => {
  const { token }: any = theme.useToken();
  const [form] = AntForm.useForm();
  const router = useRouter();
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const [allFields, setAllFields] = useState<any>([]);
  const [rowDataProduct, setRowDataProduct] = useState<any[]>([]); // eslint-disable-line
  const [rowDataSLA, setRowDataSLA] = useState<any[]>([]); // eslint-disable-line
  const [titleForm, setTitleForm] = useState('');
  const [openProductForm, setOpenProductForm] = useState(false);

  useEffect(() => {
    if (titleForm === 'Add Product') setAllFields(getContractLinesMetadata({ token, productOptions }));
    else setAllFields(getSLAMetadata({}));
    // eslint-disable-next-line
  }, [titleForm]);

  const handleAdd = (title: string) => {
    setTitleForm(title);
    setOpenProductForm(true);
  };
  const handleSubmit = () => {};

  return (
    <>
      <ModalForm
        title={
          <>
            Contract
            <Divider type="vertical" />
            Creation
            <Divider type="vertical" />
            {titleForm}
          </>
        }
        formTitle="General Information"
        form={form}
        open={openProductForm}
        fields={allFields}
        onCancel={() => setOpenProductForm(false)}
        onSubmit={handleSubmit}
      />
      <Flex vertical className="h-full">
        <Flex align="center" justify="space-between" className="mb-2">
          <Title>Subscription Details</Title>
          <Button
            style={{ color: token.colorPrimary }}
            type="text"
            icon={<PlusCircleOutlined />}
            onClick={() => handleAdd('Add Product')}
          >
            Add Product
          </Button>
        </Flex>
        <div style={{ height: 'calc(100% - 58px)' }}>
          <Table
            loading={false}
            style={{ height: '500px', overflow: 'auto' }}
            table={{
              rowData: rowDataProduct,
              columnDefs: mapTableColumns({
                fields: getContractLinesMetadata({ token }),
                selectionMap: selectOptionsQuery?.data,
                onView: (id: string) => router.push(`/dashboard/setup/product/${id}`)
              })
            }}
          />
        </div>
      </Flex>
      <Flex vertical className="h-full">
        <Flex align="center" justify="space-between" className="mb-2">
          <Title>SLA</Title>
          <Button
            style={{ color: token.colorPrimary }}
            type="text"
            icon={<PlusCircleOutlined />}
            onClick={() => handleAdd('Add SLA')}
          >
            Add SLA
          </Button>
        </Flex>
        <div style={{ height: 'calc(100% - 58px)' }}>
          <Table
            loading={false}
            style={{ height: '500px', overflow: 'auto' }}
            table={{
              rowData: rowDataSLA,
              columnDefs: mapTableColumns({
                fields: getSLAMetadata({}),
                selectionMap: selectOptionsQuery?.data,
                onView: (id: string) => router.push(`/dashboard/setup/product/${id}`)
              })
            }}
          />
        </div>
      </Flex>
      <StepButtons nextText="Next" onNext={() => onNextStep()} onBack={onBack} onCancel={onCancel} />
    </>
  );
};

export default ContractLinesStep;
