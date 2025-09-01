import React, { useEffect, useState } from 'react';

import { Form, FormInstance } from 'antd';
import { isArray } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { classificationL1Options, classificationL2Options } from '@/components/common/metadata/setup';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { useGetAllSetupObjectsQuery, useGetAllTagsQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';

type Props = {
  fieldName: any;
  infoForm: FormInstance;
  groupIndex?: number;
  conditionIndex?: any;
  sectionFieldName?: any;
};

const mapOptions = (options: string[], value = 'selectValue', label = 'displayName') =>
  options?.map((op) => ({ [value]: op, [label]: op }));

const BuySectionFields: React.FC<Props> = (props) => {
  const { fieldName, sectionFieldName, groupIndex, conditionIndex, infoForm } = props;
  const currentField = Form.useWatch(
    groupIndex
      ? ['buySection', sectionFieldName, 'conditions', groupIndex, 'conditions', conditionIndex, 'field']
      : [...fieldName, 'field'],
    infoForm
  );
  const [allFields, setAllFields] = useState<IMetadata[]>([]);

  const allTagsQuery = useGetAllTagsQuery({});
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allCategoriesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.category });
  const allProductCodesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productCode });
  const allProductFamilyQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.productFamily });

  // useEffect(() => {
  //   infoForm.setFieldValue(
  //     groupIndex
  //       ? ['buySection', sectionFieldName, 'conditions', groupIndex, 'conditions', conditionIndex, 'value']
  //       : [...fieldName, 'value'],
  //     null
  //   );
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [currentField]);

  useEffect(() => {
    const mapValueOptions: Record<string, any[]> = {
      productName: allProductsQuery.data,
      categoryName: allCategoriesQuery.data,
      productCode: mapOptions(allProductCodesQuery.data, 'id', 'name'),
      productType: (selectOptionsQuery.data?.[SelectionNames.Setup.Product.type] || []).map((option: any) => ({
        name: option.selectValue
      })),
      model: [
        { id: 'consumption', name: 'Consumption' },
        { id: 'subscription', name: 'Subscription' }
      ],
      tags: allTagsQuery.data,
      productFamily: allProductFamilyQuery.data,
      classificationL1: classificationL1Options,
      classificationL2: classificationL2Options
    };

    let metadata = [
      {
        cellClass: 'cell',
        name: 'field',
        type: FieldDataTypes.picklist,
        isEditable: true,
        isViewable: false,
        // rules: [{ required: true }],
        options: mapOptions(Object.keys(mapValueOptions)),
        optionsKeyField: 'selectValue',
        optionsNameField: 'displayName',
        span: 8
      },
      {
        cellClass: 'cell',
        name: 'value',
        type: FieldDataTypes.picklist,
        isEditable: true,
        isViewable: false,
        options: mapValueOptions[currentField?.trim()],
        optionsKeyField: 'name',
        optionsNameField: 'name',
        span: 8
      },
      {
        name: 'quantity',
        type: FieldDataTypes.inputNumber,
        hide: false,
        isEditable: true,
        isViewable: true,
        span: 8
      }
    ].map((f) => ({
      ...f,
      name: [conditionIndex].concat(isArray(f.name) ? f.name : [f.name])
    }));

    setAllFields(metadata);
  }, [
    fieldName,
    allTagsQuery,
    currentField,
    allProductsQuery,
    selectOptionsQuery,
    allCategoriesQuery,
    allProductCodesQuery,
    allProductFamilyQuery,
    conditionIndex
  ]);
  // console.log({allFields});

  return <FormItemsRenderer key={currentField} fields={allFields} rowGutter={8} />;
};

export default BuySectionFields;
