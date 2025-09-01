import React from 'react';

import { each, find, isEmpty, map, omit } from 'lodash';

import { Form, FormItemsRenderer, FormList, Modal, ModalProps } from '@/components/common2';
import { FormItemType } from '@/components/common2/form/type/form.type';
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

import { getMatrixDimensionMetadata } from '../../metadata/matrixDimension';

export type MatrixDimensionModalProps = ModalProps & {
  dimension?: IPriceDimension;
  priceListItem: IPriceListItem;
  onSuccess?: () => void;
};
export const MatrixDimensionModal: React.FC<MatrixDimensionModalProps> = ({
  dimension,
  priceListItem,
  onSuccess,
  ...modalProps
}) => {
  const [dimensionForm] = Form.useForm();
  // STATES
  const attributes = Form.useWatch('attributes', dimensionForm);
  const dimensionObject = Form.useWatch('dimensionObject', dimensionForm);
  const [attributeGroups, setAttributeGroups] = React.useState<IAttributeGroup[]>([]);

  // QUERIES
  const allAttrGrpsQuery = useGetAllSetupObjectsQuery(
    { pathName: ApiPathNames.Setup.groupTemplate_by_type_ag },
    { skip: dimensionObject !== EntityNames.Setup.attribute }
  );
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
    if (dimension) {
      dimensionForm.setFieldsValue({
        ...dimension,
        attributes: map(dimension.attributeGroupDimensions, (attributeGroupDimension) => ({
          attribute: attributeGroupDimension?.attributeIds,
          attributeGroup: attributeGroupDimension.groupTemplateId
        })).flat()
      });
    }
  }, [dimension, dimensionForm]);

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
  const closeModal = () => {
    dimensionForm.resetFields();
    modalProps.onCancel?.();
  };

  const onSave = async () => {
    await dimensionForm.validateFields();
    const values = dimensionForm.getFieldsValue();

    let payload = {
      ...dimension,
      ...values,
      productId: priceListItem.productId,
      productName: priceListItem.productName,
      priceListItemId: priceListItem.id,
      priceListItemName: priceListItem.name,
      kvTags: [],
      tags: []
    };

    const attributeGroupDimensions: any[] = [];
    if (EntityNames.Setup.attribute === values.dimensionObject) {
      payload = { ...payload, contextObject: EntityNames.Setup.attributeGroup, dimensionFields: [] };

      each(values.attributes, (eachEntry) => {
        const selectedAGId = eachEntry?.attributeGroup;
        const selectedAG = find(allAttrGrpsQuery.data, (agByProduct) => agByProduct.id === selectedAGId);

        attributeGroupDimensions.push({
          attributeIds: [eachEntry?.attribute],
          groupTemplateId: selectedAG?.id
        });
      });
    }
    payload = { ...payload, attributeGroupDimensions };
    payload = omit(payload, ['attributes']);
    const response = await saveDimension({ pathName: ApiPathNames.Setup.dimension, payload: [payload] });
    const isSuccess = dispatchResponseMessage({ response, entity: 'Price Dimension', name: payload.name });
    if (isSuccess) {
      onSuccess?.();
      closeModal();
    }
  };

  const getAttributeOptions = (index: number) => {
    const foundAGObject = find(
      productGroupAssociationsQuery.data?.attributeGroups,
      (agByProduct) => agByProduct.groupTemplateId === attributes?.[index]?.attributeGroup
    );
    return foundAGObject?.attributes as any[];
  };

  return (
    <Modal
      open
      width={600}
      title={['Price Dimension', dimension ? `Edit ${dimension.name}` : 'Creation']}
      okButtonProps={{ loading: savingDimension, children: 'Save', onClick: onSave }}
      {...modalProps}
      onCancel={closeModal}
    >
      <Form
        form={dimensionForm}
        metadata={getMatrixDimensionMetadata({
          dimensionObject,
          dimensionFields: map(pricingFieldsQuery.data, (eachFld) => ({ id: eachFld, name: eachFld })),
          dimensionObjects: [
            ...(selectOptionsQuery.data?.[SelectionNames.Approval.target_object] || []),
            { selectValue: EntityNames.Setup.attribute, displayName: EntityNames.Setup.attribute }
          ].filter((f) => f.selectValue !== 'Attribute' || !isEmpty(attributeGroups))
        })}
      >
        {dimensionObject === 'Attribute' && (
          <div className="h-[300px]">
            <FormList
              name="attributes"
              itemRenderer={(idx) => (
                <FormItemsRenderer
                  gutter={8}
                  hideLabel
                  items={[
                    {
                      name: [idx, 'attributeGroup'],
                      type: FormItemType.PICK_LIST,
                      formItemProps: {
                        placeholder: 'Attribute Group',
                        options: attributeGroups,
                        optionsKeyField: 'id',
                        optionsNameField: 'name'
                      }
                    },
                    {
                      name: [idx, 'attribute'],
                      type: FormItemType.PICK_LIST,
                      formItemProps: {
                        placeholder: 'Attribute',
                        options: getAttributeOptions(idx),
                        optionsKeyField: 'id',
                        optionsNameField: 'name'
                      }
                    }
                  ]}
                />
              )}
            />
          </div>
        )}
      </Form>
    </Modal>
  );
};
