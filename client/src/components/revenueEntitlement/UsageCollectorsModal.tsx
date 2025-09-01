import React, { useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { Form } from 'antd';
import { filter, find, flatMap, isEmpty } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useGetAllCrmObjectsQuery,
  useGetRatingObjectQuery,
  useGetSetupObjectQuery,
  usePostRatingObjectMutation
} from '@/redux/actions';
import qSmartAPI, { useGetQSmartObjectQuery } from '@/redux/actions/qSmartAPI';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { IAccount } from '@/types/crm/account';
import { IRevenueEntitlement } from '@/types/revenueEntitlement';
import { IUnitOfMeasure } from '@/types/setup/uom';

import { getDynamicColumns, getUsageCollectorsMetadata } from './metadata';
import FormItemsRenderer from '../common/form/FormItemsRenderer';
import { mapTableColumns } from '../common/table/tableHelper';
import Modal from '../custom/Modal';
import Table from '../custom/Table';
import { Title } from '../custom/Typography';

type Props = {
  revenueEntitlement: IRevenueEntitlement;
  onClose: () => void;
};
const UsageCollectorsModal: React.FC<Props> = ({ revenueEntitlement, onClose }) => {
  const dispatch = useAppDispatch();
  const gridApiRef = React.useRef<GridApi | null>(null);
  const [usageForm] = Form.useForm();
  const scopeNumber = Form.useWatch('scopeNumber', usageForm);

  // STATES
  const [planId, setPlanId] = React.useState<string>();
  const [planMatrixID, setPlanMatrixID] = React.useState<string>();
  const [planFeatureId, setPlanFeatureId] = React.useState<string>();
  const [planComponentId, setPlanComponentId] = React.useState<string>();
  const [isValid, setIsValid] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [attributeRows, setAttributeRows] = React.useState<
    { id: String; attributeGroupName1: string; attributeGroupName2: string; price: number }[]
  >([]);
  const [costComponentRows, setCostComponentRows] = React.useState<any[]>([]);
  const [editedCostComponentRows, setEditedCostComponentRows] = React.useState<any[]>([]);
  const [uoms, setUoms] = useState<IUnitOfMeasure[]>([]);

  // QUERIES
  const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const planMatricesByFeatureQuery = useGetQSmartObjectQuery(
    { pathName: `plan-matrix-entries/plan-feature/${planId}` },
    { skip: !isValid || !planId }
  );

  const planMatricesQuery = useGetQSmartObjectQuery(
    { pathName: `plan-matrix-entries/plan/${planMatrixID}` },
    { skip: !isValid || !planMatrixID }
  );

  const costCompomentByFeatureQuery = useGetQSmartObjectQuery(
    { pathName: `plan-cost-components/plan-feature/${planFeatureId}` },
    { skip: !isValid || !planFeatureId }
  );

  const costCompomentQuery = useGetQSmartObjectQuery(
    { pathName: `plan-cost-components/plan/${planComponentId}` },
    { skip: !planComponentId || !isValid }
  );

  useGetRatingObjectQuery({ pathName: 'usageaggregators' });

  // eslint-disable-next-line no-unused-vars
  const [upsert] = usePostRatingObjectMutation();

  // EFFECTS
  React.useEffect(() => {
    if (!revenueEntitlement || !allAccountsQuery.data) return;
    const account = allAccountsQuery.data.data.find((acc: IAccount) => acc.id === revenueEntitlement.accountId);
    usageForm.setFieldValue('accountNumber', account.accountNumber);
  }, [usageForm, revenueEntitlement, allAccountsQuery]);

  React.useEffect(() => {
    if (planMatricesByFeatureQuery.data) {
      const priceUom = find(
        planMatricesByFeatureQuery.data,
        (e) => e.priceUOM !== undefined && e.priceUOM !== null
      )?.priceUOM;
      const usageType = find(allUoMsQuery.data, (e) => e.id === priceUom)?.usageType;
      const filteredUoms = filter(allUoMsQuery.data, (e) => e.usageType === usageType);
      setUoms(filteredUoms);

      setAttributeRows(
        planMatricesByFeatureQuery.data.map(({ id, agMatrixEntries, price }: any) => ({
          id,
          attributeName1: agMatrixEntries[0].attributeValueName,
          ...(agMatrixEntries?.[1]?.attributeValueName && { attributeName2: agMatrixEntries[1].attributeValueName }),
          price
        }))
      );
    }
  }, [allUoMsQuery, planMatricesByFeatureQuery]);

  React.useEffect(() => {
    if (planMatricesQuery.data) {
      const priceUom = find(planMatricesQuery.data, (e) => e.priceUOM !== undefined && e.priceUOM !== null)?.priceUOM;
      const usageType = find(allUoMsQuery.data, (e) => e.id === priceUom)?.usageType;
      const filteredUoms = filter(allUoMsQuery.data, (e) => e.usageType === usageType);
      setUoms(filteredUoms);

      setAttributeRows(
        planMatricesQuery.data.map(({ id, agMatrixEntries, price }: any) => ({
          id,
          attributeName1: agMatrixEntries[0].attributeValueName,
          ...(agMatrixEntries?.[1]?.attributeValueName && { attributeName2: agMatrixEntries[1].attributeValueName }),
          price
        }))
      );
    }
  }, [allUoMsQuery, planMatricesQuery]);

  React.useEffect(() => {
    if (!isEmpty(costCompomentByFeatureQuery.data) && Array.isArray(costCompomentByFeatureQuery.data)) {
      setCostComponentRows(costCompomentByFeatureQuery.data);
      // Initialize editedCostComponentRows with proper null check
      setEditedCostComponentRows(
        costCompomentByFeatureQuery.data.map((row) => ({
          ...row,
          usage: row.usage || 0
        }))
      );
    }
  }, [costCompomentByFeatureQuery]);

  React.useEffect(() => {
    if (!isEmpty(costCompomentQuery.data) && Array.isArray(costCompomentQuery.data)) {
      setCostComponentRows(costCompomentQuery.data);
      // Initialize editedCostComponentRows with proper null check
      setEditedCostComponentRows(
        costCompomentQuery.data.map((row) => ({
          ...row,
          usage: row.usage || 0
        }))
      );
    }
  }, [costCompomentQuery]);

  // METHODS
  const onFinish = async (values: Record<string, any>) => {
    //console.log("Form values:", values);

    setIsLoading(true);
    const selectedAttributes = gridApiRef.current?.getSelectedRows();
    const metadataAttributes = flatMap(selectedAttributes, (row: any) => {
      const attribute = find(planMatricesByFeatureQuery?.data || planMatricesQuery?.data, (item) => item.id === row.id);

      return attribute.agMatrixEntries.map(({ attributeGroupName, attributeValueName }: any) => ({
        attributeGroupName,
        attributeValueName
      }));
    });

    // Map cost components to costComponentConsumptions
    const costComponentConsumptions = editedCostComponentRows
      .filter((row) => row.usage > 0) // Only include rows with usage > 0
      .map((row) => ({
        componentName: row.costComponentName,
        productCode: row.productName,
        uomCode: row.uomName,
        rawUsage: row.usage || 0
      }));

    const payload = {
      accountNumber: values.accountNumber,
      scopeNumber: values.scopeNumber,
      timestamp: Math.floor(new Date(values.timestamp)?.getTime()),
      uomCode: values.uomCode || find(allUoMsQuery.data, (uom) => uom.id === values.uom)?.uomCode,
      rawUsage: values.rawUsage || 0,
      status: 'draft',
      metadataAttributes,
      costComponentConsumptions
    };

    //console.log("Final mapped payload:", payload);
    const response: any = await upsert({ payload, pathName: '/usagecollectors' });
    dispatchResponseMessage({ response, entity: 'Usage Collector' });
    setIsLoading(false);
    onClose();
  };

  const validate = async () => {
    setIsLoading(true);
    await usageForm.validateFields();
    const response = await dispatch(
      qSmartAPI.endpoints.getQSmartObject.initiate(
        {
          pathName: ApiPathNames.QSmart.plan + `/by-number?planNumber=${scopeNumber}`
        },
        { forceRefetch: true }
      )
    );

    if (response.data && response.data.planFeatureNumber) {
      setPlanFeatureId(response.data.id);
      setPlanId(response.data.id);
      setIsValid(true);
    } else {
      setPlanMatrixID(response.data.id);
      setPlanComponentId(response.data.id);
      setIsValid(true);
    }

    setIsLoading(false);
  };

  const onOk = () => {
    if (isValid) {
      usageForm.submit();
      return;
    }
    validate();
  };

  const getCostComponentMetadata = () => {
    const cols: IMetadata[] = [
      {
        name: 'productName',
        label: 'Product Name',
        type: FieldDataTypes.input,
        isEditable: false,
        isViewable: true
      },
      {
        name: 'costComponentName',
        label: 'Cost Component',
        type: FieldDataTypes.input,
        isEditable: false,
        isViewable: true
      },
      {
        name: 'price',
        label: 'Price',
        type: FieldDataTypes.input,
        isEditable: false,
        isViewable: true
      },
      {
        name: 'uomName',
        label: 'UoM',
        type: FieldDataTypes.input,
        isEditable: false,
        isViewable: true
      },
      {
        name: 'usage',
        label: 'Usage',
        type: FieldDataTypes.inputNumber,
        isEditable: true,
        isViewable: true,
        // Always editable input field
        cellRenderer: (params: any) => {
          const rowIndex = params.node.rowIndex;
          const currentRow = editedCostComponentRows[rowIndex];
          const currentValue = currentRow?.usage || 0;

          return React.createElement('input', {
            type: 'number',
            value: currentValue,
            onChange: (e: any) => {
              const newValue = parseFloat(e.target.value) || 0;

              // Update editedCostComponentRows immediately
              setEditedCostComponentRows((prevRows) => {
                const newRows = [...prevRows];
                if (newRows[rowIndex]) {
                  newRows[rowIndex] = {
                    ...newRows[rowIndex],
                    usage: newValue
                  };
                }
                return newRows;
              });

              // Also update costComponentRows for display consistency
              setCostComponentRows((prevRows) => {
                const newRows = [...prevRows];
                if (newRows[rowIndex]) {
                  newRows[rowIndex] = {
                    ...newRows[rowIndex],
                    usage: newValue
                  };
                }
                return newRows;
              });
            },
            style: {
              width: '100%',
              border: 'none',
              outline: 'none',
              padding: '8px',
              background: 'transparent'
            },
            placeholder: '0',
            min: 0,
            step: 0.01
          });
        }
      }
    ];
    return cols;
  };

  return (
    <Modal
      open
      onCancel={onClose}
      title="Usage Collectors"
      width={700}
      okText={isValid ? 'Save' : 'Validate'}
      onOk={onOk}
      okButtonProps={{ loading: isLoading }}
    >
      <Form form={usageForm} layout="vertical" onFinish={onFinish} className="mb-3">
        <FormItemsRenderer
          fields={filter(
            getUsageCollectorsMetadata({
              isValid,
              uoms,
              accounts: allAccountsQuery.data?.data
            }),
            (e) => e.isEditable
          )}
        />
      </Form>

      {!isEmpty(attributeRows) && (
        <Table
          table={{
            rowData: attributeRows,
            columnDefs: mapTableColumns({ fields: getDynamicColumns(attributeRows, 'attributeName') }),
            onGridReady: (e) => (gridApiRef.current = e.api),
            onRowClicked: (e) => {
              e.api.deselectAll();
              e.node.setSelected(true);
              e.api.forEachNode((node) => node.setData({ ...node.data, checked: false }));
              e.node.setData({ ...e.data, checked: true });
            }
          }}
        />
      )}

      {!isEmpty(costComponentRows) && (
        <>
          <Title className="mb-2" style={{ margin: '8px 0' }}>
            Cost Components
          </Title>
          <Table
            table={{
              rowData: costComponentRows,
              columnDefs: mapTableColumns({ fields: getCostComponentMetadata() })
            }}
          />
        </>
      )}
    </Modal>
  );
};

export default UsageCollectorsModal;
