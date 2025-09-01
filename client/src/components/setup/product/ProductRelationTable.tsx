'use client';

import React, { useEffect, useState } from 'react';

import { ExportOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Flex, Space, theme } from 'antd';
import { find, flatMapDeep, map, startCase, uniqBy } from 'lodash';

import FeatureXAgentXTable from '@/components/catalog/view/FeatureXAgentXTable';
import {
  getAttributeGroupMetadata,
  getMatrixMetadata,
  getOptionGroupMetadata,
  getPriceListItemConsMetadata,
  getPriceListItemSubsMetadata,
  getProductMetadata,
  mapBundleOptionsTable
} from '@/components/common/metadata/setup';
import { getFeatureOfferingMetadata } from '@/components/common/metadata/setup/featureOffering';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ProductRenderType } from '@/constants/renderType';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetAllSetupObjectsQuery,
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetPriceListItemsByProductIdsQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct, ProductModelType, ProductType } from '@/types/setup/product';

import { Product } from '../productv2/type/product.type';

type Props = {
  product?: IProduct | Product;
  pli?: any;
  showTitle?: boolean;
  featureXTemplate?: IGroupTemplate;
  optionGrpTemplate?: IGroupTemplate;
  featureOfferingTemplate?: IGroupTemplate;
  haveExport?: boolean;
  tableHeight?: string;
  relatedEntityType: ProductRenderType;
  triggerRefetch?: number;

  // rowDetailRenderer(component) is detail of row and rowDetailParams is Props pass into rowDetailRenderer
  rowDetailRenderer?: React.FC<any>;
  rowDetailParams?: (p: any) => any; // eslint-disable-line

  filterRowData?: (data: any) => any[]; // eslint-disable-line
  onExport?: (data: any) => any; // eslint-disable-line
  onView?: (data: any, tab: ProductRenderType | 'optionGroup') => any; // eslint-disable-line
  onEdit?: (data: any, tab: ProductRenderType, mode: Mode) => any; // eslint-disable-line
  onDelete?: (data: any, tab: ProductRenderType, mode: Mode) => any; // eslint-disable-line
  onAddRelatedEntity?: (tab: ProductRenderType) => any; // eslint-disable-line
};

const ProductRelationTable: React.FC<Props> = ({ ...props }) => {
  const {
    pli,
    product,
    showTitle,
    featureXTemplate,
    optionGrpTemplate,
    featureOfferingTemplate,
    haveExport,
    tableHeight,
    triggerRefetch,
    rowDetailRenderer,
    relatedEntityType,
    onView,
    onEdit,
    onDelete,
    filterRowData,
    rowDetailParams,
    onAddRelatedEntity
  } = props;
  const { token } = theme.useToken();
  const user = useAppSelector((state) => state.auth.loggedInUser);

  const [allFields, setAllFields] = useState<any>([]);
  const [rowData, setRowData] = useState<any>([]);

  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });

  const objSettingEntity =
    relatedEntityType === ProductRenderType.Pricing
      ? 'priceListItem'
      : relatedEntityType === ProductRenderType.Features
        ? 'product'
        : null;
  const objectSettingsQuery = useGetMetabenchApiQuery(
    {
      pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=${objSettingEntity}`
    },
    { skip: !objSettingEntity }
  );

  const optionGrpDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.optionGroup, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: relatedEntityType !== ProductRenderType.Options
    }
  );
  const attributeGroupDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.attributeGroup, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: relatedEntityType !== ProductRenderType.Attributes
    }
  );
  const featureGroupDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.featureGroup, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: relatedEntityType !== ProductRenderType.Features
    }
  );
  const priceListItemDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.priceListItem, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: relatedEntityType !== ProductRenderType.Pricing
    }
  );
  const matrixDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.rateMatrix, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: relatedEntityType !== ProductRenderType.AssociatedMatrices
    }
  );
  const fxGroupAssociationsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${featureXTemplate?.id}` },
    { skip: relatedEntityType !== ProductRenderType.FeatureOffering || !featureXTemplate }
  );

  const allFeatureOfferingsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_type_fo}` },
    { skip: relatedEntityType !== ProductRenderType.FeatureOffering }
  );

  const allOptionGroupsQuery = useGetAllSetupObjectsQuery(
    { pathName: ApiPathNames.Setup.groupTemplate_by_type_og },
    { skip: !optionGrpTemplate?.id || relatedEntityType !== ProductRenderType.Options }
  );
  const allAttrGrpsQuery = useGetAllSetupObjectsQuery(
    { pathName: ApiPathNames.Setup.groupTemplate_by_type_ag },
    { skip: !product?.id || relatedEntityType !== ProductRenderType.Attributes }
  );
  const attributeGrpAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${product?.id}` },
    { skip: !product?.id }
  );
  const optionGroupsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${optionGrpTemplate?.id}` },
    { skip: !optionGrpTemplate?.id || relatedEntityType !== ProductRenderType.Options }
  );
  const featureGroupsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${featureOfferingTemplate?.id}` },
    { skip: !featureOfferingTemplate?.id || relatedEntityType !== ProductRenderType.Options }
  );

  const associatedFeaturesQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.featureOffering_groupTemplate}/${featureOfferingTemplate?.id}` },
    { skip: relatedEntityType !== ProductRenderType.Features || !featureOfferingTemplate?.id }
  );

  const plisByProdIdQuery = useGetPriceListItemsByProductIdsQuery(
    { model: pli?.model, productIds: [product?.id] },
    { skip: !product }
  );

  const matricesByPLItemIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.rateMatrix_by_PLI}/${pli?.id}` },
    { skip: !pli?.id }
  );

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (triggerRefetch && rowData) {
      if (relatedEntityType === ProductRenderType.Attributes) {
        attributeGrpAssocsQuery.refetch();
      } else if (relatedEntityType === ProductRenderType.Pricing) {
        plisByProdIdQuery.refetch();
      } else if (relatedEntityType === ProductRenderType.AssociatedMatrices) {
        matricesByPLItemIdQuery.refetch();
      } else if (relatedEntityType === ProductRenderType.Options) {
        optionGroupsQuery.refetch();
      } else if (relatedEntityType === ProductRenderType.Features) {
        featureGroupsQuery.refetch();
      } else if (relatedEntityType === ProductRenderType.FeatureOffering) {
        fxGroupAssociationsQuery.refetch();
      }
    }
    // eslint-disable-next-line
  }, [triggerRefetch]);

  useEffect(() => {
    if (relatedEntityType === ProductRenderType.Attributes && attributeGrpAssocsQuery.isSuccess) {
      setRowData(
        map(attributeGrpAssocsQuery.data.attributeGroups, (ag) =>
          find(allAttrGrpsQuery.data, (_ag) => _ag.id == ag.groupTemplateId)
        )
      );
      setAllFields(getAttributeGroupMetadata({ entityDef: attributeGroupDefQuery?.data }));
    } else if (relatedEntityType === ProductRenderType.Options && optionGroupsQuery.isSuccess) {
      setRowData(
        mapBundleOptionsTable(allOptionGroupsQuery.data, optionGroupsQuery.data?.optionGroups, product?.id) || []
      );
      setAllFields(getOptionGroupMetadata({ entityDef: optionGrpDefQuery?.data, fromProduct: true }));
    } else if (relatedEntityType === ProductRenderType.Pricing && plisByProdIdQuery.isSuccess) {
      setRowData(plisByProdIdQuery.data);
      setAllFields(
        pli?.model === ProductModelType.Consumption
          ? getPriceListItemConsMetadata({
              allProducts: allProductsQuery?.data,
              entityDef: priceListItemDefQuery?.data,
              selectionMap: selectOptionsQuery?.data
            })
          : getPriceListItemSubsMetadata({
              allProducts: allProductsQuery?.data,
              entityDef: priceListItemDefQuery?.data,
              selectionMap: selectOptionsQuery?.data,
              token
            })
      );
    } else if (relatedEntityType === ProductRenderType.AssociatedMatrices && matricesByPLItemIdQuery.isSuccess) {
      setRowData(matricesByPLItemIdQuery.data);
      setAllFields(getMatrixMetadata({ entityDef: matrixDefQuery.data }));
    } else if (relatedEntityType === ProductRenderType.Features && associatedFeaturesQuery.isSuccess) {
      setRowData(associatedFeaturesQuery.data.features);
      setAllFields(getProductMetadata(selectOptionsQuery.data));
    } else if (
      relatedEntityType === ProductRenderType.FeatureOffering &&
      fxGroupAssociationsQuery.isSuccess &&
      allFeatureOfferingsQuery.isSuccess
    ) {
      const _rowData = flatMapDeep(
        uniqBy(fxGroupAssociationsQuery.data.featureOfferingResponseDTOS, 'groupTemplateId') as any[],
        (item) => {
          const _fo = find(allFeatureOfferingsQuery.data, (fo) => fo.id === item.groupTemplateId);
          return [
            {
              name: _fo?.name,
              tree: [_fo?.id]
            },
            ...map(item.features, (feature) => ({ name: feature?.name, tree: [_fo?.id, feature?.id] })),
            ...map(item.addonsFeatures, (feature) => ({ name: feature?.name, tree: [_fo?.id, feature?.id] })),
            ...map(item.defaultFeatures, (feature) => ({ name: feature?.name, tree: [_fo?.id, feature?.id] }))
          ];
        }
      );
      setRowData(_rowData);
      setAllFields(getFeatureOfferingMetadata({}).filter((f) => f.name !== 'name'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    associatedFeaturesQuery,
    optionGroupsQuery,
    allOptionGroupsQuery,
    attributeGroupDefQuery,
    featureGroupDefQuery,
    matricesByPLItemIdQuery,
    matrixDefQuery,
    optionGrpDefQuery,
    priceListItemDefQuery,
    attributeGrpAssocsQuery,
    allAttrGrpsQuery,
    plisByProdIdQuery,
    product,
    relatedEntityType,
    selectOptionsQuery,
    allFeatureOfferingsQuery,
    fxGroupAssociationsQuery
  ]);

  const handleEdit = (id: string) => {
    if (relatedEntityType === ProductRenderType.Pricing) {
      const data = (plisByProdIdQuery?.data ?? []).find((item: any) => item.id === id);
      onEdit?.(data, relatedEntityType as ProductRenderType, Mode.Edit);
    }
    if (relatedEntityType === ProductRenderType.Attributes) {
      const data = rowData.find((item: any) => item.id === id);
      onEdit?.(data, relatedEntityType as ProductRenderType, Mode.Edit);
    }
    if (relatedEntityType === ProductRenderType.Features) {
      const data = (associatedFeaturesQuery?.data ?? []).find((item: any) => item.id === id);
      onEdit?.(data, relatedEntityType as ProductRenderType, Mode.Edit);
    }
    if (relatedEntityType === ProductRenderType.AssociatedMatrices) {
      const data = find(matricesByPLItemIdQuery?.data, (item: any) => item.id === id);
      onEdit?.(data, relatedEntityType as ProductRenderType, Mode.Edit);
    }
  };

  const handleDelete = (id: string) => {
    const data = rowData.find((item: any) => item.id === id);
    if (data) {
      onDelete?.(data, relatedEntityType as ProductRenderType, Mode.Delete);
    }
  };

  const handleClickAddEntity = () => {
    onAddRelatedEntity?.(relatedEntityType as ProductRenderType);
  };
  const handleView = (id: string) => {
    let type: ProductRenderType | 'optionGroup' = relatedEntityType;
    if (relatedEntityType == ProductRenderType.Options) {
      const found = find(rowData, (r) => r.id === id);
      type = found?.type == 'OptionGroup' ? 'optionGroup' : relatedEntityType;
    }
    onView?.(id, type);
  };

  return (
    <>
      <Flex align="center" justify={showTitle ? 'space-between' : 'flex-end'} className="mb-2">
        {showTitle && <Title>{startCase(relatedEntityType)}</Title>}

        {/* <div>
          {relatedEntityType === ProductRenderType.FeatureOffering && (
            <Tabs
              className="[&_.ant-tabs-nav]:m-0 mt-2"
              size="small"
              onChange={(key) => setFeatureOfferingViewType(key as 'table' | 'catalog')}
              items={['table', 'catalog'].map((layout) => ({
                id: layout,
                key: layout,
                label: startCase(layout)
              }))}
            />
          )}
        </div> */}

        <Space>
          {onAddRelatedEntity && (
            <Button
              type="text"
              icon={<PlusCircleOutlined />}
              onClick={handleClickAddEntity}
              disabled={
                relatedEntityType === ProductRenderType.Pricing &&
                (rowData?.[0]?.productType?.toLowerCase() === ProductType.FeatureOffering.toLowerCase() ||
                  rowData?.[0]?.productType?.toLowerCase() === ProductType.AgentOffering.toLowerCase() ||
                  rowData?.[0]?.productType?.toLowerCase() === ProductType.FeatureX.toLowerCase() ||
                  rowData?.[0]?.productType?.toLowerCase() === ProductType.AgentX.toLowerCase()) &&
                rowData?.length > 0
              }
            >
              Add
            </Button>
          )}

          {haveExport && (
            <Button type="text" icon={<ExportOutlined />} onClick={() => {}}>
              Export
            </Button>
          )}
        </Space>
      </Flex>
      <div style={{ height: tableHeight ?? 'calc(100% - 44px)' }}>
        {relatedEntityType !== ProductRenderType.FeatureOffering && (
          <Table
            loading={
              associatedFeaturesQuery.isFetching || plisByProdIdQuery.isFetching || matricesByPLItemIdQuery.isFetching
            }
            // tableActionsProps={{
            //   hiddenDropdown: true
            // }}
            table={{
              columnDefs: mapTableColumns({
                fields: allFields,
                objectSettings:
                  relatedEntityType === ProductRenderType.Pricing || ProductRenderType.Features
                    ? find(
                        objectSettingsQuery.data,
                        (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === objSettingEntity
                      )?.listFields
                    : undefined,
                selectionMap: selectOptionsQuery?.data,
                onView: onView ? handleView : undefined,
                onEdit: onEdit ? handleEdit : undefined,
                onDelete: onDelete ? handleDelete : undefined,
                hideActions() {
                  return [ProductRenderType.FeatureOffering].includes(relatedEntityType) ? ['onDelete', 'onView'] : [];
                }
              }),
              rowData: filterRowData ? filterRowData(rowData) : rowData,
              treeData: [ProductRenderType.Options, ProductRenderType.FeatureOffering].includes(relatedEntityType),
              ...([ProductRenderType.Options, ProductRenderType.FeatureOffering].includes(relatedEntityType) && {
                getDataPath: (data: any) => data.tree,
                autoGroupColumnDef: {
                  field: 'name',
                  headerName: 'Name'
                }
              }),
              masterDetail: relatedEntityType === ProductRenderType.Pricing,
              isRowMaster: (_pli) =>
                _pli.productType === ProductType.AgentX ||
                _pli?.rateMatrixEnabled ||
                (ProductRenderType.Pricing && pli?.model === ProductModelType.Consumption),
              detailCellRenderer: rowDetailRenderer,
              detailCellRendererParams: rowDetailParams
            }}
          />
        )}
        {relatedEntityType === ProductRenderType.FeatureOffering && (
          <FeatureXAgentXTable type="FeatureX" readOnly productId={featureXTemplate?.product?.id as string} />
        )}
      </div>
    </>
  );
};

export default ProductRelationTable;
