'use client';

import React, { useEffect, useState } from 'react';

import { PlusCircleOutlined, SaveOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { each, find, isArray, isEmpty, map } from 'lodash';

import { getBillingSchedulesMetadata } from '@/components/common/metadata/billing/billing';
import {
  getRevEntitlementPlanFtrMetadata,
  getRevEntitlementPlanMetadata,
  getRevEntitlementPlanPxAdjMetadata,
  getRevEntitlementPlanPxMetadata,
  getRevEntitlementPlanTxMetadata,
  getRevEntitlementPrefMetadata
} from '@/components/common/metadata/qSmart';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { QSmartRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetMetabenchObjByNameQuery,
  useGetQSmartObjectQuery,
  useGetQSmartObjectsByParentQuery,
  useGetRatingObjectQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  useGetSmartQuoteDataByTypeQuery,
  useUpdateQSmartObjectMutation
} from '@/redux/actions';
import { Mode } from '@/types/modal';

import { getMatrixColumns, getPathNameByChildType } from './qSmartHelper';
import { getAggregatorsMetadata, getMatrixMetadata, getUsageCollectorsMetadata } from '../revenueEntitlement/metadata';

type Props = {
  // relatedData: any[];
  currencyCode?: string;
  planData?: any;
  parentData?: any;
  childType: string;
  parentType?: QSmartRenderType;
  onView: (data: any, tab: QSmartRenderType) => any; // eslint-disable-line
  onCustom?: (data: any, tab: QSmartRenderType, mode: Mode) => any; // eslint-disable-line
  onEdit?: (data: any, tab: QSmartRenderType, mode: Mode) => any; // eslint-disable-line
  onDelete?: (data: any, tab: QSmartRenderType, mode: Mode) => any; // eslint-disable-line
  onAddChild?: (tab: QSmartRenderType) => any; // eslint-disable-line
  child1Id?: string | undefined;
  entitlementId?: string | undefined;
};

const RevenueEntitlementRelationTable: React.FC<Props> = ({ ...props }) => {
  const {
    currencyCode,
    planData,
    parentData,
    childType,
    parentType,
    onView,
    onDelete,
    onEdit,
    onAddChild,
    onCustom,
    child1Id,
    entitlementId
  } = props;

  const [allFields, setAllFields] = useState<any>([]);
  const [allRows, setAllRows] = useState<any>([]);
  const [matrixFields, setMatrixFields] = useState<any>([]);

  const [update] = useUpdateQSmartObjectMutation();

  const pathName = getPathNameByChildType({ childType, parentId: parentData?.id });

  const getByParentQuery = useGetQSmartObjectsByParentQuery(
    { pathName },
    { skip: !pathName || !parentData?.id || QSmartRenderType.BillingSchedules === childType }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const planEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.plan, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: QSmartRenderType.Plan !== childType
    }
  );
  const planAdjEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.plan_adj, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: QSmartRenderType.Adjustment !== childType
    }
  );
  const planFtrEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.plan_ftr, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: QSmartRenderType.Feature !== childType
    }
  );
  const planPxMxEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.plan_mx, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: QSmartRenderType.Matrix !== childType
    }
  );
  const planPxEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.plan_px, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: QSmartRenderType.Pricing !== childType
    }
  );
  const planTxEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.plan_tx, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: QSmartRenderType.Transaction !== childType
    }
  );
  const subsPrefEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.QSmart.entitlement_pref, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: QSmartRenderType.Preference !== childType
    }
  );

  const billingSchedulesQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { entitlementid: entitlementId, planid: child1Id },
      limit: 100,
      offset: 0,
      type: 'billingschedule'
    },
    {
      skip: QSmartRenderType.BillingSchedules !== childType || !entitlementId || !child1Id
    }
  );

  const rateUsagesQuery = useGetRatingObjectQuery(
    { pathName: `${ApiPathNames.Rating.usageCollectors}?aggregator=${parentData?.id}` },
    { skip: childType !== QSmartRenderType.UsageCollectors }
  );

  const scopeNumber = parentData?.planFeatureNumber || planData?.planNumber;
  const aggregatorsQuery = useGetRatingObjectQuery(
    { pathName: `${ApiPathNames.Rating.usageaAggregators}?scopenumber=${scopeNumber}` },
    { skip: childType !== QSmartRenderType.Aggregators }
  );
  const planFeatureMatricesQuery = useGetQSmartObjectQuery(
    { pathName: `plan-matrix-entries/plan-feature/${parentData?.id}` },
    { skip: !parentData?.id || QSmartRenderType.Matrix !== childType || !parentData?.planFeatureNumber }
  );
  const planMatricesQuery = useGetQSmartObjectQuery(
    { pathName: `plan-matrix-entries/plan/${parentData?.id}` },
    { skip: !parentData?.id || QSmartRenderType.Matrix !== childType || !parentData?.planNumber }
  );
  const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });

  // console.log({parentData, childType, parentType});

  useEffect(() => {
    if (
      (QSmartRenderType.Matrix === childType &&
        ((planMatricesQuery.isSuccess && parentData?.planNumber) ||
          (planFeatureMatricesQuery.isSuccess && parentData?.planFeatureNumber))) ||
      (QSmartRenderType.Aggregators === parentType && parentData)
    ) {
      const data =
        QSmartRenderType.Aggregators === parentType
          ? parentData
          : planMatricesQuery.data || planFeatureMatricesQuery.data;

      const targetAGEntriesFieldName =
        QSmartRenderType.Aggregators === parentType ? 'metadataAttributes' : 'agMatrixEntries';
      const columns = getMatrixColumns({
        data: QSmartRenderType.Aggregators === parentType ? data : data?.[0],
        targetAGEntriesFieldName
      });

      const rows: any[] = [];
      if (QSmartRenderType.Aggregators === parentType) {
        let row: any = {};
        each(data?.[targetAGEntriesFieldName], (entry: any) => {
          row[entry.attributeName] = entry.attributeValueName;
          row['priceUOM'] = data.uomCode;
          row['price'] = data.totalRawUsage;
          row['currencyIsoCode'] = parentData?.currencyIsoCode;
        });
        rows.push(row);
      } else {
        each(data, (item: any) => {
          let row: any = {};
          each(item?.[targetAGEntriesFieldName], (entry: any) => {
            row[entry.attributeName] = entry.attributeValueName;
            row['priceUOM'] = find(allUoMsQuery.data, (e) => e.id == item.priceUOM)?.name || '';
            row['price'] = item.price;
            row['currencyIsoCode'] = parentData?.currencyIsoCode;
          });
          rows.push(row);
        });
      }

      setMatrixFields(columns);
      setAllRows(rows);
      // console.log('rows:', rows);
      // console.log('childType:', childType);
    }
  }, [aggregatorsQuery, allUoMsQuery, childType, parentType, planMatricesQuery, planFeatureMatricesQuery, parentData]);

  useEffect(() => {
    if (QSmartRenderType.BillingSchedules === childType) {
      if (billingSchedulesQuery?.data?.results) {
        setAllRows(billingSchedulesQuery.data.results);
      }
    } else if (QSmartRenderType.UsageCollectors === childType) {
      setAllRows(rateUsagesQuery?.data);
    } else if (QSmartRenderType.Aggregators === childType) {
      const mapped = map(aggregatorsQuery?.data, (e) => ({ ...e, currencyCode }));
      setAllRows(mapped);
    } else if (QSmartRenderType.Matrix !== childType && getByParentQuery?.isSuccess) {
      setAllRows(isArray(getByParentQuery?.data) ? getByParentQuery?.data : []);
    }
  }, [childType, getByParentQuery, billingSchedulesQuery, rateUsagesQuery, aggregatorsQuery, currencyCode]);

  useEffect(() => {
    setAllFields(() => {
      switch (childType) {
        case QSmartRenderType.Adjustment:
          return getRevEntitlementPlanPxAdjMetadata({ entityDef: planAdjEntityDefQuery?.data });
        case QSmartRenderType.Feature:
          return getRevEntitlementPlanFtrMetadata({ entityDef: planFtrEntityDefQuery?.data });
        case QSmartRenderType.Matrix:
          // return getRevEntitlementPlanPxMxMetadata({ entityDef: planPxMxEntityDefQuery?.data });
          return getMatrixMetadata();
        case QSmartRenderType.Plan:
          return getRevEntitlementPlanMetadata({ entityDef: planEntityDefQuery?.data });
        case QSmartRenderType.Pricing:
          return getRevEntitlementPlanPxMetadata({ entityDef: planPxEntityDefQuery?.data });
        case QSmartRenderType.Preference:
          return getRevEntitlementPrefMetadata({ entityDef: subsPrefEntityDefQuery?.data });
        case QSmartRenderType.Transaction:
          return getRevEntitlementPlanTxMetadata({ entityDef: planTxEntityDefQuery?.data });
        case QSmartRenderType.BillingSchedules:
          return getBillingSchedulesMetadata();
        case QSmartRenderType.UsageCollectors:
          return getUsageCollectorsMetadata({});
        case QSmartRenderType.Aggregators:
          return getAggregatorsMetadata();
        default:
          return [];
      }
    });
  }, [
    childType,
    currencyCode,
    planEntityDefQuery,
    planAdjEntityDefQuery,
    planFtrEntityDefQuery,
    planPxEntityDefQuery,
    planPxMxEntityDefQuery,
    planTxEntityDefQuery,
    subsPrefEntityDefQuery
  ]);

  const handleEdit = (id: string) => {
    const data = allRows.find((item: any) => item.id === id);
    if (data && onEdit) {
      onEdit(data, childType as QSmartRenderType, Mode.Edit);
    }
  };

  const handleCustom = (id: string) => {
    const data = allRows.find((item: any) => item.id === id);
    if (data && onCustom) {
      onCustom(data, childType as QSmartRenderType, Mode.Custom);
    }
  };

  const handleDelete = (id: string) => {
    const data = allRows.find((item: any) => item.id === id);
    if (data && onDelete) {
      onDelete(data, childType as QSmartRenderType, Mode.Delete);
    }
  };

  const handleAddEntity = () => {
    if (onAddChild) {
      onAddChild(childType as QSmartRenderType);
    }
  };

  const onActivated = async (data: any) => {
    const payload = {
      ...data,
      status: 'activated'
    };
    const response: any = await update({
      pathName: QSmartRenderType.Plan === childType ? ApiPathNames.QSmart.plan : ApiPathNames.QSmart.plan_feature,
      payload
    });
    const status = response?.data?.statusCode;
    if (status === 200 || status === 201) {
      dispatchResponseMessage({
        response: '',
        entity: ApiPathNames.QSmart.plan,
        messageType: 'info',
        name: '',
        infoMessage: (
          <>
            Updated {ApiPathNames.QSmart.revenue_entitlement} <b>{payload.name}</b> changes successfully
          </>
        )
      });
      getByParentQuery.refetch();
    }
  };

  return (
    <>
      <Flex align="center" justify="flex-end" className="mb-2">
        {onAddChild && (
          <Button icon={<PlusCircleOutlined />} onClick={handleAddEntity}>
            Add
          </Button>
        )}
      </Flex>
      {QSmartRenderType.Matrix === childType && (
        <Table
          loading={planFeatureMatricesQuery.isLoading || planMatricesQuery.isLoading}
          table={{
            rowClass: 'overflow-y-auto',
            columnDefs: mapTableColumns({
              fields: matrixFields
            }),
            rowData: !isEmpty(allRows) ? allRows : []
          }}
        />
      )}
      {QSmartRenderType.Matrix !== childType && (
        <Table
          loading={QSmartRenderType.BillingSchedules === childType ? billingSchedulesQuery.isLoading : undefined}
          error={QSmartRenderType.BillingSchedules === childType ? billingSchedulesQuery.error : undefined}
          table={{
            rowClass: 'overflow-y-auto',
            columnDefs: mapTableColumns({
              fields: allFields,
              selectionMap: selectOptionsQuery?.data,
              onView: (id: string) => {
                if (QSmartRenderType.BillingSchedules === childType) {
                  onView?.(id, QSmartRenderType.BillingSchedules);
                } else {
                  onView?.(id, childType as QSmartRenderType);
                }
              },
              ...(onCustom && { onCustom: handleCustom }),
              ...(onEdit && { onEdit: handleEdit }),
              ...(onDelete && { onDelete: handleDelete }),
              ...((QSmartRenderType.Plan === childType || QSmartRenderType.Feature === childType) && {
                customActions: (data: any) => [
                  {
                    tooltipProps: {
                      title: 'Activate'
                    },
                    buttonProps: { icon: <SaveOutlined />, onClick: () => onActivated(data) },
                    hide:
                      parentData?.status?.toLowerCase() !== 'activated' ||
                      data?.status?.toLowerCase() !== 'created' ||
                      !data?.hasPricing
                  }
                ]
              })
            }),
            rowData: !isEmpty(allRows) ? allRows : []
          }}
        />
      )}
    </>
  );
};

export default RevenueEntitlementRelationTable;
