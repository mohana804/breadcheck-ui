import React from 'react';

import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Form, theme, Tooltip } from 'antd';
import { each, find, isEmpty, map, omit } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import { generateModalTitle } from '@/components/common/modal/helper';
import Empty from '@/components/custom/Empty';
import Modal from '@/components/custom/Modal';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllSetupObjectsQuery,
  useGetPricingFieldsByObjectQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { IAttributeGroup, IPriceDimension, IPriceListItem } from '@/types/setup';

import { getAttributeObjectMetadata, getPriceDimensionMetadata } from './metadata';

type Props = {
  priceListItem: IPriceListItem;
  initialValues?: IPriceDimension;
  onClose: () => void;
  onSuccess?: (dimension: IPriceDimension) => void; // eslint-disable-line
};
const PriceDimensionModal: React.FC<Props> = ({ priceListItem, initialValues, onClose, onSuccess }) => {
  const { token } = theme.useToken();
  const [dimensionForm] = Form.useForm();
  const dimensionObject = Form.useWatch('dimensionObject', dimensionForm);

  // STATES
  const [triggerRerender, setTriggerRerender] = React.useState<boolean>(false);
  const [attributeGroups, setAttributeGroups] = React.useState<IAttributeGroup[]>([]);
  const [dimensionObjects, setDimensionObjects] = React.useState<{ selectValue: string; displayName: string }[]>([]);

  // QUERIES
  const allAttrGrpsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const pricingFieldsQuery = useGetPricingFieldsByObjectQuery(dimensionObject, {
    skip: !dimensionObject || dimensionObject === EntityNames.Setup.attribute
  });
  const productGroupAssociationsQuery = useGetSetupObjectQuery({
    pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${priceListItem.productId}`
  });
  const [saveDimension, { isLoading: savingDimension }] = usePostSetupObjectMutation();

  // EFFECTS
  React.useEffect(() => {
    if (selectOptionsQuery.isSuccess) {
      const objs: { selectValue: string; displayName: string }[] = [
        ...(selectOptionsQuery.data?.[SelectionNames.Approval.target_object] || [])
      ];
      objs.push({
        selectValue: EntityNames.Setup.attribute,
        displayName: EntityNames.Setup.attribute
      });
      setDimensionObjects(objs);
    }
  }, [selectOptionsQuery]);

  React.useEffect(() => {
    dimensionForm.setFieldsValue({
      ...initialValues,
      productName: priceListItem.productName,
      attributes: map(initialValues?.attributeGroupDimensions, (attributeGroupDimension) => ({
        attribute: attributeGroupDimension?.attributeIds,
        attributeGroup: attributeGroupDimension.groupTemplateId
      })).flat()
    });
  }, [priceListItem, dimensionForm, initialValues]);

  React.useEffect(() => {
    if (productGroupAssociationsQuery.data) {
      setAttributeGroups(
        map(productGroupAssociationsQuery.data?.attributeGroups, (att) =>
          find(allAttrGrpsQuery.data, (e) => e.id == att.groupTemplateId)
        )
      );
    }
  }, [productGroupAssociationsQuery, allAttrGrpsQuery]);

  // METHODS
  const onRerender = () => {
    console.log('onRerender');
    setTriggerRerender(!triggerRerender);
  };

  const onAGChange = (index: number, value: string) => {
    const copy = dimensionForm.getFieldValue('attributes');
    copy[index] = { ...copy[index], attributeGroup: value, attribute: undefined };
    dimensionForm.setFieldValue('attributes', copy);
    onRerender();
  };

  const getAttributeOptions = (index: number) => {
    const formValues = dimensionForm.getFieldsValue();
    const foundAGObject = find(
      productGroupAssociationsQuery.data?.attributeGroups,
      (agByProduct) => agByProduct.groupTemplateId === formValues?.attributes?.[index]?.attributeGroup
    );
    return foundAGObject?.attributes as any[];
  };

  const onSubmit = async (formValues: any) => {
    let payload = {
      ...initialValues,
      ...formValues,
      productId: priceListItem.productId,
      productName: priceListItem.productName,
      priceListItemId: priceListItem.id,
      priceListItemName: priceListItem.name
    };

    const attributeGroupDimensions: any[] = [];
    if (EntityNames.Setup.attribute === formValues.dimensionObject) {
      payload = { ...payload, contextObject: EntityNames.Setup.attributeGroup, dimensionFields: [] };

      each(formValues.attributes, (eachEntry) => {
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

    const response: any = await saveDimension({ pathName: ApiPathNames.Setup.dimension, payload: [payload] });
    const isSuccess = dispatchResponseMessage({ response, entity: 'Price Dimension', name: payload.name });
    if (!isSuccess) return;

    dimensionForm.resetFields();
    onClose();
    onSuccess?.(response?.data?.[0]);
  };

  return (
    <Modal
      open
      onOk={dimensionForm.submit}
      title={generateModalTitle(['Price Dimension', initialValues ? `Edit ${initialValues.name}` : 'Creation'])}
      okText="Save"
      loading={savingDimension}
      onCancel={onClose}
    >
      <Form form={dimensionForm} layout="vertical" onFinish={onSubmit}>
        <FormItemsRenderer
          fields={getPriceDimensionMetadata({
            dimensionObject,
            dimensionObjects,
            dimensionFields: map(pricingFieldsQuery.data, (eachFld) => ({ id: eachFld, name: eachFld }))
          }).filter((item) => item.isEditable)}
        />

        {dimensionObject === EntityNames.Setup.attribute && (
          <Form.List name="attributes">
            {(attributes, { add, remove }) => (
              <div className="mt-3">
                <Flex align="center" justify="space-between" className="mb-2">
                  <Text>Attributes</Text>
                  <Tooltip
                    title={isEmpty(attributeGroups) ? "Product doesn't have attribute associations" : 'Add Entry'}
                  >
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
                  <React.Fragment>
                    <Flex gap="small" className={`px-1 py-1 font-bold`} style={{ background: token.colorPrimaryBg }}>
                      <div className="flex-1">Attribute Groups</div>
                      <div className="flex-1">Attributes</div>
                    </Flex>
                    {attributes.map((field, index) => (
                      <Flex key={field.key} align="center" className="py-1 px-1 gap-2">
                        {getAttributeObjectMetadata({ attributeGroups }).map((item) => (
                          <div className="flex-1" key={`${item.name}${index}`}>
                            <GenericFormItem
                              field={{
                                ...item,
                                name: [field.name, item.name as string],
                                options: item.name === 'attribute' ? getAttributeOptions(index) : item.options
                              }}
                              select={{
                                onChange:
                                  item.name === 'attributeGroup' ? (value) => onAGChange(index, value) : undefined
                              }}
                              hideLabel={true}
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
                  </React.Fragment>
                ) : (
                  <Empty />
                )}
              </div>
            )}
          </Form.List>
        )}
      </Form>
    </Modal>
  );
};

export default PriceDimensionModal;
