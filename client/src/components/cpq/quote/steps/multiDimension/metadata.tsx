/* eslint-disable no-unused-vars */
import { IRichCellEditorParams } from 'ag-grid-community';
import { Tag } from 'antd';
import { each, map, startCase } from 'lodash';

import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { IMetadata } from '@/types/common';
import { IMDLocation, IMDTimeLocationAssociation } from '@/types/cpq/multiDimension';

import { getLocationName } from './helper';

export const getSelectDimensionFields = ({ id, selectionMap, dimensionName, dimensionTypeOptions }: any) => {
  const fields: IMetadata[] = [
    {
      name: [dimensionName, id, 'dimensionType'],
      type: FieldDataTypes.radio,
      label: 'Dimension Type',
      rules: [{ required: true }],
      isEditable: true,
      isViewable: true,
      options: dimensionTypeOptions || selectionMap?.[SelectionNames.Cpq.Quote.quote_dimension_type],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 24
    }
  ];

  return fields;
};

export const getStandardTimePeriodFields = (id: string, parentId: string, selectionMap: any) => {
  const parentNames = ['timePeriod', parentId, 'dimensions', id];

  const fields: IMetadata[] = [
    {
      name: [...parentNames, 'frequency'],
      type: FieldDataTypes.picklist,
      label: 'Period',
      isEditable: true,
      isViewable: true,
      options: selectionMap?.[SelectionNames.Cpq.Quote.quote_dimension_time_period],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      name: [...parentNames, 'name'],
      type: FieldDataTypes.input,
      label: 'Name',
      isEditable: true,
      isViewable: true,
      span: 12
    },
    {
      name: [...parentNames, 'startDate'],
      type: FieldDataTypes.date,
      label: 'Start Date',
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      name: [...parentNames, 'endDate'],
      type: FieldDataTypes.date,
      label: 'End Date',
      isEditable: false,
      isViewable: true,
      span: 12
    }
  ];

  return fields;
};

export const getLocationDiscreteFields = ({ parentIds }: any) => {
  const copy = [...parentIds];
  const fieldName: string[] = ['location', copy.shift(), 'locations', copy.shift()];
  each(copy, (id) => {
    fieldName.push('subLocation', id);
  });

  const fields: IMetadata[] = [
    {
      name: [...fieldName, 'value'],
      type: FieldDataTypes.input,
      label: 'Value',
      isEditable: true,
      isViewable: true,
      span: 24
    }
  ];
  return fields;
};

export const getLocationHierarchyFields = ({
  parentIds,
  typeOptions,
  nameOptions,
  onLocationTypeChange,
  cityOptions,
  stateOptions,
  countryOptions
}: any) => {
  const copy = [...parentIds];
  const fieldName: string[] = ['location', copy.shift(), 'locations', copy.shift()];
  each(copy, (id) => {
    fieldName.push('subLocation', id);
  });

  const fields: IMetadata[] = [
    // {
    //   name: [...fieldName, 'type'],
    //   type: FieldDataTypes.picklist,
    //   label: 'Type',
    //   isEditable: true,
    //   isViewable: true,
    //   options: typeOptions,
    //   optionsKeyField: 'selectValue',
    //   optionsNameField: 'displayName',
    //   onChange: onLocationTypeChange,
    //   span: 24
    // },
    // {
    //   name: [...fieldName, 'value'],
    //   type: FieldDataTypes.picklist,
    //   label: 'Name',
    //   isEditable: true,
    //   isViewable: true,
    //   options: nameOptions,
    //   optionsKeyField: 'selectValue',
    //   optionsNameField: 'displayName',
    //   span: 24
    // },
    {
      name: [...fieldName, 'country'],
      type: FieldDataTypes.picklist,
      label: 'Country',
      isEditable: true,
      isViewable: true,
      options: countryOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      name: [...fieldName, 'state'],
      type: FieldDataTypes.picklist,
      label: 'State',
      isEditable: true,
      isViewable: true,
      options: stateOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      name: [...fieldName, 'city'],
      type: FieldDataTypes.picklist,
      label: 'City',
      isEditable: true,
      isViewable: true,
      options: cityOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 24
    }
  ];

  return fields;
};

export const getDimensionTableMetadata = ({
  locations,
  timeLocationAssocs
}: {
  locations: IMDLocation[];
  timeLocationAssocs: IMDTimeLocationAssociation[];
}) => {
  let newIdx = 0;
  const metadata: IMetadata[] = [
    // {
    //   name: 'fieldName',
    //   label: 'Time Period',
    //   type: FieldDataTypes.input,
    //   isEditable: true,
    //   isViewable: true,
    //   pinned: 'left',
    //   minWidth: 150
    // },
    ...map(
      timeLocationAssocs,
      (tl) =>
        ({
          name: tl.id || tl.tempId || `new-time-location-${newIdx++}`,
          label: tl.name,
          autoHeight: true,
          type: FieldDataTypes.input,
          isEditable: true,
          isViewable: true,
          cellRenderer: (params: any) => {
            return params.data.cellRenderer ? params.data.cellRenderer(params) : params.value;
          }
          // cellEditor: 'agRichSelectCellEditor',
          // cellEditorPopup: true,
          // cellEditorParams: (params: any) =>
          //   ({
          //     values:
          //       params.data.fieldName == 'Time Period Type'
          //         ? ['Manual', 'Standard']
          //         : locations.map((l) => getLocationName(l)),
          //     multiSelect: params.data.fieldName == 'Locations',
          //     cellRenderer: params.data.cellRenderer
          //   }) as unknown as IRichCellEditorParams
        }) as IMetadata
    )
  ];

  return metadata;
};
