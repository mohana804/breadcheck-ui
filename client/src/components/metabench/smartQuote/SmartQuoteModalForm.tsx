'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
//import dayjs from 'dayjs';
import { find } from 'lodash';
import filter from 'lodash-es/filter';

import { getClauseMetadata } from '@/components/common/metadata/clm';
import {
  getNoteMetadata,
  getSmartQuoteHeaderMetadata,
  getSmartQuoteLineItemsMetadata
} from '@/components/common/metadata/metabench';
import ModalForm from '@/components/common/modal/ModalForm';
import TitleDivider from '@/components/common/modal/TitleDivider';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import {
  useGetAllCrmObjectsQuery,
  useGetAllRbacObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { SmartQuoteFormType } from '@/types/metabench/smartQuote';
import { Mode } from '@/types/modal';
import { getLocalStorage } from '@/utils/localStorage';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  openedEntity: SmartQuoteFormType;
  reviewData?: any;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const SmartQuoteModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, openedEntity, onSubmit, reviewData } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allOppsQuery = useGetAllCrmObjectsQuery({ type: crm_types.opportunities, page: 0, size: 999 });
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.clause,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const usersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });

  //const headerTypeFormVal  = AntForm.useWatch("headerType", form);
  const selArrpovalFormVal = AntForm.useWatch('isselfapprovalrequired', form);

  /* useEffect(() => {
    if (openedEntity === SmartQuoteFormType.Header) {
      if (headerTypeFormVal === 'fromOpportunity') {
        //
      } else {
        //
      }
    }
  }, [form, headerTypeFormVal, openedEntity]); */

  useEffect(() => {
    if (openedEntity === SmartQuoteFormType.Header) {
      form.setFieldValue(
        'approverid',
        selArrpovalFormVal ? find(usersQuery?.data, (user) => user.email === getLocalStorage('email'))?.id : undefined
      );
    }
  }, [form, openedEntity, selArrpovalFormVal, usersQuery]);

  useEffect(() => {
    if (
      allAccountsQuery?.isSuccess &&
      allOppsQuery?.isSuccess &&
      selectOptionsQuery?.isSuccess &&
      usersQuery?.isSuccess
      //pricebooksQuery?.isSuccess
    ) {
      const accountOptions = allAccountsQuery?.data?.data;
      const opportunityOptions = allOppsQuery?.data?.data;
      const statusOptions = selectOptionsQuery?.data?.equote_status;
      const approversOptions = usersQuery?.data;
      //const pricebookOptions = pricebooksQuery?.data;

      let editFields = [];
      //let metadata = {};
      setFormItems(() => {
        switch (openedEntity) {
          case SmartQuoteFormType.Header:
            editFields = filter(
              getSmartQuoteHeaderMetadata({
                accountOptions,
                approversOptions,
                opportunityOptions,
                //pricebookOptions,
                statusOptions
              }),
              (e: IMetadata) => e?.isEditable
            );
            form.setFieldsValue({
              ...editedData
            });
            return editFields;
          case SmartQuoteFormType.HeaderOpportunity:
            editFields = filter(
              getSmartQuoteHeaderMetadata({
                opportunityOptions
              }),
              (e: IMetadata) => e?.name === 'opportunitynumber'
            );
            form.setFieldsValue({
              ...editedData
            });
            return editFields;
          case SmartQuoteFormType.LineItem:
            editFields = filter(getSmartQuoteLineItemsMetadata(), (e: IMetadata) => e?.isEditable);
            form.setFieldsValue({
              ...editedData
            });
            return editFields;
          case SmartQuoteFormType.Note:
            editFields = filter(getNoteMetadata(), (e: IMetadata) => e?.isEditable);
            form.setFieldsValue({
              ...editedData
            });
            return editFields;
          case SmartQuoteFormType.TC:
            editFields = filter(
              getClauseMetadata({ entityDef: entityDefQuery?.data, selectionMap: selectOptionsQuery?.data }),
              (e: IMetadata) => e?.isEditable
            );
            form.setFieldsValue({
              ...editedData
            });
            return editFields;
          default:
            return [];
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allAccountsQuery, allOppsQuery, editedData, openedEntity, selectOptionsQuery, usersQuery /*, pricebooksQuery */]);

  const handleSubmit = (values: any) => {
    onSubmit(values);
    if (openedEntity !== SmartQuoteFormType.HeaderOpportunity && !reviewData) {
      form.resetFields();
    }
  };

  return (
    <ModalForm
      title={
        <>
          {openedEntity}
          <TitleDivider type="vertical" />
          {mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`}
        </>
      }
      form={form}
      open={open}
      mode={mode}
      fields={formItems}
      {...(openedEntity === SmartQuoteFormType.HeaderOpportunity && !reviewData && { primaryActionLabel: 'Search' })}
      onCancel={onClose}
      onSubmit={handleSubmit}
    >
      {reviewData}
    </ModalForm>
  );
};

export default SmartQuoteModalForm;
