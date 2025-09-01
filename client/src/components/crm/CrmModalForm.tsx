'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import dayjs from 'dayjs';
import { each, filter, find, has, isEmpty, map } from 'lodash';

import {
  getAccountMetadata,
  getActivityMetadata,
  getAddressMetadata,
  getCampaignMetadata,
  getContactMetadata,
  getLeadMetadata,
  getNoteMetadata,
  getOppMetadata,
  getOppProdMetadata,
  getOppTeamMetadata
} from '@/components/common/metadata/crm';
import ModalForm from '@/components/common/modal/ModalForm';
import TitleDivider from '@/components/common/modal/TitleDivider';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllCrmObjectsQuery,
  useGetAllRbacObjectsQuery,
  useGetAllTagsQuery,
  useGetAllTerritoriesQuery,
  useGetCrmObjectQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useUpsertCrmObjectMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { mapFormTags } from '@/utils/tag';
import { getCrmRelatedEntityByTab, getCrmTypeByRenderType } from '@/utils/type';

import { getBillingPreferencesMetadata } from '../common/metadata/billing/billing';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  openedEntity: CrmRenderType;
  parentType?: string;
  onClose: () => any;
  onSubmitSuccess?: () => any;
  parentId?: string;
};

const dateFields: string[] = ['closeDate', 'convertedDate', 'dueDate', 'endDate', 'expectedCloseDate', 'startDate'];

const CrmModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, openedEntity, parentType, onSubmitSuccess, parentId } = props;
  // console.log('props:: ', props);
  // console.log('editedData:: ', editedData);
  // console.log('parentType:: ', parentType);
  // console.log('parentId:: ', parentId);

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [upsertCrmEntity] = useUpsertCrmObjectMutation();
  const entityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Crm.account, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: mode === undefined }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: mode === undefined });
  const allAccountsQuery = useGetAllCrmObjectsQuery(
    { type: crm_types.accounts, page: 0, size: 999 },
    { skip: mode === undefined }
  );
  const allCampaignsQuery = useGetAllCrmObjectsQuery(
    { type: crm_types.campaigns, page: 0, size: 999 },
    { skip: mode === undefined }
  );
  const allContactsQuery = useGetAllCrmObjectsQuery(
    { type: crm_types.contacts, page: 0, size: 999 },
    { skip: mode === undefined }
  );
  const allLeadsQuery = useGetAllCrmObjectsQuery(
    { type: crm_types.leads, page: 0, size: 999 },
    { skip: mode === undefined }
  );
  const allOppsQuery = useGetAllCrmObjectsQuery(
    { type: crm_types.opportunities, page: 0, size: 999 },
    { skip: mode === undefined }
  );
  const allTagsQuery = useGetAllTagsQuery({});
  const allTerritoriesQuery = useGetAllTerritoriesQuery({});

  const getBillingPrefQuery = useGetCrmObjectQuery(
    {
      pathName: `${ApiPathNames.Crm.billing_preferences}/${parentType === crm_types.opportunities ? 'Opportunity' : 'Account'}/${parentId}`
    },
    { skip: openedEntity !== crm_types.related_entity_billingPreferences }
  );

  // const relatedEntitiesQuery = useGetCrmRelatedEntitiesQuery(
  //   {
  //     parentType,
  //     requestBody: {
  //       name: CrmRenderType.Contact,
  //       page: 0,
  //       parentId: editedData?.id,
  //       size: 999,
  //       type: crm_types.contacts
  //     }
  //   },
  //   { skip: openedEntity !== CrmRenderType.Account || !mode }
  // );

  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });

  useEffect(() => {
    if (openedEntity === CrmRenderType.BillingPreferences) {
      form.resetFields();
      if (mode === Mode.Create) {
        form.setFieldValue('scope', parentType === crm_types.opportunities ? 'Opportunity' : 'Account');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, openedEntity]);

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
    } else {
      form.resetFields();
      // When creating a new contact, check if there is an existing primary contact for the account
      if (openedEntity === CrmRenderType.Contact && mode === Mode.Create && parentId) {
        const contactsForAccount = filter(
          allContactsQuery?.data?.data,
          (contact: any) => contact.accountId === parentId
        );
        // Check if any contact is already primary
        const hasPrimaryContact = contactsForAccount.some((contact: any) => contact.primary === true);
        // Set primary to true only if there is no existing primary contact
        form.setFieldsValue({ primary: !hasPrimaryContact });
      }
    }
  }, [editedData, form, openedEntity, mode, parentId, allContactsQuery]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      const accountOptions = allAccountsQuery?.data?.data;
      const contactOptions = allContactsQuery?.data?.data;
      const leadOptions = allLeadsQuery?.data?.data;
      const campaignOptions = allCampaignsQuery?.data?.data;
      const opportunityOptions = allOppsQuery?.data?.data;
      const accountManagerOptions = filter(allUsersQuery?.data, (item: any) => item?.isActive);

      let editFields = [];
      let metadata = {};
      setFormItems(() => {
        switch (openedEntity) {
          case CrmRenderType.Account:
          case CrmRenderType.LegalEntity:
            metadata = getAccountMetadata({
              accountOptions,
              accountManagerOptions,
              entityDef: entityDefQuery?.data,
              openedEntity,
              parentType,
              selectionMap: selectOptionsQuery?.data,
              tagOptions: allTagsQuery?.data,
              territoryOptions: filter(allTerritoriesQuery?.data, (item) => item.hierarchyLevel === 7)
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          case CrmRenderType.Activity:
            metadata = getActivityMetadata({
              accountOptions,
              campaignOptions,
              entityDef: entityDefQuery?.data,
              leadOptions,
              opportunityOptions,
              parentType,
              selectionMap: selectOptionsQuery?.data,
              tagOptions: allTagsQuery?.data
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          case CrmRenderType.Address:
            metadata = getAddressMetadata({
              contactOptions,
              entityDef: entityDefQuery?.data,
              parentType,
              selectionMap: selectOptionsQuery?.data,
              tagOptions: allTagsQuery?.data
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          case CrmRenderType.Contact:
            metadata = getContactMetadata({
              accountOptions,
              entityDef: entityDefQuery?.data,
              parentType,
              selectionMap: selectOptionsQuery?.data,
              tagOptions: allTagsQuery?.data
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          case CrmRenderType.Opportunity:
            metadata = getOppMetadata({
              accountOptions,
              campaignOptions,
              entityDef: entityDefQuery?.data,
              leadOptions,
              opportunityOptions,
              parentType,
              selectionMap: selectOptionsQuery?.data,
              tagOptions: allTagsQuery?.data,
              stageOptionType: editedData?.status
                ? editedData?.status === 'opportunity_status_closed'
                  ? 'closed'
                  : 'open'
                : undefined
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          case CrmRenderType.OpportunityProduct:
            metadata = getOppProdMetadata({
              accountOptions,
              campaignOptions,
              entityDef: entityDefQuery?.data,
              leadOptions,
              opportunityOptions,
              parentType,
              selectionMap: selectOptionsQuery?.data,
              tagOptions: allTagsQuery?.data
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          case CrmRenderType.OpportunityTeam:
            metadata = getOppTeamMetadata({
              contactOptions,
              entityDef: entityDefQuery?.data,
              parentType,
              selectionMap: selectOptionsQuery?.data,
              tagOptions: allTagsQuery?.data
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          case CrmRenderType.Note:
            metadata = getNoteMetadata({
              accountOptions,
              entityDef: entityDefQuery?.data,
              leadOptions,
              parentType,
              selectionMap: selectOptionsQuery?.data,
              tagOptions: allTagsQuery?.data
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          case CrmRenderType.Lead:
            metadata = getLeadMetadata({
              accountOptions,
              campaignOptions,
              entityDef: entityDefQuery?.data,
              leadOptions,
              opportunityOptions,
              parentType,
              selectionMap: selectOptionsQuery?.data,
              tagOptions: allTagsQuery?.data
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          case CrmRenderType.Campaign:
            metadata = getCampaignMetadata({
              accountOptions,
              campaignOptions,
              entityDef: entityDefQuery?.data,
              leadOptions,
              opportunityOptions,
              parentType,
              selectionMap: selectOptionsQuery?.data,
              tagOptions: allTagsQuery?.data
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          case CrmRenderType.BillingPreferences:
            metadata = getBillingPreferencesMetadata({
              selectionMap: selectOptionsQuery?.data
            });
            editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
            return editFields;
          default:
            return [];
        }
      });
    }
  }, [
    allAccountsQuery,
    allCampaignsQuery,
    allContactsQuery,
    allLeadsQuery,
    allOppsQuery,
    allTagsQuery,
    editedData,
    entityDefQuery,
    openedEntity,
    parentType,
    allUsersQuery,
    selectOptionsQuery,
    allTerritoriesQuery
  ]);

  const handleSubmit = (values: any) => {
    let payload = { ...values, tags: mapFormTags(allTagsQuery?.data, values?.tags) };
    each(dateFields, (field) => {
      if (payload[field]) {
        payload[field] = Math.floor(new Date(payload[field])?.getTime());
      }
    });
    if (parentType === crm_types.accounts) {
      payload = { ...payload, accountId: parentId };
    }

    if (!isEmpty(allAccountsQuery?.data)) {
      if (payload?.parentAccountId) {
        payload.parentAccountName =
          find(allAccountsQuery?.data?.data, (ea) => ea?.id === payload?.parentAccountId)?.name ?? '';
      }
      if (payload?.accountId) {
        payload.accountName = find(allAccountsQuery?.data?.data, (ea) => ea?.id === payload?.accountId)?.name ?? '';
      }
    }

    if (!isEmpty(allCampaignsQuery?.data) && payload?.campaignId) {
      if (payload?.campaignId) {
        payload.campaignName = find(allCampaignsQuery?.data?.data, (ea) => ea?.id === payload?.campaignId)?.name ?? '';
      }
      if (payload?.parentCampaignId) {
        payload.parentCampaignName =
          find(allCampaignsQuery?.data?.data, (ea) => ea?.id === payload?.parentCampaignId)?.name ?? '';
      }
    }

    if (!isEmpty(allContactsQuery?.data) && payload?.contactId) {
      payload.contactName = find(allContactsQuery?.data?.data, (ea) => ea?.id === payload?.contactId)?.name ?? '';
    }

    if (!isEmpty(allLeadsQuery?.data) && payload?.leadId) {
      payload.leadName = find(allLeadsQuery?.data?.data, (ea) => ea?.id === payload?.leadId)?.name ?? '';
    }

    if (!isEmpty(allOppsQuery?.data) && payload?.opportunityId) {
      payload.opportunityName = find(allOppsQuery?.data?.data, (ea) => ea?.id === payload?.opportunityId)?.name ?? '';
    }

    if (openedEntity === CrmRenderType.Contact) {
      payload.name = `${values.firstName} ${values.lastName}`;
    }

    handleUpsert(payload);
  };

  const handleUpsert = async (payload: any) => {
    const entityType = getCrmTypeByRenderType(openedEntity);
    let sentPayload = {
      requestBody: {
        ...(mode === Mode.Edit ? editedData : {}),
        ...editedData,
        ...payload,
        accountId: editedData?.parentId || payload.accountId,
        accountName: editedData?.parentName || payload.accountName
      },
      entityType,
      isRelatedEntity: editedData?.isRelatedEntity,
      parentId: editedData?.parentId || parentId,
      parentType,
      relatedEntityName: getCrmRelatedEntityByTab(openedEntity)
    };

    if (CrmRenderType.LegalEntity === openedEntity) {
      sentPayload.requestBody.parentAccountId = editedData?.parentId;
    }
    // console.log("sentPayload:: ", sentPayload);
    if (openedEntity === CrmRenderType.BillingPreferences) {
      sentPayload.requestBody.scope = parentType === crm_types.opportunities ? 'Opportunity' : 'Account';
      sentPayload.requestBody.referenceId = parentId;
      sentPayload.requestBody.name = `${parentType === crm_types.opportunities ? 'Opportunity' : 'Account'} Billing Preferences`;
    }

    // Handle primary contact logic
    if (openedEntity === CrmRenderType.Contact && payload.primary === true) {
      const accountId = sentPayload.requestBody.accountId;
      const currentContactId = mode === Mode.Edit ? editedData?.id : null;

      // Find all contacts for the same account, excluding the current contact
      const otherContacts = filter(
        allContactsQuery?.data?.data,
        (contact: any) => contact.accountId === accountId && contact.id !== currentContactId && contact.primary === true
      );

      // Update all other contacts to primary: false
      for (const contact of otherContacts) {
        const updatePrimaryPayload = {
          requestBody: {
            ...contact,
            primary: false
          },
          entityType: crm_types.contacts,
          isRelatedEntity: false,
          parentId: accountId,
          parentType: crm_types.accounts,
          relatedEntityName: getCrmRelatedEntityByTab(CrmRenderType.Contact)
        };

        try {
          await upsertCrmEntity(updatePrimaryPayload);
        } catch (error) {
          console.error(`Failed to update contact ${contact.id} to primary: false`, error);
          dispatchResponseMessage({
            response: { error: `Failed to update contact ${contact.name} to non-primary` },
            entity: 'Contact'
          });
        }
      }

      // Refetch contacts to ensure UI reflects updated state
      try {
        await allContactsQuery.refetch();
      } catch (error) {
        console.error('Failed to refetch contacts', error);
      }
    }

    // Proceed with upserting the current contact
    try {
      const response: any = await upsertCrmEntity(sentPayload);
      if (openedEntity === CrmRenderType.BillingPreferences) {
        getBillingPrefQuery.refetch();
      }
      dispatchResponseMessage({ response, entity: 'Account', name: payload?.name });
      onSubmitSuccess?.();
      onClose();
    } catch (error) {
      console.error('Failed to upsert current contact', error);
      dispatchResponseMessage({
        response: { error: `Failed to save contact ${payload?.name}` },
        entity: 'Contact'
      });
    }
  };

  const handleValuesChange = (changedValues: any) => {
    if (openedEntity === CrmRenderType.Opportunity && changedValues?.['status']) {
      const statusVal = changedValues['status'];
      const accountOptions = allAccountsQuery?.data?.data;
      const leadOptions = allLeadsQuery?.data?.data;
      const campaignOptions = allCampaignsQuery?.data?.data;
      const opportunityOptions = allOppsQuery?.data?.data;

      const metadata = getOppMetadata({
        accountOptions,
        campaignOptions,
        entityDef: entityDefQuery?.data,
        leadOptions,
        opportunityOptions,
        selectionMap: selectOptionsQuery?.data,
        tagOptions: allTagsQuery?.data,
        stageOptionType: statusVal === 'opportunity_status_closed' ? 'closed' : 'open'
      });
      form.setFieldValue('opportunityStage', null);
      setFormItems(filter(metadata, (e: IMetadata) => e?.isEditable));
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
      onCancel={onClose}
      onSubmit={handleSubmit}
      onValuesChange={handleValuesChange}
    />
  );
};

export default CrmModalForm;
