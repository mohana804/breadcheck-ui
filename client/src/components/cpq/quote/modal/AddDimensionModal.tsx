import React, { useEffect, useRef, useState } from 'react';

import { Flex, Form, theme } from 'antd';
import { each, isEmpty, map, orderBy, startCase } from 'lodash';

import CollapseBox from '@/components/common/form/CollapseBox';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import { generateModalTitle } from '@/components/common/modal/helper';
import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { useGetSelectOptionsQuery } from '@/redux/actions';
import { IMDTimeLocationAssociation } from '@/types/cpq/multiDimension';

import { regionDataMap } from '../steps/multiDimension/NodeRenderer';

type Props = {
  open: boolean;
  dimenstionData: any;
  onSubmit: (tlAssociations: IMDTimeLocationAssociation[]) => void; //  eslint-disable-line
  onCancel: () => void;
  setIsSomeValueChange: (value: boolean) => void; //  eslint-disable-line
};
const AddDimensionModal: React.FC<Props> = ({ open, dimenstionData, onSubmit, onCancel, setIsSomeValueChange }) => {
  const { token }: any = theme.useToken();
  const [locationForm] = Form.useForm();
  const [timePeriodForm] = Form.useForm();

  const [options, setOptions] = useState<{ selectValue: string; displayName: string }[]>([]);
  const [forceRender, setForceRender] = useState<number>(0);
  const initialValuesRef = useRef<any>(null);

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    const timePeriod = convertTimePeriod(dimenstionData?.timePeriod);
    const location = convertLocationData(dimenstionData?.location);

    const initialValues = {
      timePeriodFields: timePeriod,
      locationFields: location
    };

    timePeriodForm.setFieldValue('timePeriodFields', timePeriod);
    locationForm.setFieldValue('locationFields', location);

    initialValuesRef.current = initialValues;
    setIsSomeValueChange(false);
  }, [dimenstionData]); // eslint-disable-line

  const checkForChanges = () => {
    if (!initialValuesRef.current) return false;

    const currentLocationValues = locationForm.getFieldsValue();
    const currentTimePeriodValues = timePeriodForm.getFieldsValue();

    const isLocationChanged =
      JSON.stringify(initialValuesRef.current.locationFields ?? []) !==
      JSON.stringify(currentLocationValues.locationFields ?? []);

    const isTimePeriodChanged =
      JSON.stringify(initialValuesRef.current.timePeriodFields ?? []) !==
      JSON.stringify(currentTimePeriodValues.timePeriodFields ?? []);

    const hasChanges = isLocationChanged || isTimePeriodChanged;
    setIsSomeValueChange(hasChanges);

    return hasChanges;
  };

  const convertTimePeriod = (timePeriod: any) => {
    const result = [];

    for (const key in timePeriod) {
      const { dimensions } = timePeriod[key];
      for (const dimensionKey in dimensions) {
        const dimension = dimensions[dimensionKey];
        result.push({
          dimensionType: dimension.type,
          type: dimension.frequency,
          name: dimension.name,
          startDate: dimension.startDate,
          endDate: dimension.endDate
        });
      }
    }
    return result;
  };

  const convertLocationData = (location: any) => {
    const result = [];

    for (const key in location) {
      const { dimensionType, locations } = location[key];
      for (const locationKey in locations) {
        const location = locations[locationKey];
        result.push({
          dimensionType: dimensionType,
          type: dimensionType === 'hierarchy' ? location.type : null,
          value: location.value
        });
      }
    }

    return result;
  };

  const handleCancel = () => {
    onCancel();
  };

  const handleAddNewLocation = () => {
    const clonedDimension = locationForm.getFieldValue('locationFields');
    locationForm.setFieldsValue({
      locationFields: !isEmpty(clonedDimension)
        ? orderBy([...clonedDimension, { dimensionType: null, type: null, value: null }], ['dimensionType'], ['asc'])
        : [{ dimensionType: null, type: null, value: null }]
    });
  };

  const handleAddNewTimePeriod = () => {
    const clonedDimension = timePeriodForm.getFieldValue('timePeriodFields');
    timePeriodForm.setFieldsValue({
      timePeriodFields: !isEmpty(clonedDimension)
        ? orderBy(
            [...clonedDimension, { dimensionType: null, type: null, name: null, startDate: null, endDate: null }],
            ['dimensionType'],
            ['asc']
          )
        : [{ dimensionType: null, type: null, name: null, startDate: null, endDate: null }]
    });
  };

  const onDropdownOpened = (open: boolean, fieldName: string | (string | number)[]) => {
    if (open) {
      const parentValue = locationForm.getFieldValue(fieldName) ?? timePeriodForm.getFieldValue(fieldName);
      switch (parentValue) {
        case 'hierarchy':
          setOptions(map(['country', 'state', 'city'], (t) => ({ selectValue: t, displayName: startCase(t) })));
          break;
        case 'country':
          setOptions(regionDataMap['country']);
          break;
        case 'state':
          setOptions(regionDataMap['state']);
          break;
        case 'city':
          setOptions(regionDataMap['city']);
          break;
        case 'standard':
          setOptions(selectOptionsQuery?.data?.[SelectionNames.Cpq.Quote.quote_dimension_time_period] || []);
          break;
        default:
          setOptions([]);
          break;
      }
    }
  };

  const onForceRender = () => {
    setForceRender((prev) => prev + 1);
  };

  const handleSubmit = () => {
    const locationValues = locationForm.getFieldsValue()?.locationFields;
    const timePeriodValues = timePeriodForm.getFieldsValue()?.timePeriodFields;
    const tlAssociations: IMDTimeLocationAssociation[] = [];

    each(timePeriodValues, (timePreiod) => {
      const randomId = Math.random().toString();
      tlAssociations.push({
        id: randomId,
        name: timePreiod.name,
        timeandlocation: {
          locationDimensions: locationValues.map((location: any) => ({
            id: Math.random(),
            custom: location.dimensionType === 'discrete' ? location.value : null,
            city: location.type === 'city' ? location.value : null,
            state: location.type === 'state' ? location.value : null,
            country: location.type === 'country' ? location.value : null,
            type: location.dimensionType
          })),
          timePeriodDimension: {
            id: randomId,
            name: timePreiod.name,
            startDate: timePreiod?.startDate,
            endDate: timePreiod?.endDate,
            frequency: timePreiod.type,
            type: timePreiod.dimensionType
          }
        }
      });
    });
    onSubmit(tlAssociations);
    handleCancel();
  };

  return (
    <Modal
      maskClosable={false}
      open={open}
      width={1080}
      title={generateModalTitle(['Multi-dimension', 'Add new dimension'])}
      onCancel={handleCancel}
      onOk={handleSubmit}
    >
      <Flex gap={16} vertical key={forceRender}>
        <CollapseBox
          showOnLeft
          title="Location"
          titleLevel={5}
          primaryBtn={
            <Button type="primary" onClick={handleAddNewLocation}>
              Add
            </Button>
          }
        >
          <Form layout="vertical" form={locationForm} onValuesChange={checkForChanges}>
            <Form.List name="locationFields">
              {(fields, { add, remove }) => (
                <>
                  <Flex
                    vertical
                    className="w-full justify-end items-end"
                    style={
                      fields.length === 0
                        ? {}
                        : { padding: '12px', border: '1px solid' + token.colorBorder, borderRadius: '8px' }
                    }
                  >
                    {map(fields, (field: any, index: number) => {
                      const dimensionType = locationForm.getFieldValue(['locationFields', field.name, 'dimensionType']);

                      const isFirstInGroup =
                        index === 0 ||
                        locationForm.getFieldValue(['locationFields', fields[index - 1].name, 'dimensionType']) !==
                          dimensionType;
                      return (
                        <Flex
                          gap={4}
                          className={`p-3 rounded-lg m-0 ${index === fields.length || fields.length === 1 ? '' : 'mb-[12px]'} ${isFirstInGroup ? ' w-full' : ' w-[calc(100%-27.5%)]'}`}
                          style={{
                            background: token.colorBgLayout
                          }}
                          key={field.key}
                        >
                          {isFirstInGroup && (
                            <div className="w-full">
                              <GenericFormItem
                                field={{
                                  label: 'Dimension Type',
                                  name: [field.name, 'dimensionType'],
                                  type: FieldDataTypes.picklist,
                                  isEditable: true,
                                  isViewable: true,
                                  options: [
                                    { selectValue: 'hierarchy', displayName: 'Hierarchy' },
                                    { selectValue: 'discrete', displayName: 'Discrete' }
                                  ],
                                  optionsKeyField: 'selectValue',
                                  optionsNameField: 'displayName',
                                  onChange: onForceRender
                                }}
                              />
                            </div>
                          )}
                          <div className="w-full">
                            <GenericFormItem
                              field={{
                                label: 'Type',
                                name: [field.name, 'type'],
                                type: FieldDataTypes.picklist,
                                options: options,
                                optionsKeyField: 'selectValue',
                                optionsNameField: 'displayName',
                                isDisabled: dimensionType !== 'hierarchy',
                                isEditable: true,
                                isViewable: true
                              }}
                              select={{
                                onDropdownVisibleChange: (open: boolean) =>
                                  onDropdownOpened(open, ['locationFields', field.name, 'dimensionType'])
                              }}
                            />
                          </div>
                          <div className="w-full">
                            {dimensionType === 'hierarchy' ? (
                              <GenericFormItem
                                field={{
                                  label: 'Value',
                                  name: [field.name, 'value'],
                                  type: FieldDataTypes.picklist,
                                  options: options,
                                  optionsKeyField: 'selectValue',
                                  optionsNameField: 'displayName',
                                  isEditable: true,
                                  isViewable: true
                                }}
                                select={{
                                  onDropdownVisibleChange: (open: boolean) =>
                                    onDropdownOpened(open, ['locationFields', field.name, 'type'])
                                }}
                              />
                            ) : (
                              <GenericFormItem
                                field={{
                                  label: 'Value',
                                  name: [field.name, 'value'],
                                  type: FieldDataTypes.input,
                                  isEditable: true,
                                  isViewable: true
                                }}
                              />
                            )}
                          </div>
                          <Flex gap={4} className="w-fit items-end">
                            <Button onClick={() => remove(field.name)}>Delete</Button>
                            <Button
                              type="primary"
                              onClick={() =>
                                add(
                                  {
                                    dimensionType: locationForm.getFieldValue([
                                      'locationFields',
                                      field.name,
                                      'dimensionType'
                                    ])
                                  },
                                  index + 1
                                )
                              }
                            >
                              Add
                            </Button>
                          </Flex>
                        </Flex>
                      );
                    })}
                  </Flex>
                </>
              )}
            </Form.List>
          </Form>
        </CollapseBox>
        <CollapseBox
          showOnLeft
          title="Time Period"
          titleLevel={5}
          primaryBtn={
            <Button type="primary" onClick={handleAddNewTimePeriod}>
              Add
            </Button>
          }
        >
          <Form layout="vertical" form={timePeriodForm}>
            <Form.List name="timePeriodFields">
              {(fields, { add, remove }) => (
                <>
                  <Flex
                    vertical
                    className="w-full justify-end items-end"
                    style={
                      fields.length === 0
                        ? {}
                        : { padding: '12px', border: '1px solid' + token.colorBorder, borderRadius: '8px' }
                    }
                  >
                    {map(fields, (field: any, index: number) => {
                      const dimensionType = timePeriodForm.getFieldValue([
                        'timePeriodFields',
                        field.name,
                        'dimensionType'
                      ]);

                      const isFirstInGroup =
                        index === 0 ||
                        timePeriodForm.getFieldValue(['timePeriodFields', fields[index - 1].name, 'dimensionType']) !==
                          dimensionType;
                      return (
                        <Flex
                          gap={4}
                          className={`p-3 rounded-lg m-0 ${index === fields.length || fields.length === 1 ? '' : 'mb-[12px]'} ${isFirstInGroup ? ' w-full' : ' w-[calc(100%-16.5%)]'}`}
                          style={{
                            background: token.colorBgLayout
                          }}
                          key={field.key}
                        >
                          {isFirstInGroup && (
                            <div className="w-full">
                              <GenericFormItem
                                field={{
                                  label: 'Dimension Type',
                                  name: [field.name, 'dimensionType'],
                                  type: FieldDataTypes.picklist,
                                  isEditable: true,
                                  isViewable: true,
                                  options: selectOptionsQuery?.data?.[SelectionNames.Cpq.Quote.quote_dimension_type],
                                  optionsKeyField: 'selectValue',
                                  optionsNameField: 'displayName',
                                  onChange: onForceRender
                                }}
                              />
                            </div>
                          )}
                          <div className="w-full">
                            <GenericFormItem
                              field={{
                                label: 'Type',
                                name: [field.name, 'type'],
                                type: FieldDataTypes.picklist,
                                options: options,
                                optionsKeyField: 'selectValue',
                                optionsNameField: 'displayName',
                                isDisabled: dimensionType !== 'standard',
                                isEditable: true,
                                isViewable: true
                              }}
                              select={{
                                onDropdownVisibleChange: (open: boolean) =>
                                  onDropdownOpened(open, ['timePeriodFields', field.name, 'dimensionType'])
                              }}
                            />
                          </div>
                          <div className="w-full">
                            <GenericFormItem
                              field={{
                                label: 'Name',
                                name: [field.name, 'name'],
                                type: FieldDataTypes.input,
                                isEditable: true,
                                isViewable: true
                              }}
                            />
                          </div>
                          <div className="w-full">
                            <GenericFormItem
                              field={{
                                label: 'Start date',
                                name: [field.name, 'startDate'],
                                type: FieldDataTypes.date,
                                isEditable: true,
                                isViewable: true
                              }}
                            />
                          </div>
                          <div className="w-full">
                            <GenericFormItem
                              field={{
                                label: 'End date',
                                name: [field.name, 'endDate'],
                                type: FieldDataTypes.date,
                                isEditable: true,
                                isViewable: true
                              }}
                            />
                          </div>
                          <Flex gap={4} className="w-fit items-end">
                            <Button onClick={() => remove(field.name)}>Delete</Button>
                            <Button
                              type="primary"
                              onClick={() =>
                                add(
                                  {
                                    dimensionType: timePeriodForm.getFieldValue([
                                      'timePeriodFields',
                                      field.name,
                                      'dimensionType'
                                    ])
                                  },
                                  index + 1
                                )
                              }
                            >
                              Add
                            </Button>
                          </Flex>
                        </Flex>
                      );
                    })}
                  </Flex>
                </>
              )}
            </Form.List>
          </Form>
        </CollapseBox>
      </Flex>
    </Modal>
  );
};

export default AddDimensionModal;
