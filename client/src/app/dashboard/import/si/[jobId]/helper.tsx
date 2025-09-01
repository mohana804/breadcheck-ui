import { each, includes, map, startCase } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const mapRecordTreeData = (records: any[]) => {
  const results: any[] = [];
  each(records, (item) => {
    results.push({ ...item, tree: [item.id] });
    results.push(...map(item.si, (si) => ({ ...si, tree: [item.id, si.id] })));
  });

  return results;
};

export const getSIMetadata = (entityDef?: any) => {
  // console.log(entityDefQuery?.data?.fieldDefinitions);

  const firstCol = ['description_s'];
  const columns: IMetadata[] = map(entityDef?.fieldDefinitions, (i) => {
    return {
      canFilter: true,
      cellClass: 'name-cell',
      checkbox: false,
      cellRenderer: (params: any) => {
        return (
          <>
            {params?.colDef?.name === 'classificationl1_s' || params?.colDef?.name === 'classificationl2_s'
              ? startCase(params?.value)
              : params?.value}
          </>
        );
      },
      name: i.apiName,
      type: FieldDataTypes.input,
      hide: !includes(
        [
          'description_s',
          // 'parent_s',
          'itemno_s',
          // 'elementtype_s',
          // 'pricingmodel_s',
          // 'classificationl1_s',
          // 'classificationl2_s',
          // 'offertag_s',
          'l1code_s',
          'l2code_s',
          'l3bgcode_s',
          'l4bg1code_s',
          'status_s',
          'clpphase1_s',
          'isexist_s'
        ],
        i.apiName
      ),
      field: i.apiName,
      tooltipField: i.apiName,
      headerName: i.label,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: i.label,
      minWidth: firstCol.includes(i.apiName) ? 260 : undefined,
      // pinned: firstCol.includes(i.apiName) ? 'left' : undefined,
      span: 12,
      pivot: i.apiName == 'currency_s', // default pivot col
      rowGroup: i.apiName == 'custatus_s', // default group col
      filter: true,
      enablePivot: true,
      enableValue: ['quantity_s', 'irpunit_s', 'gic_s', 'irpdiscount_s'].includes(i.apiName),
      enableRowGroup: true,
      aggFunc: i.apiName == 'quantity_s' ? 'sum' : undefined
    };
  });

  let index = columns.findIndex((f) => firstCol.includes(f.name as string));
  if (index > -1) {
    let [foundElement] = columns.splice(index, 1);
    columns.unshift(foundElement);
  }
  return columns;
};
