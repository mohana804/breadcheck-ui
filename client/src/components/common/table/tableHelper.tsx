/* eslint-disable no-unused-vars */
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import { Switch, Tag, theme } from 'antd';
import { find, isEmpty, orderBy } from 'lodash';
import each from 'lodash-es/each';
import startCase from 'lodash-es/startCase';

import { renderCurrencyValue } from '@/components/common/DetailRenderer'; // Adjust the path based on your project structure
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { IMetadata } from '@/types/common';
import { IFieldDefinition } from '@/types/metabench/metabench';
import { removeIdCharacterInLabel } from '@/utils/commonUtils';
import { getRandomCurrencyCode } from '@/utils/currency';
import { convertDateToReadableFormat, convertDateToReadableFormatWithTime } from '@/utils/dateUtils';
import { mapSelectionValue } from '@/utils/selection';
import { splitTagObjects } from '@/utils/tag';

import RelatedEntityIcon from './RelatedEntityIcon';
import RelatedEntityTag from './RelatedEntityTag';
import RowActions from './RowAction';

// Import renderCurrencyValue from DetailRenderer

export const mapTableColumns = ({
  fields,
  selectionMap,
  onCancel,
  onView,
  onDelete,
  onEdit,
  onAdd,
  onClone,
  onCustom,
  onConfigure,
  hideActions,
  customActions,
  objectSettings
}: {
  fields: IMetadata[];
  selectionMap?: any;
  onCancel?: any;
  onView?: any;
  onDelete?: any;
  onEdit?: any;
  onAdd?: () => void;
  onClone?: (id: string) => void;
  onCustom?: (id: string) => void;
  onConfigure?: (data: any) => void;
  hideActions?: (params: ICellRendererParams) => string[];
  customActions?: (data: any) => any[];
  objectSettings?: IFieldDefinition[];
}) => {
  const cols: ColDef[] = [];

  let viewableFields: IMetadata[] = [];
  if (objectSettings) {
    // console.log({ objectSettings });
    each(objectSettings, (fieldDef) => {
      const metadata = fields.find((field) => (field.name as string).toLowerCase() === fieldDef.name?.toLowerCase());
      if (metadata) {
        viewableFields.push({ ...metadata, label: fieldDef.label, hide: false });
      } else {
        // console.log(`Field ${fieldDef.name} not found in metadatas`);
      }
    });
    viewableFields = orderBy(viewableFields, 'sequenceNumber', 'asc');
  } else {
    viewableFields.push(...fields.filter((field) => field?.isViewable));
  }
  // console.log({ viewableFields });

  each(viewableFields as IMetadata[], (fieldMetadata: IMetadata) => {
    cols.push({
      ...fieldMetadata,
      ...(fieldMetadata.isShowTooltip && { tooltipField: fieldMetadata?.name as string }),
      cellClass: fieldMetadata?.cellClass ?? '',
      cellRenderer:
        fieldMetadata?.cellRenderer ||
        (fieldMetadata?.isMasterDetail
          ? 'agGroupCellRenderer'
          : function (params: any) {
              return (
                <>
                  {mapCellRenderer({
                    fieldMetadata,
                    rowData: params?.data,
                    selectionMap,
                    params
                  })}
                </>
              );
            }),
      filter: fieldMetadata?.canFilter,
      cellEditor: fieldMetadata?.cellEditor,
      cellEditorParams: fieldMetadata?.cellEditorParams,
      editable: fieldMetadata.editable || !!fieldMetadata?.cellEditor,
      valueParser: fieldMetadata?.valueParser,
      valueFormatter: fieldMetadata?.valueFormatter || undefined,
      rowGroup: fieldMetadata?.groups,
      checkboxSelection: fieldMetadata?.checkboxSelection ?? !!fieldMetadata?.checkbox,
      headerCheckboxSelection: !!fieldMetadata?.checkbox,
      field: fieldMetadata.name as string,
      headerName: removeIdCharacterInLabel(fieldMetadata?.label ?? startCase(fieldMetadata?.name as string)),
      hide: fieldMetadata?.hide,
      minWidth: fieldMetadata?.minWidth,
      pinned: fieldMetadata?.pinned,
      sortable: fieldMetadata?.sortable,
      aggFunc: fieldMetadata?.aggFunc,
      menuTabs: fieldMetadata?.menuTabs || undefined,
      flex: fieldMetadata?.flex,
      valueSetter: fieldMetadata?.valueSetter
    });
  });

  if (onCancel || onView || onDelete || onEdit || onClone || onCustom || onConfigure || onAdd || customActions) {
    cols.push({
      // headerName: '',
      // field: 'action',
      // maxWidth: 56,
      // cellRenderer: (p: any) => (
      //   <div onClick={(e) => e.stopPropagation()}>
      //     <RowActions id={p.data.id} onView={onView} onDelete={onDelete} onEdit={onEdit} onClone={onClone} />
      //   </div>
      // )
      headerName: 'actions',
      field: 'actions',
      minWidth: 150,
      maxWidth: 1000,
      pinned: 'right',
      cellRendererSelector: (params: ICellRendererParams) => {
        return {
          component: RowActions,
          params: {
            id: params?.data?.id,
            customActions,
            data: params.data,
            // onView:
            //   params?.node?.level === 1 && params?.node?.parent?.data?.type === 'OptionGroup' ? undefined : onView,
            // onDelete:
            //   params?.node?.level === 1 && params?.node?.parent?.data?.type === 'OptionGroup' ? undefined : onDelete,
            ...(hideActions && hideActions(params)
              ? {
                  ...(hideActions(params).includes('?') ? {} : { onView }),
                  ...(hideActions(params).includes('onCancel') ? {} : { onCancel }),
                  ...(hideActions(params).includes('onEdit') ? {} : { onEdit }),
                  ...(hideActions(params).includes('onDelete') ? {} : { onDelete }),
                  ...(hideActions(params).includes('onClone') ? {} : { onClone }),
                  ...(hideActions(params).includes('onCustom') ? {} : { onCustom }),
                  ...(hideActions(params).includes('onConfigure') ? {} : { onConfigure }),
                  ...(hideActions(params).includes('onAdd') ? {} : { onAdd })
                }
              : {
                  onCancel,
                  onView,
                  onEdit,
                  onDelete,
                  onClone,
                  onCustom,
                  onConfigure,
                  onAdd
                })
          }
        };
      }
    });
  }
  return cols;
};

export const mapCellRenderer = ({ fieldMetadata, rowData, selectionMap, params }: any) => {
  const data = rowData && rowData[fieldMetadata?.name];
  const { token } = theme.useToken(); // Use theme.useToken() to get token
  const findTransactionUnit = find(selectionMap?.[SelectionNames.Setup.Pli.Subs.transaction_unit], i => i.selectValue === params.data.transactionUnit );

  if (!data && fieldMetadata?.type !== FieldDataTypes.checkbox) {
    return <span>--</span>;
  }

  const mapColor = () => {
    switch (data) {
      case 'Recipe':
        return '#722ED1';
      case 'PricePoint':
        return '#1677FF';
      default:
        return fieldMetadata?.tagColor ?? 'orange';
    }
  };

  if (fieldMetadata?.isPrimary) {
    return (
      <div className="custom-cell">
        <Tag color="blue">{data}</Tag>
      </div>
    );
  }
  if (fieldMetadata?.isPrimaryWithoutTag) {
    return (
      <div className="custom-cell" style={{ color: token.colorPrimary }}>
        {data}
      </div>
    );
  }
  if (fieldMetadata?.isCurrencyFormat) {
    const currencyCode = params?.data?.currencyIsoCode ?? getRandomCurrencyCode();

    return params?.value != null ? (
      renderCurrencyValue(params?.value || 0, currencyCode, token, findTransactionUnit?.displayName) // Use renderCurrencyValue
    ) : (
      <span>--</span>
    );
  }
  if (fieldMetadata?.isRelatedEntity) {
    return (
      <RelatedEntityTag
        id={rowData[fieldMetadata?.relatedEntityId]}
        name={rowData[fieldMetadata?.name]}
        type={fieldMetadata?.relatedEntityType || rowData?.adjustmentType}
      />
    );
  }
  if (fieldMetadata?.isApprovalStatus && rowData) {
    return (
      <RelatedEntityTag
        id={rowData[fieldMetadata?.relatedEntityId]}
        name={rowData[fieldMetadata?.name]}
        type={fieldMetadata?.relatedEntityType}
        isApprovalStatus={fieldMetadata?.isApprovalStatus}
        isHideIcon={fieldMetadata?.isHideIcon}
      />
    );
  }
  if (fieldMetadata?.isRelatedEntityIcon) {
    const type =
      rowData?.adjustmentType === 'PricePoint' || rowData?.adjustmentType === 'Recipe'
        ? rowData?.adjustmentType
        : 'ManualAdjustment';
    return <RelatedEntityIcon name={rowData[fieldMetadata?.name]} type={type} tagIcon={fieldMetadata?.tagIcon} />;
  }
  if (fieldMetadata?.isSwitchField) {
    return <Switch defaultChecked={rowData[fieldMetadata?.name]} />;
  }

  if (fieldMetadata?.name === 'tax') {
    return (
      <div className="custom-cell" style={{ color: token.colorPrimary }}>
        {`${data}%`}
      </div>
    );
  }
  switch (fieldMetadata?.type) {
    case FieldDataTypes.checkbox:
    case FieldDataTypes.switch:
      return (
        <Tag
          color={fieldMetadata?.name === 'isActive' ? (data ? 'processing' : 'default') : data ? 'success' : 'error'}
          className="text-xs"
        >
          {fieldMetadata?.name === 'isActive' ? (data ? 'Active' : 'Inactive') : data ? 'Yes' : 'No'}
        </Tag>
      );
    case FieldDataTypes.date:
      return data && data !== 0 ? (
        <Tag color={fieldMetadata?.tagColor ?? 'blue'} className="text-xs">
          {convertDateToReadableFormat(data)}
        </Tag>
      ) : (
        ''
      );
    case FieldDataTypes.time:
      return data && data !== 0 ? (
        <Tag color={fieldMetadata?.tagColor ?? 'blue'} className="text-xs">
          {convertDateToReadableFormatWithTime(data)}
        </Tag>
      ) : (
        ''
      );
    case FieldDataTypes.picklist:
    case FieldDataTypes.segment:
      return fieldMetadata?.isPrimaryColor ? (
        <Tag style={{ color: token.colorPrimary }} className="text-xs">
          {mapSelectionValue(selectionMap, data)}
        </Tag>
      ) : (
        <Tag color={mapColor()} className="text-xs">
          {mapSelectionValue(selectionMap, data)}
        </Tag>
      );
    case FieldDataTypes.picklistTag:
      return fieldMetadata?.isPrimaryColor ? (
        <Tag style={{ color: token.colorPrimary }} className="text-xs">
          {data}
        </Tag>
      ) : (
        <Tag color={fieldMetadata?.tagColor ?? mapColor()} className="text-xs">
          {data}
        </Tag>
      );
    case FieldDataTypes.tag:
      return <>{splitTagObjects(data)}</>;
    // case FieldDataTypes.input:
    //   return <>{splitTagObjects(data)}</>;
    default:
      // if(fieldMetadata?.name?.includes("currency")) {
      //   return {}
      // }
      return fieldMetadata?.tagColor ? (
        <Tag color={fieldMetadata?.tagColor} className="text-xs">
          {data || params.value}
        </Tag>
      ) : (
        <>{data || params.value}</>
      );
  }
};

export const getColumn = (field: string, headerName: string, minWidth = 150, cellRenderer?: Function) => ({
  checkboxSelection: true,
  field,
  filter: true,
  headerCheckboxSelection: true,
  headerName,
  minWidth,
  rowDrag: true,
  tooltipField: field,
  cellRenderer
});

export const NameCellGroupRenderer = (props: {
  params: any;
  input: Record<string, any>;
  tableData: any;
  field: string;
}) => {
  const { params, input, tableData, field } = props;
  const data = tableData || [];
  let isParent: boolean = false;
  let bgColor: string = '#7D7DFF';

  if (!isEmpty(input?.tree)) {
    const inputLastElement = input.tree[input.tree.length - 1];
    const relevantObjects = data.filter(
      (item: any) => item?.tree.includes(inputLastElement) && item.tree[item.tree.length - 1] !== inputLastElement
    );

    if (relevantObjects.length > 0) {
      isParent = true;
      switch (input.tree.indexOf(inputLastElement)) {
        case 0:
          bgColor = '#7D7DFF';
          break;
        case 1:
          bgColor = '#FA8C16';
          break;
        case 2:
          bgColor = '#00C5BD';
          break;
        default:
          isParent = false;
          break;
      }
    } else {
      isParent = false;
    }
  } else {
    isParent = false;
  }

  return (
    <>
      {isParent ? (
        <span className={`py-0.5 px-2 rounded-lg text-white`} style={{ background: bgColor }}>
          {input?.[field]}
        </span>
      ) : (
        params.valueFormatted || params.value || input?.[field]
      )}
    </>
  );
};
