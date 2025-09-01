'use client';
import React, { useEffect, useState } from 'react';

import { filter, map } from 'lodash';

import { getResourcesPolicyMetadata } from '@/components/common/metadata/admin';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { AdminRenderType } from '@/constants/renderType';
import { useGetAllRbacObjectsQuery } from '@/redux/actions';

import ResourceNestedTable from './ResourceNestedTable';
import { Title } from '../../custom/Typography';

type Props = {
  parentData: any;
  relatedEntityType: string;
};

const PolicyRelationTable: React.FC<Props> = ({ ...props }) => {
  const { relatedEntityType, parentData } = props;

  const [rowData, setRowData] = useState<any>([]);

  const allPoliciesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.policy });
  const topMenuQuery = useGetAllRbacObjectsQuery({ pathName: 'menuitems?level=TOP' });
  const leftMenuQuery = useGetAllRbacObjectsQuery({ pathName: 'menuitems?level=LEFT' });

  // Helper function to get display value for hierarchical fields
  const getDisplayValue = (code: string, type: 'TOP' | 'LEFT' | 'SUBMENU' | 'MENUITEM', parentCode?: string) => {
    if (!code || code === 'ALL') return code;

    if (type === 'TOP') {
      const item = filter(topMenuQuery?.data, (item) => item.code === code)[0];
      return item?.value || code;
    }

    if (type === 'LEFT') {
      const item = filter(leftMenuQuery?.data, (item) => item.code === code)[0];
      return item?.value || code;
    }

    if (type === 'SUBMENU' && parentCode) {
      const parentItem = filter(topMenuQuery?.data, (item) => item.code === parentCode)[0];
      if (parentItem?.children) {
        const subItem = filter(parentItem.children, (child) => child.code === code)[0];
        return subItem?.value || code;
      }
    }

    if (type === 'MENUITEM' && parentCode) {
      // Find menu item in any submenu
      const parentItem = filter(topMenuQuery?.data, (item) => item.code === 'SETUP')[0];
      if (parentItem?.children) {
        for (const submenu of parentItem.children) {
          if (submenu.children) {
            const menuItem = filter(submenu.children, (item) => item.code === code)[0];
            if (menuItem) return menuItem.value;
          }
        }
      }
    }

    return code;
  };

  // Build hierarchical path string
  const buildHierarchicalPath = (resource: any) => {
    const parts = [];

    if (resource.resourceName === 'TOP') {
      if (resource.topMenu) {
        parts.push(getDisplayValue(resource.topMenu, 'TOP'));

        if (resource.subMenu && resource.subMenu !== 'ALL') {
          parts.push(getDisplayValue(resource.subMenu, 'SUBMENU', resource.topMenu));

          if (resource.menuItem && resource.menuItem !== 'ALL') {
            parts.push(getDisplayValue(resource.menuItem, 'MENUITEM'));
          }
        }
      }
    }

    if (resource.resourceName === 'LEFT' && resource.leftMenu) {
      parts.push(getDisplayValue(resource.leftMenu, 'LEFT'));
    }

    return parts.length > 0 ? parts.join(' > ') : '';
  };

  // Enhanced metadata that modifies the Type field to include hierarchical data
  const getEnhancedResourcesMetadata = () => {
    const baseMetadata = getResourcesPolicyMetadata();

    // Find and modify the Type field
    return map(baseMetadata, (field: any) => {
      if (field.field === 'resourceType' || field.name === 'resourceType') {
        return {
          ...field,
          cellRenderer: (params: any) => {
            const originalType = params.value;
            const hierarchicalPath = buildHierarchicalPath(params.data);

            if (hierarchicalPath) {
              return `${originalType}, ${hierarchicalPath}`;
            }

            return originalType;
          }
        };
      }
      return field;
    });
  };

  useEffect(() => {
    if (relatedEntityType === AdminRenderType.Resource) {
      // Transform data to include hierarchical information
      const transformedData = map(parentData?.associatedResource || [], (resource) => {
        console.log('Original resource data:', resource);

        const transformed = {
          ...resource,
          // Ensure hierarchical fields are available (handle different naming conventions)
          topMenu: resource.topMenu || resource.top_menu || resource.conditions?.topMenu,
          leftMenu: resource.leftMenu || resource.left_menu || resource.conditions?.leftMenu,
          subMenu: resource.subMenu || resource.sub_menu || resource.conditions?.subMenu,
          menuItem: resource.menuItem || resource.menu_item || resource.conditions?.menuItem
        };

        console.log('Transformed resource data:', transformed);
        return transformed;
      });

      console.log('Final rowData:', transformedData);
      setRowData(transformedData);
    }
  }, [allPoliciesQuery, relatedEntityType, parentData, topMenuQuery?.data, leftMenuQuery?.data]);

  return (
    <>
      <Title className="mb-2">
        <b>{relatedEntityType}</b>
      </Title>
      {rowData && rowData.length > 0 ? (
        <Table
          table={{
            columnDefs: mapTableColumns({
              fields: getEnhancedResourcesMetadata()
            }),
            rowData: rowData,
            masterDetail: relatedEntityType === AdminRenderType.Resource,
            isRowMaster: (data) => data?.conditions && Object.keys(data?.conditions).length,
            detailCellRenderer: (params: any) => <ResourceNestedTable {...params} />
          }}
        />
      ) : (
        <Empty type="colorful" />
      )}
    </>
  );
};

export default PolicyRelationTable;
