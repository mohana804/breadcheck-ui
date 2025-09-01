'use client';
import React, { useEffect, useRef, useState } from 'react';

import { Flex, theme } from 'antd';
import { groupBy, startCase } from 'lodash';
import { useRouter } from 'next/navigation';

import {
  getApprovalCriteriaMetadata,
  getApprovalProcessMetadata,
  getAttributeGroupMetadata,
  getAttributeMetadata,
  getCategoryMetadata,
  getDimensionMetadata,
  getFeatureGroupMetadata,
  getOptionGroupMetadata,
  getPriceRecipeMetadata
} from '@/components/common/metadata/setup';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import ProductFilterSidebar from '@/components/setup/product/ProductFilterSidebar';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllSetupObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { SetupRenderType } from '@/types/setup';

import { setupTypeMapPath } from './helper';
import { getFeatureOfferingMetadata } from '../common/metadata/setup/featureOffering';
import { getProductRuleMetadata } from '../common/metadata/setup/productRule';
import { getRecordTypeMetadata } from '../common/metadata/setup/recordType';
import { getUomMetadata } from '../common/metadata/setup/uom';
import { getUomcMetadata } from '../common/metadata/setup/uomc';

type Props = {
  renderType: SetupRenderType;
  routeName: string;
  entityName: string;
  allDataQuery?: any;
  rowActions?: any;
  disablePermission?: boolean;
};

const CommonSetupListPage: React.FC<Props> = ({
  routeName,
  renderType,
  entityName,
  allDataQuery,
  rowActions,
  disablePermission
}) => {
  const router = useRouter();
  const { token } = theme.useToken();
  const { entityPermission } = usePermissions(entityName);
  const allDataRef = useRef<any[]>([]);

  const [rowData, setRowData] = useState<any[]>([]);
  const [metadata, setMetadata] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [showFilter, setShowFilter] = useState(false);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: entityName,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allSetupObjectsQuery = useGetAllSetupObjectsQuery(
    { pathName: setupTypeMapPath[renderType].getAllPathName },
    { skip: !!allDataQuery }
  );
  const [deleteSetupEntity] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    let _rowData = (allDataQuery || allSetupObjectsQuery).data;
    if (renderType == SetupRenderType.Approval) {
      _rowData = (allDataQuery || allSetupObjectsQuery)?.data?.map((element: any) => {
        return { ...element, ...element.entryCriteria };
      });
    }
    if (renderType === SetupRenderType.UnitOfMeasureConversion) {
      const group = groupBy(_rowData, 'usageType');
      console.log({ group });
    }
    setRowData(_rowData);
    allDataRef.current = _rowData;
  }, [allDataQuery, allSetupObjectsQuery, renderType]);

  useEffect(() => {
    const metadataMap: Record<string, IMetadata[]> = {
      [SetupRenderType.Approval]: [
        ...getApprovalCriteriaMetadata({
          entityDef: entityDefQuery?.data,
          selectionMap: selectOptionsQuery.data
        }),
        ...getApprovalProcessMetadata({
          entityDef: entityDefQuery?.data,
          selectionMap: selectOptionsQuery.data
        })
      ],
      [SetupRenderType.Attribute]: getAttributeMetadata({ entityDef: entityDefQuery?.data }),
      [SetupRenderType.AttributeGroup]: getAttributeGroupMetadata({ entityDef: entityDefQuery?.data }),
      [SetupRenderType.Category]: getCategoryMetadata({ entityDef: entityDefQuery.data }),
      [SetupRenderType.FeatureGroup]: getFeatureGroupMetadata({ entityDef: entityDefQuery?.data }),
      [SetupRenderType.FeatureOffering]: getFeatureOfferingMetadata({}),
      [SetupRenderType.OptionGroup]: getOptionGroupMetadata({ entityDef: entityDefQuery.data }),
      [SetupRenderType.PriceDimension]: getDimensionMetadata({ entityDef: entityDefQuery?.data }),
      [SetupRenderType.PriceRecipe]: getPriceRecipeMetadata({ entityDef: entityDefQuery?.data, token: token }),
      [SetupRenderType.ProductRule]: getProductRuleMetadata(),
      [SetupRenderType.UnitOfMeasure]: getUomMetadata({ entityDef: entityDefQuery?.data }),
      [SetupRenderType.UnitOfMeasureConversion]: getUomcMetadata({ entityDef: entityDefQuery?.data }),
      [SetupRenderType.RecordType]: getRecordTypeMetadata()
    };
    if (metadataMap[renderType])
      setMetadata(
        metadataMap[renderType].map((e, i) => (i == 0 ? { ...e, checkbox: true, checkboxSelection: true } : e))
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [renderType, entityDefQuery, selectOptionsQuery]);

  const handleSearchText = (val: string) => {
    setRowData(allDataRef.current.filter((item: any) => item?.name?.toLowerCase().includes(val.toLowerCase())));
  };

  const handleSearchFilter = (options: any) => {
    if ((allDataQuery || allSetupObjectsQuery)?.data) {
      setRowData(() =>
        (allDataQuery || allSetupObjectsQuery)?.data.filter((item: any) => {
          for (const key in options) {
            if (options[key] !== undefined) {
              const filterValue = options[key]?.toString().toLowerCase();
              const itemValue = item[key]?.toString().toLowerCase();
              if (!itemValue?.includes(filterValue)) {
                return false;
              }
            }
          }
          return true;
        })
      );
    }
  };

  const handleExecuteBulkAction = async (action: string) => {
    if (action === 'delete' && Object.keys(setupTypeMapPath).includes(renderType)) {
      const ids = selectedRows.map((item) => item.id);
      const response = await deleteSetupEntity({
        payload: ids,
        ...setupTypeMapPath[renderType]
      });
      dispatchResponseMessage({ response, entity: `${startCase(renderType)}(s)`, type: 'delete' });
      setSelectedRows([]);
    }
  };
  // console.log({allSetupObjectsQuery});

  const handleOpenModal = (mode: Mode, id?: string) => {
    setModalState({
      mode,
      data: id ? (allDataQuery || allSetupObjectsQuery).data.find((item: any) => item.id === id) : undefined
    });
  };

  const handleRefetch = () => {
    if (allDataQuery) allDataQuery.refetch();
    else allSetupObjectsQuery.refetch();
  };

  const handleCloseModal = () => setModalState(undefined);
  return (
    <CommonSetupLayout
      headingProps={{ title: startCase(entityName), entityName }}
      error={(allDataQuery || allSetupObjectsQuery).error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: renderType } : undefined}
      onCloseModal={handleCloseModal}
      onAddSetupEntity={() => handleOpenModal(Mode.Create)}
    >
      <Flex gap={8} className="size-full">
        <ProductFilterSidebar
          show={showFilter}
          onHide={() => setShowFilter(false)}
          allProducts={(allDataQuery || allSetupObjectsQuery)?.data}
          setFilteredProducts={setRowData}
          sectionsFields={['kvTags']}
        />
        <div className="size-full">
          <Table
            loading={(allDataQuery || allSetupObjectsQuery)?.isFetching}
            table={{
              rowData: rowData,
              columnDefs: mapTableColumns({
                fields: metadata,
                selectionMap: selectOptionsQuery?.data,
                ...rowActions,
                onView: (id: string) => {
                  router.push(`${routeName}/${id}`);
                  rowActions?.onView?.(id);
                },
                ...((entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) || disablePermission) && {
                  onEdit: (id: string) => handleOpenModal(Mode.Edit, id)
                }),
                ...((entityPermission?.permissionTypes?.includes(PermissionType.DELETE) || disablePermission) && {
                  onDelete: (id: string) => handleOpenModal(Mode.Delete, id)
                })
              }),
              rowSelection: 'multiple',
              rowMultiSelectWithClick: true,
              suppressRowClickSelection: true,
              onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
            }}
            tableActionsProps={{
              numBulkItems: selectedRows.length,
              objectName: EntityNames.Setup.attribute,
              onExecuteBulkActions: handleExecuteBulkAction,
              onFilter: handleSearchFilter,
              onClickFilter: () => setShowFilter(true),
              onReload: handleRefetch,
              onSearchValueChange: handleSearchText
            }}
          />
        </div>
      </Flex>
    </CommonSetupLayout>
  );
};

export default CommonSetupListPage;
