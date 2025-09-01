import React, { useEffect, useState } from 'react';

import { Form as AntForm, Button, Flex } from 'antd';
import { forEach, isEmpty } from 'lodash';

import Form from '@/components/common/form/Form';
import TitleDivider from '@/components/common/modal/TitleDivider';
import Modal from '@/components/custom/Modal';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetSelectOptionsQuery } from '@/redux/actions';
import { useRepriceBagMutation } from '@/redux/actions/bagAPI';
import { ILineItem } from '@/types/catalog';

type Props = {
  open: boolean;
  entity: String;
  rowSelected: ILineItem[];
  onClose: () => any;
  onRefetchBagConfigById: () => any;
  onUpdateFailed: () => any;
};

const MassUpdateModal: React.FC<Props> = ({ ...props }) => {
  const { open, entity, onClose, rowSelected, onRefetchBagConfigById, onUpdateFailed } = props;
  const [massUpdateForm] = AntForm.useForm();

  const [repriceBag] = useRepriceBagMutation();

  const [adjustmentsList, setAdjustmentsList] = useState<any>([]);
  const [formItems, setFormItems] = useState<any[]>([]);
  const selectOptionsQuery = useGetSelectOptionsQuery<any>({});

  useEffect(() => {
    if (selectOptionsQuery.data?.[SelectionNames.Setup.Pli.Subs.adjustment_type]) {
      setAdjustmentsList(selectOptionsQuery.data?.[SelectionNames.Setup.Pli.Subs.adjustment_type]);
    }
  }, [selectOptionsQuery.data]);

  useEffect(() => {
    const initialFormItems = [
      {
        cellClass: 'cell',
        name: 'quantity',
        type: FieldDataTypes.input,
        hide: true,
        isEditable: false,
        isViewable: false,
        label: 'Quantity',
        span: 24
      },
      {
        name: 'adjustmentType',
        type: FieldDataTypes.picklist,
        hide: true,
        options: adjustmentsList,
        optionsKeyField: 'selectValue',
        optionsNameField: 'displayName',
        isEditable: false,
        isViewable: false,
        label: 'Adjustment Type',
        span: 24
      },
      {
        name: 'adjustmentValue',
        type: FieldDataTypes.input,
        hide: true,
        isEditable: false,
        isViewable: false,
        label: 'Adjustment Value',
        span: 24
      }
    ];

    setFormItems(initialFormItems);
  }, [adjustmentsList]);

  const repriceLineItem = async (newRowSelected: any) => {
    if (isEmpty(newRowSelected)) {
      dispatchResponseMessage({
        response: '',
        entity: '',
        messageType: 'error',
        name: '',
        errorMessage: <>No rows selected to reprice.</>
      });
      return;
    }
    try {
      const repriceResponse: any = await repriceBag({
        lineItems: newRowSelected
      });
      if (!isEmpty(repriceResponse?.error)) {
        dispatchResponseMessage({
          response: '',
          entity: 'Reprice',
          messageType: 'error',
          name: '',
          errorMessage: <>{repriceResponse.error}</>
        });
        onUpdateFailed();
      } else {
        await onRefetchBagConfigById();
        dispatchResponseMessage({
          response: '',
          entity: 'Refetch Bag',
          messageType: 'info',
          name: '',
          infoMessage: <>Product has been repriced successfully</>
        });
      }
    } catch (error: any) {
      dispatchResponseMessage({
        response: '',
        entity: 'Reprice',
        messageType: 'error',
        name: '',
        errorMessage: <>{error?.message}</>
      });
    }
  };

  const handleFinish = (values: any) => {
    const updatedValues: any = {};
    forEach(values, (value, key) => {
      if (massUpdateForm.isFieldTouched(key)) {
        updatedValues[key] = value;
      }
    });

    repriceLineItem(processUpate(updatedValues));
    onClose();
  };

  function processUpate(updatedValues: any) {
    const mergeValues: any = {};
    forEach(updatedValues, (value, key) => {
      mergeValues[key] = value;
    });
    const updatedItems: any = rowSelected?.map((item) => ({
      ...item,
      ...mergeValues
    }));
    return updatedItems;
  }

  return (
    <Modal
      width={750}
      open={open}
      title={
        <>
          {entity}
          <TitleDivider type="vertical" />
          Mass Update
        </>
      }
      onCancel={onClose}
      footer={null}
    >
      <Form form={massUpdateForm} fields={formItems} hideBtns={true} onFinish={handleFinish} />
      <Flex justify="flex-end" gap={8} className="mt-4">
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={() => massUpdateForm.submit()}>Save</Button>
      </Flex>
    </Modal>
  );
};

export default MassUpdateModal;
