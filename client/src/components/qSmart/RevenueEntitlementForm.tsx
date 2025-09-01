'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import dayjs from 'dayjs';
import { each, filter, find, has, map } from 'lodash';

import {
  getRevEntitlementMetadata,
  getRevEntitlementPlanFtrMetadata,
  getRevEntitlementPlanMetadata,
  getRevEntitlementPlanPxMetadata,
  getRevEntitlementPlanTxMetadata
} from '@/components/common/metadata/qSmart';
import ModalForm from '@/components/common/modal/ModalForm';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { QSmartRenderType } from '@/constants/renderType';
import {
  useGetAllContractsQuery,
  useGetAllCrmObjectsQuery,
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { mapFormTags } from '@/utils/tag';

import TitleDivider from '../common/modal/TitleDivider';
import { getAggregatorsMetadata } from '../revenueEntitlement/metadata';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  openedEntity: QSmartRenderType;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const dateFields: string[] = ['actionDate', 'activationDate', 'startDate', 'endDate'];

const RevenueEntitlementForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, openedEntity, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const subsEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.revenue_entitlement, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: openedEntity !== QSmartRenderType.RevenueEntitlement
    }
  );
  const subsPlanEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.plan, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: openedEntity !== QSmartRenderType.Plan
    }
  );
  const subsPlanTxEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.plan_tx, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: openedEntity !== QSmartRenderType.Transaction
    }
  );
  const subsPlanPxEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.plan_px, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: openedEntity !== QSmartRenderType.Pricing
    }
  );
  const subsPlanPxMxEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.plan_mx, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: openedEntity !== QSmartRenderType.Matrix
    }
  );
  const allAccountsQuery: any = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allOppsQuery = useGetAllCrmObjectsQuery({ type: crm_types.opportunities, page: 0, size: 999 });
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });
  const allTagsQuery = useGetAllTagsQuery({});
  const allUOMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (editedData) {
      const tags = map(editedData?.tags, (e) => e?.name);
      form.setFieldsValue({
        ...editedData,
        isActive: editedData?.isActive !== undefined ? editedData?.isActive : true,
        tags
      });
      each(dateFields, (field: string) => {
        if (has(editedData, field)) {
          form.setFieldsValue({
            [field]: editedData?.[field] ? dayjs(editedData?.[field]) : dayjs()
          });
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  useEffect(() => {
    let editFields = [];
    let metadata = {};
    const accountOptions = allAccountsQuery?.data?.data;
    const selectionMap = selectOptionsQuery?.data;
    const tagOptions = allTagsQuery?.data;

    setFormItems(() => {
      switch (openedEntity) {
        case QSmartRenderType.RevenueEntitlement:
          metadata = getRevEntitlementMetadata({
            accountOptions,
            contractOptions: allContractsQuery?.data?.data,
            opportunityOptions: allOppsQuery?.data?.data,
            entityDef: subsEntityDefQuery?.data,
            ownerOptions: [],
            selectionMap,
            tagOptions
          });
          editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
          return editFields;
        case QSmartRenderType.Plan:
          metadata = getRevEntitlementPlanMetadata({
            entityDef: subsPlanEntityDefQuery?.data,
            selectionMap,
            tagOptions
          });
          editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
          return editFields;
        case QSmartRenderType.Transaction:
          metadata = getRevEntitlementPlanTxMetadata({
            entityDef: subsPlanTxEntityDefQuery?.data,
            ownerOptions: [],
            selectionMap,
            tagOptions
          });
          editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
          return editFields;
        case QSmartRenderType.Pricing:
          metadata = getRevEntitlementPlanPxMetadata({
            entityDef: subsPlanPxEntityDefQuery?.data,
            ownerOptions: [],
            selectionMap,
            tagOptions
          });
          editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
          return editFields;
        case QSmartRenderType.Feature:
          metadata = getRevEntitlementPlanFtrMetadata({
            entityDef: subsPlanPxMxEntityDefQuery?.data,
            ownerOptions: [],
            selectionMap,
            tagOptions
          });
          editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
          return editFields;
        case QSmartRenderType.Aggregators:
          metadata = getAggregatorsMetadata({
            accounts: accountOptions,
            uoms: allUOMsQuery.data
          });
          editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
          return editFields;
        default:
          return [];
      }
    });
  }, [
    allUOMsQuery,
    allAccountsQuery,
    allContractsQuery,
    allOppsQuery,
    allTagsQuery,
    openedEntity,
    selectOptionsQuery,
    subsEntityDefQuery,
    subsPlanEntityDefQuery,
    subsPlanTxEntityDefQuery,
    subsPlanPxEntityDefQuery,
    subsPlanPxMxEntityDefQuery
  ]);

  const handleSubmit = (values: any) => {
    let payload = {
      ...editedData,
      ...values,
      tags: mapFormTags(allTagsQuery?.data, values?.tags)
    };
    each(dateFields, (field) => {
      if (payload[field]) {
        payload[field] = Math.floor(new Date(payload[field])?.getTime());
      }
    });

    if (payload?.accountId) {
      payload.accountName = find(allAccountsQuery?.data?.data, (e) => e?.id === payload?.accountId)?.name ?? '';
    }
    if (payload?.opportunityId) {
      payload.opportunityName = find(allOppsQuery?.data?.data, (e) => e?.id === payload?.opportunityId)?.name ?? '';
    }
    if (payload?.contractId) {
      payload.contractName = find(allContractsQuery?.data?.data, (e) => e?.id === payload?.contractId)?.name ?? '';
    }
    // console.log("payload:: ", payload);

    onSubmit(payload);
    form.resetFields();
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
      onCancel={onClose}
      onSubmit={handleSubmit}
    />
  );
};

export default RevenueEntitlementForm;
