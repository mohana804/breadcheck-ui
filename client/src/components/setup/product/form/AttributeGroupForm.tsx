'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm, Button, Flex } from 'antd';
import { filter } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import Form from '@/components/common/form/Form';
import { getAttributeGroupMetadata } from '@/components/common/metadata/setup';
import { getColumn } from '@/components/common/table/tableHelper';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetAllSetupObjectsQuery, useGetAllTagsQuery, useGetMetabenchObjByNameQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';

type Props = { onCancel: () => any; onSubmit: (values: any) => any }; // eslint-disable-line

const AttributeGroupForm: React.FC<Props> = ({ onCancel, onSubmit }) => {
  const [AGForm] = AntForm.useForm();
  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [attributes, setAttributes] = useState<any[]>([]);

  const allTagsQuery = useGetAllTagsQuery(true);
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.attributeGroup,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const allAttributesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.attribute });

  useEffect(() => {
    const metadata = getAttributeGroupMetadata({
      entityDef: entityDefQuery?.data,
      tagOptions: allTagsQuery.data
    });
    const editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
    setFormItems(editFields);
  }, [entityDefQuery, allTagsQuery]);

  const handleFinish = (values: any) => {
    onSubmit({ ...values, attributes });
  };

  return (
    <div className="h-full">
      <div style={{ height: 'calc(100% - 48px)', overflow: 'hidden auto' }}>
        <div>
          <Form form={AGForm} fields={formItems} hideBtns onFinish={handleFinish} />
        </div>

        <Title className="mb-2 mt-4">
          <b>Associated Attributes</b>
        </Title>
        <div className="h-[430px]">
          <CommonDragDropGrids
            entityName="attribute"
            dragDropData={allAttributesQuery?.data}
            sourceGridColumns={[getColumn('name', 'Available Attributes')]}
            dropGridColumns={[getColumn('name', 'Associated Attributes')]}
            selectedRows={attributes}
            setSelectedRows={setAttributes}
            uniqueFieldName="id"
          />
        </div>
      </div>
      <Flex gap="small" justify="flex-end" className="mt-3">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="primary" onClick={() => AGForm.submit()}>
          Save
        </Button>
      </Flex>
    </div>
  );
};

export default AttributeGroupForm;
