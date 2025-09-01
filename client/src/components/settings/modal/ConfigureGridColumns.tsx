import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { map, startCase } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { getColumn } from '@/components/common/table/tableHelper';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { useGetPricingFieldsByObjectQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';

const defaultBagColumns = [
  'quantity',
  'sellingTerm',
  'basePrice',
  'floorPrice',
  'adjustmentType',
  'adjustmentValue',
  'priceUOM',
  'netPrice'
];

const defaultCatalogColumns = ['quantity', 'listPrice'];

type Props = {
  open: boolean;
  entity: string;
  onCancel: () => void;
  onRefetch: () => void;
};

const ConfigureGridColumns: React.FC<Props> = ({ ...props }) => {
  const { entity, open, onCancel, onRefetch } = props;
  const [form] = AntForm.useForm<any>();
  const [columns, setColumns] = useState<{ value: string; name: string }[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<{ value: string; name: string }[]>([]);

  const lineItemFieldsQuery = useGetPricingFieldsByObjectQuery('LineItem');
  const productLineFieldsQuery = useGetPricingFieldsByObjectQuery('ProductLine');

  useEffect(() => {
    if (lineItemFieldsQuery.data && productLineFieldsQuery.data) {
      const fieldData = entity === 'bag' ? lineItemFieldsQuery.data : productLineFieldsQuery.data;
      const _columns = map(fieldData, (field) => ({ value: field, name: startCase(field) }));
      setColumns(_columns);
    }
  }, [entity, lineItemFieldsQuery, productLineFieldsQuery]);

  useEffect(() => {
    setSelectedColumns(
      map(entity == 'bag' ? defaultBagColumns : defaultCatalogColumns, (field) => ({
        value: field,
        name: startCase(field)
      }))
    );
  }, [entity]);

  const handleSubmit = () => {
    // Handle form submission logic here
    console.log('Form submitted');
    const formValues = form.getFieldsValue();
    console.log({ selectedColumns, formValues });
    onRefetch(); // Call the refetch function after submission
  };

  const getFlagMetadata = () => {
    const offerBagMetadata: IMetadata[] = [
      { name: 'currencyCode', type: FieldDataTypes.checkbox, isEditable: true, isViewable: false, span: 8 },
      { name: 'priceGroup', type: FieldDataTypes.checkbox, isEditable: true, isViewable: false, span: 8 }
    ];

    const catalogMetadata: IMetadata[] = [
      { name: 'Organization tab', type: FieldDataTypes.checkbox, isEditable: true, isViewable: false, span: 8 },
      { name: 'Account tabs', type: FieldDataTypes.checkbox, isEditable: true, isViewable: false, span: 8 }
    ];

    return entity == 'bag' ? offerBagMetadata : catalogMetadata;
  };

  return (
    <ModalForm
      title={generateModalTitle(['Settings', `Configure ${entity}`])}
      fields={getFlagMetadata()}
      form={form}
      open={open}
      formTitle="Display"
      onCancel={onCancel}
      onSubmit={handleSubmit}
      submitting={lineItemFieldsQuery.isFetching || productLineFieldsQuery.isFetching}
    >
      <Title className="mb-2">Columns</Title>
      <div className="h-[500px]">
        <CommonDragDropGrids
          entityName="product"
          dragDropData={columns}
          selectedRows={selectedColumns}
          setSelectedRows={setSelectedColumns}
          uniqueFieldName="value"
          sourceGridColumns={[getColumn('name', 'Available Columns', 150)]}
          dropGridColumns={[getColumn('name', 'Displayed Columns', 150)]}
        />
      </div>
    </ModalForm>
  );
};

export default ConfigureGridColumns;
