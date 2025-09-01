import React from 'react';

import filter from 'lodash-es/filter';
import find from 'lodash-es/find';
import isEmpty from 'lodash-es/isEmpty';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { FieldDataTypes } from '@/constants/app';
import { convertDateToRender } from '@/utils/dateUtils';

const AttributeValueFormItem: React.FC<any> = ({
  form,
  index,
  attrSelectOptions,
  attrValueSelectOptions,
  selectedAttrValues,
  setSelectedAttrValues,
  isDisabled
}) => {
  const attrId = form?.getFieldValue()?.featureFields[index]?.attributeId;
  const attrType = find(attrSelectOptions, (ea) => ea?.id === attrId)?.attributeType;
  // console.log("attrId:: ", attrId);
  // console.log("attrType:: ", attrType);
  const attrValues = form?.getFieldValue()?.featureFields[index]?.attributeValueId;
  // console.log("attrValues:: ", attrValues);

  const attrValuesAtIndex = filter(attrValueSelectOptions, (ea) => ea?.index === index);
  const numberAttrValue =
    attrType === FieldDataTypes.number && !isEmpty(attrValuesAtIndex) && attrValuesAtIndex[0]?.name;
  const dateTimeAttrValue =
    attrType === FieldDataTypes.datetime && !isEmpty(attrValuesAtIndex) && attrValuesAtIndex[0]?.name;
  const dateTimeRenderValue = dateTimeAttrValue ? convertDateToRender(dateTimeAttrValue) : '';

  const onCheckboxChange = (values: any) => {
    const copy = [...selectedAttrValues];
    copy[index] = [...values];
    setSelectedAttrValues(copy);
  };

  return (
    <div>
      {/* {attrType === FieldDataTypes.picklist && ( */}
      <GenericFormItem
        // hideLabel
        field={{
          span: 0,
          type: attrType || FieldDataTypes.picklist,
          isDisabled: !attrType || isDisabled,
          hide: false,
          name: [index, 'attributeValueId'],
          label: 'Attribute Value',
          isEditable: true,
          isViewable: false,
          options: attrValuesAtIndex
        }}
        checkbox={
          attrType === FieldDataTypes.checkbox ? { onChange: onCheckboxChange, defaultChecked: attrValues } : {}
        }
      />
      {/* )}
      {attrType === FieldDataTypes.checkbox && !isEmpty(attrValuesAtIndex) && (
        <GenericFormItem
          hideLabel
          field={{
            span: 0,
            type: FieldDataTypes.checkbox,
            hide: false,
            name: [index, 'attributeValueId'],
            isEditable: true,
            isViewable: false,
            options: filter(attrValueSelectOptions, (ea) => ea?.index === index)?.map((item) => {
              return { label: item.name, value: item.id };
            })
          }}
          checkbox={{ onChange: onCheckboxChange, defaultChecked: attrValues }}
        />
      )} */}
      {attrType === FieldDataTypes.datetime && (
        <div style={{ textAlign: 'center' }}>
          <b>{dateTimeRenderValue}</b>
        </div>
      )}
      {attrValueSelectOptions?.[index]?.attributeType !== FieldDataTypes.picklist &&
      attrValueSelectOptions?.[index]?.attributeType !== FieldDataTypes.checkbox &&
      attrValueSelectOptions?.[index]?.attributeType !== FieldDataTypes.datetime ? (
        <div style={{ padding: '6px' }}>
          <b>{numberAttrValue}</b>
        </div>
      ) : null}
    </div>
  );
};

export default AttributeValueFormItem;
