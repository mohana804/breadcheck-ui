'use client';

import React, { useMemo, useState } from 'react';

import 'ag-grid-enterprise';

import { mapAttributeGroupsGridData } from '@/components/setup/product/stepper/helper';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllSetupObjectsQuery } from '@/redux/actions';

import CommonDragDropGrids from './agGird/CommonDragDropGrids';

const Transfer: React.FC = () => {
  const [associatedAttrGrps, setAssociatedAttGrps] = useState<any>([]);
  const { data: allAttributeGroups = [] } = useGetAllSetupObjectsQuery({
    pathName: ApiPathNames.Setup.groupTemplate_by_type_ag
  });
  const containerStyle = useMemo(() => ({ height: '100%', width: '100%' }), []);

  const getDataPath = useMemo(() => {
    return (data: any) => {
      return data?.tree;
    };
  }, []);

  const isAttributeGroup = (params: any) => params?.data?.parent;

  const autoGroupColumnDef = useMemo(() => {
    return {
      cellRendererParams: {
        suppressCount: true
      },
      checkbox: isAttributeGroup,
      checkboxSelection: isAttributeGroup,
      field: 'itemName',
      headerCheckboxSelection: true,
      headerName: 'Attribute Groups',
      minWidth: 350,
      rowDrag: isAttributeGroup,
      tooltipComponentParams: { color: '#ececec' },
      tooltipField: 'itemName'
    };
  }, []);

  const extraOptions = {
    autoGroupColumnDef,
    getDataPath,
    treeData: true
  };

  return (
    <div style={containerStyle}>
      <CommonDragDropGrids
        entityName="attribute group"
        onClickAdd={() => {}}
        dragDropData={mapAttributeGroupsGridData(allAttributeGroups)}
        extraOptions={extraOptions}
        selectedRows={associatedAttrGrps}
        uniqueFieldName="itemId"
        dropGridColumns={[]}
        setSelectedRows={setAssociatedAttGrps}
        sourceGridColumns={[]}
      />
    </div>
  );
};

export default Transfer;
