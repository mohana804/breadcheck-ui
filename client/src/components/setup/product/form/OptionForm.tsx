'use client';
import React, { useState } from 'react';

import { Form as AntForm, Button, Flex } from 'antd';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import Form from '@/components/common/form/Form';
import { getColumn } from '@/components/common/table/tableHelper';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllSetupObjectsQuery } from '@/redux/actions';

type Props = { onCancel: () => any; onSubmit: (values: any) => any }; // eslint-disable-line

const OptionForm: React.FC<Props> = ({ onCancel, onSubmit }) => {
  const [OGForm] = AntForm.useForm();
  const [attributes, setOptions] = useState<any[]>([]);

  const allOptionsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });

  const handleFinish = (values: any) => {
    onSubmit({ ...values, attributes });
  };

  return (
    <div className="h-full">
      <div style={{ height: 'calc(100% - 48px)', overflow: 'hidden auto' }}>
        <div>
          <Form form={OGForm} fields={[]} hideBtns onFinish={handleFinish} />

          <Title className="mb-2 mt-4">
            <b>Associated Options</b>
          </Title>
          <div className="h-[440px]">
            <CommonDragDropGrids
              entityName="option"
              dragDropData={allOptionsQuery?.data || []}
              sourceGridColumns={[getColumn('name', 'Available Options')]}
              dropGridColumns={[getColumn('name', 'Associated Options')]}
              selectedRows={attributes}
              setSelectedRows={setOptions}
              uniqueFieldName="id"
            />
          </div>
        </div>
      </div>
      <Flex gap="small" justify="flex-end" className="mt-3">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="primary" onClick={() => OGForm.submit()}>
          Save
        </Button>
      </Flex>
    </div>
  );
};

export default OptionForm;
