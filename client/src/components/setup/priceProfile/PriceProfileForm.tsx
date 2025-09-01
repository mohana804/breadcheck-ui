'use client';
import React, { useEffect, useState } from 'react';

import { CloseOutlined, HolderOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Form as AntForm, Button, Col, Flex, Form, Row, Steps, Tooltip } from 'antd';
import { findIndex, indexOf, map, size, some } from 'lodash';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import DetailRenderer, { DetailRendererItem, DetailRendererRow } from '@/components/common/DetailRenderer';
import DraggableCard from '@/components/common/DraggaleCard';
import CollapseBox from '@/components/common/form/CollapseBox';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import { getPriceProfileMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import StepButtons from '@/components/common/StepButtons';
import Modal from '@/components/custom/Modal';
import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetAllTagsQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { mapFormTags } from '@/utils/tag';

import { getStepOptions, mapPickListOptions } from './helper';
import StepFields from './StepFields';

type Props = {
  editedData: any;
  priceProfile?: any;
  isUpserting?: boolean;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
};

const PriceProfileModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, isUpserting, onClose, onSubmit } = props;

  const [form] = AntForm.useForm<any>();
  const steps = AntForm.useWatch('steps', form);

  const [currentStep, setCurrentStep] = useState<'configuration' | 'finalize'>('configuration');
  const [currentData, setCurrentData] = useState<any>();
  const [standardSteps] = useState<string[]>([
    'List Price',
    'Reference Price',
    'Contract Price',
    'Unit Price',
    'Net Price'
  ]);

  const profileDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.priceProfile,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allTagsQuery = useGetAllTagsQuery({});

  useEffect(() => {
    setCurrentData(editedData);
    if (!editedData) {
      form.setFieldsValue({
        isActive: true,
        steps: map(standardSteps, (step) => ({ name: step, pricingMethod: null }))
      });
    }
  }, [editedData, form, standardSteps]);

  useEffect(() => {
    if (currentStep == 'configuration') {
      if (currentData) {
        const tags = map(currentData?.tags, (e) => e?.name);
        form.setFieldsValue({
          ...currentData,
          steps: map(currentData.steps, (step) => ({
            ...step,
            name: step.pricePoint,
            pricingMethod: step.pricingMethod
          })),
          isActive: !!currentData?.isActive,
          tags
        });
      } else {
        form.setFieldsValue({ isActive: true });
      }
    }
  }, [form, currentData, currentStep]);

  const handleSubmit = () => {
    const steps = map(currentData.steps, ({ name, pricingMethod, ...rest }, index) => ({
      pricePoint: name,
      sequence: index,
      pricingMethod: pricingMethod,
      ...rest
    }));

    const payload = { ...currentData, steps, tags: mapFormTags(allTagsQuery?.data, form.getFieldsValue()?.tags) };

    console.log({ currentData, payload });
    onSubmit(payload);
    form.resetFields();
  };

  const handleNextStep = async () => {
    if (currentStep == 'configuration') {
      await form.validateFields();
      setCurrentData({ ...currentData, ...form.getFieldsValue() });
      setCurrentStep('finalize');
    } else {
      handleSubmit();
    }
  };

  const groupSteps = () => {
    let sumCols = 0;
    let maxCols = 24;
    let result: any[][] = [];
    let tempArr: any[] = [];

    currentData?.steps.forEach((step: any) => {
      if (sumCols >= maxCols) {
        result.push(tempArr);
        sumCols = 12;
        tempArr = [step];
      } else {
        tempArr.push(step);
        sumCols += 12;
      }
    });

    if (tempArr.length) {
      result.push(tempArr);
    }

    return result;
  };

  const handleMoveStep = () => {
    if (steps) {
      const netPriceIndex = findIndex(steps, (step: any) => step.name == 'Net Price');
      const copy = [...steps];
      const slicedElement = copy.splice(netPriceIndex, 1);
      form.setFieldValue('steps', [...copy, ...slicedElement]);
    }
  };

  const handleAddStep = (add: any) => {
    add({}, some(steps, (step) => step.name == 'Net Price') ? size(steps) - 1 : undefined);
  };

  return (
    <>
      <Modal
        open={open}
        title={generateModalTitle(['Price Profile', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
        footer={null}
        onCancel={onClose}
      >
        <Steps
          size="small"
          items={[{ title: 'Configuration' }, { title: 'Review & Finalize' }]}
          className="px-[20%] mb-3"
          current={indexOf(['configuration', 'finalize'], currentStep)}
        />
        <div className="mb-2 overflow-y-auto" style={{ height: 'calc(100vh - 266px)' }}>
          {currentStep == 'configuration' && (
            <Form layout="vertical" form={form}>
              <CollapseBox color="blue6" colorBg="blue2" title="Scope" shadow>
                <Row gutter={16}>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        name: 'name',
                        type: FieldDataTypes.input,
                        isEditable: true,
                        isViewable: true,
                        rules: [{ required: true }]
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        name: 'scope',
                        type: FieldDataTypes.picklist,
                        isEditable: true,
                        isViewable: true,
                        options: mapPickListOptions(['organization', 'partner', 'enterprise']),
                        optionsKeyField: 'id',
                        optionsNameField: 'name',
                        rules: [{ required: true }]
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        name: 'isActive',
                        type: FieldDataTypes.checkbox,
                        isEditable: false,
                        isViewable: true
                        // rules: [{ required: true }]
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <GenericFormItem
                      field={{
                        name: 'isStandard',
                        type: FieldDataTypes.checkbox,
                        // isDisabled: filter(allProfilesQuery?.data, (e) => e?.isStandard)?.length > 0,
                        isEditable: true,
                        isViewable: true
                        // rules: [{ required: true }]
                      }}
                    />
                  </Col>
                </Row>
              </CollapseBox>
              <CollapseBox color="cyan6" colorBg="cyan2" title="Configure" shadow>
                <DndProvider backend={HTML5Backend}>
                  <Form.List name="steps">
                    {(fields, { add, remove, move }) => {
                      return (
                        <>
                          {map(fields, (field, index) => (
                            <div className="mb-3" key={field.key}>
                              <DraggableCard
                                index={index}
                                id={field.name}
                                onMove={(from, to) => {
                                  move(from, to);
                                  handleMoveStep();
                                }}
                              >
                                <CollapseBox
                                  title={`Step ${index + 1}`}
                                  icon={
                                    <>
                                      <Tooltip title="Delete Step">
                                        <Button
                                          shape="circle"
                                          type="text"
                                          icon={<CloseOutlined />}
                                          onClick={() => remove(field.name)}
                                        />
                                      </Tooltip>
                                      <Button shape="circle" type="text" icon={<HolderOutlined />} />
                                    </>
                                  }
                                >
                                  <StepFields
                                    steps={steps || []}
                                    fieldName={field.name}
                                    selectionMap={selectOptionsQuery.data}
                                  />
                                </CollapseBox>
                              </DraggableCard>
                            </div>
                          ))}
                          <Button icon={<PlusCircleOutlined />} onClick={() => handleAddStep(add)}>
                            Add new step
                          </Button>
                        </>
                      );
                    }}
                  </Form.List>
                </DndProvider>
              </CollapseBox>
            </Form>
          )}

          {currentStep == 'finalize' && (
            <>
              <CollapseBox title="Scope">
                <DetailRenderer
                  objectDetail={currentData}
                  items={getPriceProfileMetadata({
                    entityDef: profileDefQuery.data,
                    selectionMap: selectOptionsQuery.data
                  })}
                  selectionMap={selectOptionsQuery.data}
                />
              </CollapseBox>
              <CollapseBox title="Configure">
                <Flex vertical gap={2}>
                  {groupSteps().map((group, groupIndex) => (
                    <DetailRendererRow key={groupIndex}>
                      {map(group, (item, index) => (
                        <DetailRendererItem key={item.name} vertical>
                          <Text ellipsis>{`Step ${groupIndex * 2 + index + 1}`}</Text>
                          <Text level={1}>{item.name}</Text>
                          <Text ellipsis>
                            {getStepOptions(selectOptionsQuery.data)?.find(
                              (op: any) => op.selectValue == item.pricingMethod
                            )?.displayName || '--'}
                          </Text>
                        </DetailRendererItem>
                      ))}
                    </DetailRendererRow>
                  ))}
                </Flex>
              </CollapseBox>
            </>
          )}
        </div>

        <StepButtons
          onNext={handleNextStep}
          onBack={currentStep == 'finalize' ? () => setCurrentStep('configuration') : undefined}
          loading={isUpserting}
          onCancel={onClose}
          nextText={currentStep == 'finalize' ? 'Save' : 'Next'}
        />
      </Modal>
    </>
  );
};

export default PriceProfileModalForm;
