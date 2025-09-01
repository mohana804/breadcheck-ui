'use client';

import React, { useEffect, useState } from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { filter, find, includes, isEmpty, map } from 'lodash';

import {
  getCustomerTeamMetadata,
  getGroupMetadata,
  getPolicyMetadata,
  getRoleMetadata,
  getUserHistoryMetadata,
  getUserTerritoryMetadata
} from '@/components/common/metadata/admin';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { AppDefaults } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import {
  useGetAllRbacObjectsQuery,
  useGetAllTerritoriesQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSmartQuoteDataByTypeQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';

import { mapTableColumns } from '../../common/table/tableHelper';
import Button from '../../custom/Button';

type Props = {
  // relatedData: any[];
  user: any;
  relatedEntityType: string;
  onView: (data: any, tab: AdminRenderType) => any; // eslint-disable-line
  onEdit: (data: any, tab: AdminRenderType, mode: Mode) => any; // eslint-disable-line
  onDelete: (data: any, tab: AdminRenderType, mode: Mode) => any; // eslint-disable-line
  onAddRelatedEntity: (tab: AdminRenderType) => any; // eslint-disable-line
};

const UserRelationTable: React.FC<Props> = ({ ...props }) => {
  const { relatedEntityType, onView, onDelete, onEdit, onAddRelatedEntity, user } = props;

  const [allFields, setAllFields] = useState<any>([]);
  const [rowData, setRowData] = useState<any>([]);
  const [pagination, setPagination] = useState({ page: 0, size: 10 });

  const allGroupsQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.group });
  const allRolesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.role });
  const allPoliciesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.policy });

  const groupDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.group,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const policyDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.policy,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const roleDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Rbac.role,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const loginHistoryDefQuery = useGetSmartQuoteDataByTypeQuery({
    body: { userid: user?.email },
    limit: pagination.size,
    offset: pagination.page,
    type: 'usersessions'
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allTerroritiesQuery = useGetAllTerritoriesQuery({});

  useEffect(() => {
    if (user) {
      if (relatedEntityType === AdminRenderType.Group && allGroupsQuery.isSuccess) {
        const groupIds = user?.groups;
        const groups = filter(allGroupsQuery?.data, (p) => includes(groupIds, p?.id));
        setRowData(groups);
      }
      if (relatedEntityType === AdminRenderType.Role) {
        const roleIds = user?.roles;
        const roles = filter(allRolesQuery?.data, (p) => includes(roleIds, p?.id));
        setRowData(roles);
        //setRowData(user?.roles);
      }
      if (relatedEntityType === AdminRenderType.Policy && allPoliciesQuery.isSuccess) {
        const ploicyIds = user?.policies;
        const policies = filter(allPoliciesQuery?.data, (p) => includes(ploicyIds, p?.id));
        setRowData(policies);
      }
      if (relatedEntityType === AdminRenderType.CustomerTeam && !isEmpty(user?.associatedCustomerTeams)) {
        setRowData(user?.associatedCustomerTeamDetails);
      }
      if (relatedEntityType === AdminRenderType.History && loginHistoryDefQuery.isSuccess) {
        setRowData(loginHistoryDefQuery?.data?.results);
      }
      if (relatedEntityType === AdminRenderType.Territory && !isEmpty(user?.territories)) {
        /* const data: any = [];
        each(user.territories, (territoryId) => {
          const row: any = {};
          const findTerritory = find(allTerroritiesQuery?.data, (data) => data.id === territoryId);
          const findL6 = find(
            allTerroritiesQuery?.data,
            (data) => data.hierarchyLevel === 6 && data.id === findTerritory?.parentTerritoryId
          );
          row.l5 = find(
            allTerroritiesQuery?.data,
            (data) => data.hierarchyLevel === 5 && data.id === findL6?.parentTerritoryId
          )?.name;
          row.l6 = findL6?.name;
          row.l7 = findTerritory?.name;
          data.push(row);
        }); */
        setRowData(map(user.territories, (territory) => ({ name: territory })));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    allGroupsQuery,
    allRolesQuery,
    allPoliciesQuery,
    allTerroritiesQuery?.data,
    relatedEntityType,
    loginHistoryDefQuery?.data,
    user
  ]);

  useEffect(() => {
    if (relatedEntityType === AdminRenderType.Group && groupDefQuery.isSuccess) {
      setAllFields(getGroupMetadata({ entityDef: groupDefQuery?.data }));
    }
    if (relatedEntityType === AdminRenderType.Policy && policyDefQuery.isSuccess) {
      setAllFields(getPolicyMetadata({ entityDef: policyDefQuery?.data }));
    }
    if (relatedEntityType === AdminRenderType.Role && roleDefQuery.isSuccess) {
      setAllFields(getRoleMetadata({ entityDef: roleDefQuery?.data }));
    }
    if (relatedEntityType === AdminRenderType.Territory) {
      setAllFields(getUserTerritoryMetadata());
    }
    if (relatedEntityType === AdminRenderType.CustomerTeam) {
      setAllFields(getCustomerTeamMetadata({}));
    }
    if (relatedEntityType === AdminRenderType.History) {
      setAllFields(getUserHistoryMetadata());
    }
  }, [groupDefQuery, policyDefQuery, roleDefQuery, relatedEntityType, allTerroritiesQuery]);

  const handleEdit = (id: string) => {
    if (relatedEntityType === AdminRenderType.Group) {
      const data = find(allGroupsQuery?.data, (item: any) => item.id === id);
      onEdit(data, relatedEntityType as AdminRenderType, Mode.Edit);
    }
    if (relatedEntityType === AdminRenderType.Role) {
      const data = find(allRolesQuery?.data, (item: any) => item.id === id);
      onEdit(data, relatedEntityType as AdminRenderType, Mode.Edit);
    }
    if (relatedEntityType === AdminRenderType.Territory) {
      onEdit(user?.territories, relatedEntityType as AdminRenderType, Mode.Edit);
    }
  };

  const handleDelete = (id: string) => {
    if (relatedEntityType === AdminRenderType.Group) {
      const data = find(allGroupsQuery?.data, (item: any) => item.id === id);
      onDelete(data, relatedEntityType as AdminRenderType, Mode.Delete);
    }
    if (relatedEntityType === AdminRenderType.Role) {
      const data = find(allRolesQuery?.data, (item: any) => item.id === id);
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

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  return (
    <>
      <Flex align="center" justify="flex-end" className="mb-2">
        {relatedEntityType !== AdminRenderType.Territory && relatedEntityType !== AdminRenderType.History && (
          <Button icon={<PlusCircleOutlined />} onClick={handleAddEntity}>
            Add
          </Button>
        )}
      </Flex>
      {rowData && rowData.length > 0 ? (
        <Table
          table={{
            columnDefs: mapTableColumns({
              fields: allFields,
              selectionMap: selectOptionsQuery?.data,
              ...(relatedEntityType !== AdminRenderType.History &&
                relatedEntityType !== AdminRenderType.Territory && {
                  onView: (id: string) => onView(id, relatedEntityType as AdminRenderType),
                  onEdit: handleEdit,
                  onDelete: handleDelete
                }),
              hideActions: (params: any) => (hasLineLevelPermission(params.data) ? ['onEdit', 'onDelete'] : [])
            }),
            rowData: rowData
          }}
          {...(relatedEntityType === AdminRenderType.History && {
            pagination: {
              total: loginHistoryDefQuery?.data?.totalRecords || 0,
              size: 'small',
              current: 1,
              defaultPageSize: pagination.size,
              onChange: handlePaginationChange
            }
          })}
        />
      ) : (
        <Empty type="colorful" />
      )}
    </>
  );
};

export default UserRelationTable;
