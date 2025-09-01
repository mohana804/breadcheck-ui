'use client';

import React, { useEffect, useState } from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { Flex, Result } from 'antd';
import { filter, find, isEmpty } from 'lodash';

import {
  getAccountMetadata,
  getActivityMetadata,
  getAddressMetadata,
  getContactMetadata,
  getNoteMetadata,
  getOppMetadata,
  getOppProdMetadata,
  getOppTeamMetadata
} from '@/components/common/metadata/crm';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import usePermissions from '@/hooks/usePermissions';
import {
  useGetMetabenchObjByNameQuery,
  useGetCrmRelatedEntitiesQuery,
  useGetSelectOptionsQuery,
  useGetCrmObjectQuery
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

import { getBillingPreferencesMetadata } from '../common/metadata/billing/billing';
import { mapTableColumns } from '../common/table/tableHelper';
import Button from '../custom/Button';

type Props = {
  // relatedData: any[];
  parentId: string;
  parentType: string;
  relatedEntityType: string;
  onView: (data: any, tab: CrmRenderType) => any; // eslint-disable-line
  onEdit: (data: any, tab: CrmRenderType, mode: Mode) => any; // eslint-disable-line
  onDelete: (data: any, tab: CrmRenderType, mode: Mode) => any; // eslint-disable-line
  onAddRelatedEntity: (tab: CrmRenderType) => any; // eslint-disable-line
};

const CrmRelatedEntityTable: React.FC<Props> = ({ ...props }) => {
  const { parentId, parentType, relatedEntityType, onView, onDelete, onEdit, onAddRelatedEntity } = props;
  const { entityPermission } = usePermissions(parentType);

  const [allFields, setAllFields] = useState<any>([]);
  const [rows, setRows] = useState<any[]>([]);

  const relatedEntitiesQuery = useGetCrmRelatedEntitiesQuery({
    parentType,
    requestBody: {
      name: relatedEntityType,
      page: 0,
      parentId: parentId,
      size: 20,
      type: relatedEntityType
      // type: crm_types.related_entity_legalentity === relatedEntityType ? crm_types.related_entity_legalentity_type : null
    }
  });

  const getBillingPrefQuery = useGetCrmObjectQuery(
    {
      pathName: `${ApiPathNames.Crm.billing_preferences}/${parentType === crm_types.opportunities ? 'Opportunity' : 'Account'}/${parentId}`
    },
    { skip: relatedEntityType !== crm_types.related_entity_billingPreferences }
  );

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: relatedEntityType?.toLowerCase(),
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    setAllFields(() => {
      switch (relatedEntityType) {
        case crm_types.related_entity_activity:
          return getActivityMetadata({ entityDef: entityDefQuery?.data, parentType });
        case crm_types.related_entity_address:
          return getAddressMetadata({ entityDef: entityDefQuery?.data, parentType });
        case crm_types.related_entity_contact:
          return getContactMetadata({ entityDef: entityDefQuery?.data, parentType });
        case crm_types.related_entity_note:
          return getNoteMetadata({ entityDef: entityDefQuery?.data, parentType });
        case crm_types.related_entity_opportunity:
          return getOppMetadata({ entityDef: entityDefQuery?.data, parentType });
        case crm_types.related_entity_opp_product:
          return getOppProdMetadata({ entityDef: entityDefQuery?.data, parentType });
        case crm_types.related_entity_opp_team:
          return getOppTeamMetadata({ entityDef: entityDefQuery?.data, parentType });
        case crm_types.related_entity_legalentity:
          return getAccountMetadata({ entityDef: entityDefQuery?.data, parentType });
        case crm_types.related_entity_billingPreferences:
          return getBillingPreferencesMetadata({});
        default:
          return [];
      }
    });
  }, [entityDefQuery, parentType, relatedEntityType]);

  useEffect(() => {
    if (relatedEntitiesQuery?.isSuccess && relatedEntityType !== crm_types.related_entity_billingPreferences) {
      const active = filter(relatedEntitiesQuery?.data, (item: any) => item?.isActive);
      setRows(active);
    }
  }, [relatedEntitiesQuery, relatedEntityType]);

  useEffect(() => {
    if (getBillingPrefQuery?.isSuccess && relatedEntityType === crm_types.related_entity_billingPreferences) {
      setRows(getBillingPrefQuery?.data);
    }
  }, [getBillingPrefQuery, relatedEntityType]);

  const handleEdit = (id: string) => {
    const data = find(rows, (item: any) => item.id === id);
    if (data) {
      onEdit(data, relatedEntityType as CrmRenderType, Mode.Edit);
    }
  };

  const handleDelete = (id: string) => {
    const data = find(rows, (item: any) => item.id === id);
    if (data) {
      onDelete(data, relatedEntityType as CrmRenderType, Mode.Delete);
    }
  };

  const handleClickAddEntity = () => {
    onAddRelatedEntity(relatedEntityType as CrmRenderType);
  };

  return (
    <>
      <Flex align="center" justify="flex-end" className="mb-2">
        {' '}
        {entityPermission?.permissionTypes?.includes(PermissionType.CREATE) && (
          <Button icon={<PlusCircleOutlined />} onClick={handleClickAddEntity}>
            Add
          </Button>
        )}
      </Flex>
      {isEmpty(entityPermission?.permissionTypes) ? (
        <Result status="error" title="No Access!" subTitle="You have no permissions to view this section" />
      ) : !isEmpty(rows) ? (
        <Table
          table={{
            columnDefs: mapTableColumns({
              fields: allFields,
              selectionMap: selectOptionsQuery?.data,
              ...(entityPermission?.permissionTypes?.includes(PermissionType.READ) && {
                onView: (id: string) => onView(id, relatedEntityType as CrmRenderType)
              }),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && {
                onEdit: handleEdit
              }),
              ...(entityPermission?.permissionTypes?.includes(PermissionType.DELETE) &&
                relatedEntityType !== crm_types.related_entity_billingPreferences && {
                  onDelete: handleDelete
                })
            }),
            rowData: rows
          }}
        />
      ) : (
        <Empty type="colorful" />
      )}
    </>
  );
};

export default CrmRelatedEntityTable;
