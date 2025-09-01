'use client';
import React, { useEffect, useState } from 'react';

import { CaretRightOutlined } from '@ant-design/icons';
import { Collapse, Empty, Form } from 'antd';
import { each, filter, find, flatMap, isEmpty, map, uniqBy } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import Loading from '@/components/common/loading/Loading';
import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import useCatalog from '@/hooks/useCatalog';
import { useGetSetupObjectQuery } from '@/redux/actions';
import attributeAPI from '@/redux/actions/setup/attributeAPI';
import setupAPI from '@/redux/actions/setupAPI';
import { IAttribute, IAttributeGroup, IAttributeValue, IPriceListItem } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct, ProductType } from '@/types/setup/product';

import { mapSelectedOptions } from '../helper';

const validTypes = [
  ProductType.Feature.toLowerCase(),
  ProductType.Option.toLowerCase(),
  //ProductType.Standalone.toLowerCase(),
  ProductType.FeatureOffering.toLowerCase()
];

type AttributeGroupFormat = {
  attributeGroup: IAttributeGroup;
  template: IGroupTemplate;
  attributes: IAttribute[];
};

type Props = {
  configedProduct?: { product: IProduct; priceListItem: IPriceListItem };
  attributeGroups?: { groupTemplateId: string; attributes: IAttribute[] }[];
  attributeGroupMaps?: any[];
  onSave?: (attributeGroupMaps: any[]) => void; // eslint-disable-line
  onCloseModal?: () => void;
};

const AttributesConfigModal: React.FC<Props> = ({
  attributeGroups: attributeGroupsProp,
  configedProduct: configedProductProp,
  attributeGroupMaps,
  onSave,
  onCloseModal
}) => {
  const dispatch = useAppDispatch();
  const {
    configedProduct: catalogConfigedProduct,
    setConfigedProduct: setCatalogConfigedProduct,
    configedLineItem,
    setConfigedLineItem,
    addProdsToBag,
    repriceLineItems
  } = useCatalog();
  const [form] = Form.useForm();

  const [isLoading, setIsLoading] = useState(false);
  const [attributeGroups, setAttributeGroups] = useState<AttributeGroupFormat[]>([]);
  const [configedProduct, setConfigedProduct] = useState<{ product: IProduct; priceListItem: IPriceListItem }>();

  useEffect(() => {
    if (configedProductProp) {
      setConfigedProduct(configedProductProp);
    } else {
      setConfigedProduct(catalogConfigedProduct);
    }
  }, [configedProductProp, catalogConfigedProduct]);

  const configedProductType =
    configedProduct?.priceListItem.productType.toLowerCase() ?? configedLineItem?.productType.toLowerCase();
  const configedProductId = configedProduct?.product.id ?? configedLineItem?.productId;
  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${configedProductId}` },
    { skip: !configedProductType }
  );

  const productAssociationsByTemplateId = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${configedProductId}` },
    { skip: !configedProductType || !!attributeGroupsProp }
  );

  const allAGTemplatesQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_type_ag}` },
    { skip: !configedProductType }
  );

  useEffect(() => {
    if (attributeGroupMaps) {
      const _formValues: Record<string, any> = {};
      each(attributeGroupMaps, (item) => {
        console.log(item);
        const agValues: Record<string, any> = {};
        each(item.attributes, (attr) => {
          if (attr.attributeType == 'checkbox') {
            const attrCheckBoxValues: Record<string, boolean> = {};
            each(attr.attributeValues, (val) => {
              attrCheckBoxValues[val.id] = true;
            });
            agValues[attr.id] = attrCheckBoxValues;
          }
          if (attr.attributeType == 'picklist') {
            agValues[attr.id] = attr.attributeValues[0].id;
          } else {
            agValues[attr.id] = attr.attributeValues[0];
          }
        });
        _formValues[item.attributeGroupId] = agValues;
      });
      form.setFieldsValue(_formValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    (async () => {
      if ((attributeGroupsProp || productAssociationsByTemplateId.data) && allAGTemplatesQuery.data) {
        setIsLoading(true);
        const allAttributeGroups = attributeGroupsProp || productAssociationsByTemplateId.data.attributeGroups;
        const allAGs: AttributeGroupFormat[] = await Promise.all(
          map(uniqBy(allAttributeGroups as any[], 'groupTemplateId'), async (item) => {
            const template = find(allAGTemplatesQuery.data, (temp) => temp.id === item.groupTemplateId);

            const attributeIds = map(item.attributes, (att) => att.id);
            const attributeGroupQuery = await dispatch(
              setupAPI.endpoints.getSetupObject.initiate({
                pathName: `${ApiPathNames.Setup.optionGroup_groupTemplate}/${item.groupTemplateId}`
              })
            );
            // console.log(attributeGroupQuery.data);
            const attributeValuesBuAttrIds = await dispatch(
              attributeAPI.endpoints.getAttributeValuesByAttributeIds.initiate(attributeIds)
            );

            return {
              template,
              attributeGroup: attributeGroupQuery.data,
              attributes: map(item.attributes, (attr) => ({
                ...attr,
                attributeValues: filter(attributeValuesBuAttrIds.data, (attrVal) => attrVal.attribute.id === attr.id)
              }))
            };
          })
        );
        // console.log({ allAGs });
        setAttributeGroups(allAGs);
        setIsLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productAssociationsByTemplateId, allAGTemplatesQuery]);

  const handleCloseModal = () => {
    if (onCloseModal) {
      onCloseModal();
    } else {
      setCatalogConfigedProduct(undefined);
      setConfigedLineItem(undefined);
    }
  };

  const handleSubmit = async (values: any) => {
    if (configedProduct || configedLineItem) {
      const attributeGroupMaps = mapSelectedOptions(values, attributeGroups);

      // console.log({ values, attributeGroupMaps });

      if (onSave) {
        onSave(attributeGroupMaps);
      } else {
        if (configedLineItem) {
          setIsLoading(true);
          await repriceLineItems({ lineItems: [{ ...configedLineItem, attributeGroupMaps }] });
          setIsLoading(false);
        } else if (configedProduct) {
          const addedLineItems = await addProdsToBag([{ ...configedProduct, attributeGroupMaps }]);
          if (isEmpty(addedLineItems)) {
            dispatchResponseMessage({ errorMessage: 'Add Standalone Product failed!!!' });
          } else {
            dispatchResponseMessage({ successMessage: 'Add Product to Bag successfully' });
          }
        }
      }
      handleCloseModal();
    }
  };

  return (
    <Modal
      open={!!configedProductType && validTypes.includes(configedProductType)}
      title={generateModalTitle([
        'Catalog',
        `Configure ${configedProduct?.product.name ?? configedLineItem?.productName}`
      ])}
      okText="Save"
      onOk={form.submit}
      onCancel={handleCloseModal}
    >
      {(templatesByProductIdQuery.isFetching || productAssociationsByTemplateId.isFetching || isLoading) && <Loading />}
      {isEmpty(attributeGroups) ? (
        <Empty />
      ) : (
        <Form layout="vertical" form={form} onFinish={handleSubmit}>
          <Collapse
            defaultActiveKey={map(attributeGroups, (ag) => ag.template.id)}
            expandIcon={({ isActive }: { isActive?: boolean }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
            items={map(attributeGroups, (attrGrp) => ({
              key: attrGrp.template.id,
              label: attrGrp.template.name,
              children: (
                <FormItemsRenderer
                  fields={flatMap(attrGrp.attributes, (attr) => {
                    const attrOptions: IAttributeValue[] = attr.attributeValues || [];
                    const field =
                      attr.attributeType == 'checkbox'
                        ? map(attrOptions, (op) => ({
                            name: [attrGrp.template.id, attr.id, op.id],
                            type: attr.attributeType,
                            hide: false,
                            isEditable: true,
                            isViewable: true,
                            label: op.name,
                            span: 8
                          }))
                        : [
                            {
                              name: [attrGrp.template.id, attr.id],
                              type: attr.attributeType,
                              hide: false,
                              isEditable: true,
                              isViewable: true,
                              options: attrOptions,
                              optionsKeyField: 'id',
                              optionsNameField: 'name',
                              label: attr.name,
                              placeholder: `Enter ${attr.name}`,
                              span: 24
                            }
                          ];

                    return field;
                  })}
                />
              )
            }))}
          />
        </Form>
      )}
    </Modal>
  );
};

export default AttributesConfigModal;
