import React, { useEffect, useState } from 'react';

import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Form as AntForm, Col, Flex, Row, theme, Tooltip } from 'antd';
import { each, filter, find, isEmpty, map, omit } from 'lodash';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { getDimensionMetadata } from '@/components/common/metadata/setup';
import ModalForm from '@/components/common/modal/ModalForm';
import TitleDivider from '@/components/common/modal/TitleDivider';
import Button from '@/components/custom/Button';
import Empty from '@/components/custom/Empty';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllSetupObjectsQuery,
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetPricingFieldsByObjectQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { usePostSetupObjectMutation } from '@/redux/actions/setupAPI';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IPriceListItem } from '@/types/setup';
import { mapFormTags, mapKvTags, mapToFormKvTags } from '@/utils/tag';

type Props = {
  currentMatrix?: any;
  editedData: any;
  mode?: Mode;
  open: boolean;
  pli?: IPriceListItem;
  onClose: () => any;
  onAddNewDimension?: (values: any) => any; // eslint-disable-line
  onSubmitSuccess?: (values: any) => any; // eslint-disable-line
  refetch?: any;
};

const PriceDimensionFormModal: React.FC<Props> = ({ ...props }) => {
  const { token: themeToken } = theme.useToken();
  const { editedData, mode, open, pli, onAddNewDimension, onClose, refetch } = props;

  const [form] = AntForm.useForm<any>();
  const targetObjFormVal = AntForm.useWatch('dimensionObject', form);

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [attributeGroups, setAttributeGroups] = useState<any[]>([]);

  const [fieldOptions, setFieldOptions] = useState<any[]>([]);
  const [objects, setObjects] = useState<any[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.dimension, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: mode === undefined
    }
  );
  const allProductsQuery = useGetAllSetupObjectsQuery(
    { pathName: ApiPathNames.Setup.products },
    { refetchOnMountOrArgChange: true }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allTagsQuery = useGetAllTagsQuery({});
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allAttrGrpsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });

  const groupsByProductTemplateIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${pli?.productId}` },
    { skip: !pli?.productId, refetchOnMountOrArgChange: true }
  );
  const pricingFieldsQuery = useGetPricingFieldsByObjectQuery(targetObjFormVal, {
    skip:
      targetObjFormVal === null || targetObjFormVal === EntityNames.Setup.attribute || targetObjFormVal === undefined
  });
  const [upsertDim, { isLoading: upserting }] = usePostSetupObjectMutation();

  useEffect(() => {
    if (selectOptionsQuery?.isSuccess) {
      const objs: any[] = [...(selectOptionsQuery?.data?.[SelectionNames.Approval.target_object] || [])];
      objs.push({
        selectValue: EntityNames.Setup.attribute,
        displayName: EntityNames.Setup.attribute,
        type: 'CONFIG'
      });
      setObjects(objs);
    }
  }, [selectOptionsQuery]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      let editFields = [];
      const kvTagOptions = allKvTagsQuery?.data?.content;
      const valuesOptions: any = {};
      each(kvTagOptions, (option) => {
        valuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
      });

      console.log({ pli });
      const metadata = getDimensionMetadata({
        entityDef: entityDefQuery?.data,
        productId: pli?.productId,
        productOptions: allProductsQuery?.data,
        kvTagOptions,
        valuesOptions
      });
      editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
  }, [allProductsQuery, editedData, entityDefQuery, pli, selectOptionsQuery, allKvTagsQuery]);

  useEffect(() => {
    if (pricingFieldsQuery?.isSuccess && targetObjFormVal !== EntityNames.Setup.attribute) {
      const fields = map(pricingFieldsQuery?.data, (eachFld) => {
        return { id: eachFld, name: eachFld };
      });
      setFieldOptions(fields);
    }
  }, [pricingFieldsQuery, targetObjFormVal]);

  useEffect(() => {
    form.setFieldValue('kvTags', [{ customKey: [], customValues: [] }]);
    if (editedData) {
      const tags = map(editedData?.tags, (e) => e?.name);
      const kvTags = mapToFormKvTags(editedData?.kvTags);
      form.setFieldsValue({
        ...editedData,
        productId: pli?.productId,
        isActive: editedData?.isActive !== undefined ? editedData?.isActive : true,
        tags,
        kvTags
      });
      if (!isEmpty(editedData?.attributeGroupDimensions)) {
        form.setFieldsValue({
          attributes: map(editedData.attributeGroupDimensions, (attributeGroupDimension) => {
            return {
              attribute: attributeGroupDimension?.attributeIds,
              attributeGroup: attributeGroupDimension.groupTemplateId
            };
          }).flat()
          // attributeGroupDimensions: dimension.attributeGroupDimensions
        });
      }
    }
    form.setFieldValue('productId', pli?.productId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData, mode, pli]);

  useEffect(() => {
    if (groupsByProductTemplateIdQuery.data) {
      // console.log(groupsByProductTemplateIdQuery.data);
      setAttributeGroups(
        map(groupsByProductTemplateIdQuery.data?.attributeGroups, (att) =>
          find(allAttrGrpsQuery.data, (e) => e.id == att.groupTemplateId)
        )
      );
    }
  }, [groupsByProductTemplateIdQuery, allAttrGrpsQuery]);

  const handleSubmit = async (values: any) => {
    let payload = {
      ...editedData,
      ...values,
      kvTags: mapKvTags(allKvTagsQuery?.data?.content, values?.kvTags),
      tags: mapFormTags(allTagsQuery?.data, values?.tags),
      priceListItemId: pli?.id,
      priceListItemName: pli?.name,
      productId: pli?.productId,
      productName: pli?.productName
    };

    const attributeGroupDimensions: any[] = [];
    if (EntityNames.Setup.attribute === values?.dimensionObject) {
      payload = { ...payload, contextObject: EntityNames.Setup.attributeGroup, dimensionFields: [] };

      each(values?.attributes, (eachEntry) => {
        const selectedAGId = eachEntry?.attributeGroup;
        const selectedAG = find(allAttrGrpsQuery.data, (agByProduct) => agByProduct.id === selectedAGId);

        attributeGroupDimensions.push({
          attributeIds: eachEntry?.attribute,
          groupTemplateId: selectedAG?.id
        });
      });
    }
    payload = { ...payload, attributeGroupDimensions };
    payload = omit(payload, ['attributes']);
    // console.log('payload:: ', payload);

    const response: any = await upsertDim({
      pathName: ApiPathNames.Setup.dimension,
      payload: [payload]
    });
    // console.log({response});
    const isSuccess = dispatchResponseMessage({ response, entity: 'Price Dimension', name: editedData?.name });

    if (mode === Mode.Create && onAddNewDimension) {
      onAddNewDimension(response?.data?.[0]);
    }
    if (isSuccess) {
      refetch?.();
    }

    onClose?.();
    form.resetFields();
  };

  const onAGChange = (index: number, value: string) => {
    // clear attributes on AG change
    const copy = form.getFieldValue('attributes');
    copy[index] = { ...copy[index], attributeGroup: value, attribute: undefined };
    form.setFieldValue('attributes', copy);
  };

  const getAttributeOptions = (index: number) => {
    const formValues = form.getFieldsValue();
    const foundAGObject = find(
      groupsByProductTemplateIdQuery.data?.attributeGroups,
      (agByProduct) => agByProduct.groupTemplateId === formValues?.attributes?.[index]?.attributeGroup
    );
    return foundAGObject?.attributes;
  };

  const attributeFormItems = [
    {
      hide: true,
      isEditable: true,
      isViewable: false,
      name: 'attributeGroup',
      options: attributeGroups,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 0,
      type: FieldDataTypes.picklist
    },
    {
      hide: true,
      isEditable: true,
      isViewable: false,
      name: 'attribute',
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 0,
      type: FieldDataTypes.picklistTag
    }
  ];

  return (
    <ModalForm
      title={
        <>
          Price Dimension
          <TitleDivider type="vertical" />
          {mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`}
        </>
      }
      form={form}
      open={open}
      mode={mode}
      fields={formItems}
      submitting={upserting}
      onCancel={() => {
        onClose();
        form.resetFields();
      }}
      onSubmit={handleSubmit}
    >
      <Row gutter={24} style={{ marginBottom: 12 }} align="bottom">
        <Col span={12}>
          <GenericFormItem
            field={{
              name: 'dimensionObject',
              type: FieldDataTypes.picklist,
              hide: true,
              isEditable: true,
              isViewable: true,
              options: objects,
              optionsKeyField: 'selectValue',
              optionsNameField: 'displayName',
              label: 'Business Asset',
              span: 12
            }}
          />
        </Col>
        <Col span={12}>
          {targetObjFormVal !== EntityNames.Setup.attribute && (
            <GenericFormItem
              field={{
                name: 'dimensionFields',
                type: FieldDataTypes.picklist,
                hide: true,
                isEditable: true,
                isViewable: true,
                options: fieldOptions,
                optionsKeyField: 'id',
                optionsNameField: 'name',
                label: 'Fields',
                span: 12
              }}
              select={{
                loading: pricingFieldsQuery.isLoading,
                mode: 'multiple'
              }}
            />
          )}
        </Col>
      </Row>
      {targetObjFormVal === EntityNames.Setup.attribute && (
        <AntForm.List name="attributes">
          {(attributes, { add, remove }) => (
            <>
              <Flex align="center" justify="space-between" className="mb-2">
                <Title>Attributes</Title>
                <Tooltip title={isEmpty(attributeGroups) ? "Product doesn't have attribute associations" : 'Add Entry'}>
                  <Button
                    type="text"
                    icon={<PlusCircleOutlined />}
                    onClick={() => add()}
                    disabled={isEmpty(attributeGroups)}
                  >
                    Add
                  </Button>
                </Tooltip>
              </Flex>
              {attributes.length > 0 ? (
                <>
                  <Flex gap="small" className={`px-1 py-1 font-bold`} style={{ background: themeToken.colorPrimaryBg }}>
                    <div className="flex-1">Attribute Groups</div>
                    <div className="flex-1">Attributes</div>
                  </Flex>
                  {attributes.map((field, index) => (
                    <Flex key={field.key} gap="small" align="center" className="py-1 px-1">
                      {attributeFormItems.map((item) => (
                        <div className="flex-1" key={`${item.name}${index}`}>
                          <GenericFormItem
                            field={{
                              ...item,
                              name: [field.name, item.name as string],
                              options: (() => {
                                if (item.name === 'attribute') return getAttributeOptions(index);
                                else return item.options;
                              })()
                            }}
                            hideLabel={true}
                            select={{
                              onChange: item.name === 'attributeGroup' ? (value) => onAGChange(index, value) : undefined
                            }}
                          />
                        </div>
                      ))}
                      <div className="!flex-none">
                        <Button
                          className="!flex-none w-[32px]"
                          icon={<DeleteOutlined />}
                          onClick={() => remove(field.name)}
                        />
                      </div>
                    </Flex>
                  ))}
                </>
              ) : (
                <Empty type="colorful" />
              )}
            </>
          )}
        </AntForm.List>
      )}
    </ModalForm>
  );
};

export default PriceDimensionFormModal;
