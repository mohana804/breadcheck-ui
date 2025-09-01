import React, { useEffect, useRef, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { each, filter, includes, map } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { getLineItemMetadata } from '@/components/common/metadata/pricing';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import useCatalog from '@/hooks/useCatalog';
import { useGetSelectOptionsQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { ProductType } from '@/types/setup';

import { EditedBundle } from '../../modal/CustomerBundleModal';

const lookupValue = (mappings: any, key: any) => {
  return mappings[key];
};

const lookupKey = (mappings: any, name: any) => {
  const keys = Object.keys(mappings);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    if (mappings[key] === name) {
      return key;
    }
  }
};
type Props = {
  editedBundle?: EditedBundle;
  onCancel: () => any;
  onNextStep: () => any;
  onBackStep: () => any;
  setEditedBundle: React.Dispatch<React.SetStateAction<EditedBundle | undefined>>;
};
const BundleBagStep: React.FC<Props> = ({ editedBundle, onCancel, onNextStep, onBackStep, setEditedBundle }) => {
  const gridRef = useRef<GridApi | null>(null);
  const { repriceLineItems, fetching } = useCatalog();

  const [editFields] = useState(['listPrice', 'basePrice', 'adjustmentType', 'adjustmentValue', 'quantity']);
  const [allFields, setAllFields] = useState<IMetadata[]>([]);

  const selectionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (selectionsQuery.data) {
      const filteredFields: IMetadata[] = map(
        filter(getLineItemMetadata({}), (field) => !includes(editFields, field.name)),
        (field) => ({ ...field, hide: field.name !== 'productName' })
      );
      const isRollDown = editedBundle?.priceListItem?.bundleRollDown;
      each(editFields, (field) => {
        let fieldMetadata: IMetadata = {
          name: field,
          type: FieldDataTypes.inputNumber,
          hide: false,
          isEditable: false,
          isViewable: true,
          cellEditor: 'agNumberCellEditor',
          editable: (param: any) => {
            if (isRollDown) {
              return param.data.productType == ProductType.CustomerBundle;
            } else {
              return ['adjustmentValue', 'quantity'].includes(field);
            }
          }
        };
        if (field == 'adjustmentType') {
          const adjustmentTypeMap: any = {};
          each(selectionsQuery.data?.[SelectionNames.Setup.Pli.Subs.adjustment_type], (item) => {
            adjustmentTypeMap[item.selectValue] = item.displayName;
          });
          fieldMetadata = {
            name: 'adjustmentType',
            type: FieldDataTypes.picklist,
            isEditable: true,
            isViewable: true,
            cellEditor: 'agSelectCellEditor',
            cellEditorParams: { values: Object.keys(adjustmentTypeMap) },
            valueFormatter: (params: any) => lookupValue(adjustmentTypeMap, params.value),
            valueParser: (params: any) => lookupKey(adjustmentTypeMap, params.newValue),
            valueSetter: (params: any) => {
              console.log(params);
              gridRef.current?.setRowData(
                map(gridRef.current?.getRenderedNodes(), (node) => ({
                  ...node.data,
                  adjustmentType: node.data.id == params.data.id ? params.newValue : node.data.adjustmentType
                }))
              );
              return true;
            },
            editable: (param: any) => {
              if (isRollDown) {
                return param.data.productType == ProductType.CustomerBundle;
              } else {
                return true;
              }
            }
          };
        }
        filteredFields.push(fieldMetadata);
      });

      console.log({ filteredFields });
      setAllFields(filteredFields);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editFields, selectionsQuery]);

  const handleNextStep = async () => {
    const payload = map(gridRef.current?.getRenderedNodes(), (node) => ({ ...node.data }));
    await repriceLineItems({ lineItems: payload });
    setEditedBundle((prev) => ({ ...prev, lineItems: payload }));
    onNextStep();
  };

  return (
    <>
      <div style={{ height: 'calc(100% - 36px)' }} className="pb-3">
        {fetching && <Loading />}
        <Table
          table={{
            rowData: editedBundle?.lineItems,
            columnDefs: mapTableColumns({
              fields: allFields
            }),
            onFirstDataRendered: () => {
              gridRef.current?.setRowData(map(editedBundle?.lineItems, (item) => ({ ...item })));
            },
            onGridReady: (p) => {
              gridRef.current = p.api;
            }
          }}
        />
      </div>
      <StepButtons onBack={onBackStep} onNext={handleNextStep} onCancel={onCancel} loading={fetching} />
    </>
  );
};

export default BundleBagStep;
