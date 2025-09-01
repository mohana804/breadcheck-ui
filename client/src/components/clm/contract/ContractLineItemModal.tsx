'use client';
import React from 'react';

import { Form } from 'antd';

import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetClmObjectQuery, usePostClmObjectMutation } from '@/redux/actions';
import { IContract } from '@/types/clm';
import { IMetadata } from '@/types/common';

// eslint-disable-next-line no-unused-vars
const ContractLineItemModal: React.FC<{ contract: IContract; onCancel: () => void }> = ({ contract, onCancel }) => {
  const [form] = Form.useForm();
  const [upsertContractLines, { isLoading }] = usePostClmObjectMutation();
  const contractLineItemsQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.contract_line_items_by_contractId}${contract?.id}` },
    {
      skip: !contract?.id
    }
  );

  const formItems: IMetadata[] = [
    {
      name: 'name',
      type: FieldDataTypes.input,
      isEditable: true,
      isViewable: true,
      span: 24
    },
    {
      name: 'quantity',
      type: FieldDataTypes.inputNumber,
      isEditable: true,
      isViewable: true,
      span: 24
    },
    {
      name: 'listPrice',
      type: FieldDataTypes.inputNumber,
      isEditable: true,
      isViewable: true,
      span: 24
    }
  ];
  const onSubmit = async (values?: any) => {
    const response = await upsertContractLines({
      // pathName: `${ApiPathNames.Clm.contract_line_items_by_contractId}${contract?.id}`,
      pathName: ApiPathNames.Clm.contract_line_items,
      requestBody: { ...values, contractId: contract?.id }
    });
    const isSuccess = dispatchResponseMessage({
      response,
      entity: 'Line Item Association',
      name: contract?.name,
      type: 'save'
    });
    if (isSuccess) {
      contractLineItemsQuery.refetch();
    }
    onCancel?.();
  };

  return (
    <ModalForm
      width={600}
      open
      title={generateModalTitle(['Contract', 'Line Item'])}
      fields={formItems}
      {...{ form, onSubmit, onCancel }}
      submitting={isLoading}
    />
  );
};

export default ContractLineItemModal;
