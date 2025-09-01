import React, { useEffect, useState } from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { Flex, Form } from 'antd';
import { filter, isEmpty, map } from 'lodash';
import { FaArrowRight } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import styled from 'styled-components';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import Loading from '@/components/common/loading/Loading';
import Button from '@/components/custom/Button';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetAllMetabenchObjectsQuery, usePostMetabenchApiMutation } from '@/redux/actions';
import metabenchAPI from '@/redux/actions/metabenchAPI';

import ModalForm from '../../common/modal/ModalForm';

interface IFetchFieldMappingsPayload {
  sourceObjectName: string;
  targetObjectName: string;
}

interface IMappingData {
  error?: {
    status: string;
    error: string;
  };
  data?: {
    sourceMappings: any[];
    targetMappings: any[];
  };
}

type Props = {
  open: boolean;
  onCancel: () => any;
  editeData: any;
};

const AddMapperDiv = styled.div`
  .mb-3 {
    .ant-flex {
      border-left: 3px solid #5e61ff !important;
      .add-row {
        position: relative;
        .ant-form-item-label {
          display: none;
        }
        .icon {
          position: absolute;
          top: 30%;
          left: 49%;
        }
      }
    }
  }
`;

const AddMapperModal: React.FC<Props> = ({ open, onCancel, editeData }) => {
  const [form] = Form.useForm<any>();
  const dispatch = useDispatch();
  const [upsertMapper, { isLoading: isUperting }] = usePostMetabenchApiMutation();
  const [isLoading, setIsLoading] = useState(false);
  const [mapperList, setMapperList] = useState<any>({ sourceMappings: [], targetMappings: [] });
  const allEntityDefsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.entity_definition_all });

  useEffect(() => {
    if (!isEmpty(editeData)) {
      form.setFieldsValue(editeData);
      fetchFieldMappings({
        sourceObjectName: editeData?.sourceObjectName,
        targetObjectName: editeData?.targetObjectName
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form, editeData]);

  const handleSubmit = async (values: any) => {
    try {
      setIsLoading(true);
      const response: any = await upsertMapper({
        pathName: ApiPathNames.Metabench.mappers,
        targetObjectName: editeData?.targetObjectName,
        payload: {
          ...values,
          id: editeData?.id,
          targetObjectName: values?.targetObjectName,
          sourceObjectName: values?.sourceObjectName
        }
      });
      if (response?.data?.data && response?.data?.status === 'SUCCESS') {
        dispatchResponseMessage({
          response,
          entity: 'Mapper',
          messageType: 'success',
          name: '',
          successMessage: <>{response?.data?.message}</>
        });
        onCancel();
      } else {
        dispatchResponseMessage({
          response: '',
          entity: 'Mapper',
          messageType: 'error',
          name: '',
          errorMessage: <>{response?.error?.data?.data}</>
        });
      }
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      console.log(error);
    }
  };

  const onChangeSourceEntity = (sourceEntityValue: any) => {
    const targetEntityValue = form.getFieldValue('targetObjectName');
    if (!isEmpty(targetEntityValue)) {
      fetchFieldMappings({
        sourceObjectName: sourceEntityValue,
        targetObjectName: targetEntityValue
      });
    }
  };

  const onChangeTargetEntity = (targetEntityValue: any) => {
    const sourceEntityValue = form.getFieldValue('sourceObjectName');
    if (isEmpty(sourceEntityValue)) {
      dispatchResponseMessage({
        response: '',
        entity: 'Mapper',
        messageType: 'info',
        name: '',
        infoMessage: <>Please select a source entity field</>
      });
    } else {
      fetchFieldMappings({
        sourceObjectName: sourceEntityValue,
        targetObjectName: targetEntityValue
      });
    }
  };

  const fetchFieldMappings = async (payload: IFetchFieldMappingsPayload): Promise<void> => {
    setIsLoading(true);
    const result = await dispatch(
      metabenchAPI.endpoints.postMetabenchApi.initiate({
        pathName: `${ApiPathNames.Metabench.mappers}/metadata`,
        payload
      })
    );
    const mappingData: IMappingData = (result as any).data || { error: (result as any).error };
    setIsLoading(false);
    if (mappingData?.error?.status === 'FETCH_ERROR') {
      dispatchResponseMessage({
        response: '',
        entity: 'Mapper',
        messageType: 'error',
        name: '',
        errorMessage: <>{mappingData?.error?.error}</>
      });
      return;
    }
    if (isEmpty(mappingData?.data?.sourceMappings)) {
      dispatchResponseMessage({
        response: '',
        entity: 'Mapper',
        messageType: 'error',
        name: '',
        errorMessage: <>No source mappings found</>
      });
      return;
    }
    if (isEmpty(mappingData?.data?.targetMappings)) {
      dispatchResponseMessage({
        response: '',
        entity: 'Mapper',
        messageType: 'error',
        name: '',
        errorMessage: <>No target mappings found</>
      });
      return;
    }
    setMapperList(mappingData?.data);
  };

  const handleClose = () => {
    onCancel();
    form.resetFields();
  };

  return (
    <>
      <ModalForm
        width={780}
        open={open}
        form={form}
        title="Add Mapper"
        submitting={isLoading || isUperting}
        fields={[
          {
            name: 'name',
            type: FieldDataTypes.text,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 24
          },
          {
            name: 'targetObjectName',
            label: 'Salesforce',
            type: FieldDataTypes.picklist,
            options: [
              { apiName: EntityNames.Crm.account, label: 'Account' },
              { apiName: EntityNames.Crm.opportunity, label: 'Opportunity' },
              { apiName: 'OpportunityLineItem', label: 'Opportunity Product' }
            ],
            onChange: onChangeSourceEntity,
            optionsKeyField: 'apiName',
            optionsNameField: 'label',
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 12
          },
          {
            name: 'sourceObjectName',
            label: 'qWorks',
            type: FieldDataTypes.picklist,
            options: filter(allEntityDefsQuery?.data, (i) => i.hasMapper),
            onChange: onChangeTargetEntity,
            optionsKeyField: 'apiName',
            optionsNameField: 'label',
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 12
          }
        ]}
        onCancel={handleClose}
        onSubmit={handleSubmit}
      >
        {isLoading && <Loading />}
        {!isEmpty(mapperList?.sourceMappings) && mapperList?.targetMappings && (
          <AddMapperDiv>
            <Form.List name="sourceTargetMappers">
              {(fields, { add }) => {
                return (
                  <>
                    {map(fields, (field) => (
                      <div className="mb-3" key={field.key}>
                        <Flex className="items-center gap-3 rounded p-3 border border-solid border-neutral-200">
                          <div className="flex-1 add-row">
                            <span className="icon">
                              <FaArrowRight />
                            </span>
                            <FormItemsRenderer
                              fields={[
                                {
                                  //label: 'Source',
                                  name: [field.name, 'target'],
                                  type: FieldDataTypes.picklist,
                                  options: map(mapperList?.sourceMappings, (i) => ({ label: i, value: i })),
                                  optionsKeyField: 'value',
                                  optionsNameField: 'label',
                                  isEditable: true,
                                  isViewable: true,
                                  span: 12
                                },
                                {
                                  //label: 'Target',
                                  name: [field.name, 'source'],
                                  type: FieldDataTypes.picklist,
                                  options: map(mapperList?.targetMappings, (i) => ({ label: i, value: i })),
                                  optionsKeyField: 'value',
                                  optionsNameField: 'label',
                                  isEditable: true,
                                  isViewable: true,
                                  span: 12
                                }
                              ]}
                            />
                          </div>
                        </Flex>
                      </div>
                    ))}
                    <Button icon={<PlusCircleOutlined />} onClick={() => add()} className="w-full">
                      Add mapping
                    </Button>
                  </>
                );
              }}
            </Form.List>
          </AddMapperDiv>
        )}
      </ModalForm>
    </>
  );
};

export default AddMapperModal;
