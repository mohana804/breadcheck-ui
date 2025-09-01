import React from 'react';

import { InfoCircleOutlined } from '@ant-design/icons';
import { Col, Row, Tooltip } from 'antd';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { FieldDataTypes } from '@/constants/app';
import { useGetAllContractsQuery } from '@/redux/actions';

import { getStepOptions } from './helper';

const StepFields: React.FC<{ fieldName: number; steps: any[]; selectionMap: any }> = ({
  fieldName,
  steps,
  selectionMap
}) => {
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });

  return (
    <Row gutter={[16, 12]}>
      <Col span={12}>
        <GenericFormItem
          field={{
            label: 'Name',
            name: [fieldName, 'name'],
            type: FieldDataTypes.input,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            labelRenderer:
              steps[fieldName]?.name == 'Reference Price' ? (
                <>
                  Name
                  <Tooltip
                    className="ml-2"
                    title="For standlone PLI price is applied and for Bundle Rollup option shall be applied."
                  >
                    <InfoCircleOutlined style={{ color: 'blue', fontSize: 16 }} />
                  </Tooltip>
                </>
              ) : undefined
          }}
        />
      </Col>
      <Col span={12}>
        <GenericFormItem
          field={{
            label: 'Pricing Method',
            name: [fieldName, 'pricingMethod'],
            type: FieldDataTypes.picklist,
            isEditable: true,
            isViewable: true,
            options: getStepOptions(selectionMap),
            optionsKeyField: 'selectValue',
            optionsNameField: 'displayName'
          }}
        />
      </Col>

      {(steps[fieldName]?.pricingMethod == 'price_recipe' || steps[fieldName]?.pricingMethod == 'PLI') && (
        <>
          <Col span={12}>
            <GenericFormItem
              field={{
                label: 'Scope',
                name: [fieldName, 'scope'],
                type: FieldDataTypes.picklist,
                isEditable: true,
                isViewable: true,
                options: getStepOptions(selectionMap, 'scope'),
                optionsKeyField: 'selectValue',
                optionsNameField: 'displayName'
              }}
            />
          </Col>
          <Col span={12}>
            <GenericFormItem
              field={{
                label: 'Scope Value',
                name: [fieldName, 'scopeValue'],
                type: FieldDataTypes.picklist,
                isEditable: true,
                isViewable: true,
                options: allContractsQuery?.data?.data,
                optionsKeyField: 'id',
                optionsNameField: 'name'
              }}
            />
          </Col>
          <Col span={12}>
            {steps[fieldName]?.pricingMethod == 'price_recipe' && (
              <GenericFormItem
                field={{
                  label: 'Price Setting',
                  name: [fieldName, 'priceSetting'],
                  type: FieldDataTypes.picklist,
                  isEditable: true,
                  isViewable: true,
                  options: getStepOptions(selectionMap, 'priceSetting'),
                  optionsKeyField: 'selectValue',
                  optionsNameField: 'displayName'
                }}
              />
            )}
            {steps[fieldName]?.pricingMethod == 'PLI' && (
              <GenericFormItem
                field={{
                  label: 'PLI Field',
                  name: [fieldName, 'pliField'],
                  type: FieldDataTypes.picklist,
                  isEditable: true,
                  isViewable: true,
                  options: getStepOptions(selectionMap, 'pliField'),
                  optionsKeyField: 'selectValue',
                  optionsNameField: 'displayName'
                }}
              />
            )}
          </Col>
        </>
      )}
    </Row>
  );
};

export default StepFields;
