'use client';

import React, { useEffect, useState } from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { filter, find, includes } from 'lodash';

import { getPolicyMetadata } from '@/components/common/metadata/admin';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { AppDefaults } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import { useGetAllRbacObjectsQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';

type Props = {
  // relatedData: any[];
  parentData: any;
  relatedEntityType: string;
  onView: (data: any, tab: AdminRenderType) => any; // eslint-disable-line
  onEdit: (data: any, tab: AdminRenderType, mode: Mode) => any; // eslint-disable-line
  onDelete: (data: any, tab: AdminRenderType, mode: Mode) => any; // eslint-disable-line
  onAddRelatedEntity: (tab: AdminRenderType) => any; // eslint-disable-line
};

const GroupRelationTable: React.FC<Props> = ({ ...props }) => {
  const { relatedEntityType, onView, onDelete, onEdit, onAddRelatedEntity, parentData } = props;

  const [allFields, setAllFields] = useState<any[]>([]);
  const [rowData, setRowData] = useState<any[]>([]);

  const allGroupsQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.group });
  const allPoliciesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.policy });

  const policyDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.policy,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (parentData) {
      if (relatedEntityType === AdminRenderType.Policy && allPoliciesQuery.isSuccess) {
        const ploicyIds = parentData?.policies;
        const policies = filter(allPoliciesQuery?.data, (p) => includes(ploicyIds, p?.id));
        setRowData(policies);
      }
    }
  }, [allPoliciesQuery, parentData, relatedEntityType]);

  useEffect(() => {
    if (relatedEntityType === AdminRenderType.Policy && policyDefQuery.isSuccess) {
      setAllFields(getPolicyMetadata({ entityDef: policyDefQuery?.data }));
    }
  }, [allGroupsQuery, policyDefQuery, selectOptionsQuery, relatedEntityType, parentData]);

  const handleEdit = (id: string) => {
    if (relatedEntityType === AdminRenderType.Policy) {
      const data = find(allPoliciesQuery?.data, (item: any) => item.id === id);
      onEdit(data, relatedEntityType as AdminRenderType, Mode.Edit);
    }
  };

  const handleDelete = (id: string) => {
    if (relatedEntityType === AdminRenderType.Policy) {
      const data = find(allPoliciesQuery?.data, (item: any) => item.id === id);
      onDelete(data, relatedEntityType as AdminRenderType, Mode.Delete);
    }
  };

  const handleAddEntity = () => {
    onAddRelatedEntity(relatedEntityType as AdminRenderType);
  };

  const hasLineLevelPermission = (data: any) => {
    switch (relatedEntityType) {
      case AdminRenderType.Role:
        return includes(AppDefaults.Roles, data?.name);
      case AdminRenderType.Policy:
        return includes(AppDefaults.Policies, data?.name);
      default:
        return false;
    }
  };

  return (
    <>
      <Flex align="center" justify="flex-end" className="mb-2">
        <Button icon={<PlusCircleOutlined />} onClick={handleAddEntity}>
          Add
        </Button>
      </Flex>
      {rowData && rowData.length > 0 ? (
        <Table
          table={{
            columnDefs: mapTableColumns({
              fields: allFields,
              selectionMap: selectOptionsQuery?.data,
              onView: (id: string) => onView(id, relatedEntityType as AdminRenderType),
              onEdit: handleEdit,
              onDelete: handleDelete,
              hideActions: (params: any) => (hasLineLevelPermission(params.data) ? ['onEdit', 'onDelete'] : [])
            }),
            rowData: rowData
          }}
        />
      ) : (
        <Empty type="colorful" />
      )}
    </>
  );
};

export default GroupRelationTable;
