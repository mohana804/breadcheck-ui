import React, { useEffect, useState } from 'react';

import { CloseOutlined } from '@ant-design/icons';
import { Button, Divider, Flex, Form } from 'antd';
import { each, every, filter, flatMap, isEmpty, keys, map, some, startCase, uniq } from 'lodash';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { useGetAllCrmObjectsQuery } from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { crm_types } from '@/types/api';
import { IProduct } from '@/types/setup';

const FilterSection: React.FC<{ name: string; options: string[] }> = ({ name, options }) => {
  return (
    <>
      <div className="mb-2">
        <Text strong>{startCase(name.replaceAll('Id', ''))}</Text>
      </div>
      {options.map((option) => (
        <GenericFormItem
          key={option}
          field={{
            name: [name, option],
            type: FieldDataTypes.checkbox,
            isEditable: true,
            isViewable: true,
            label: startCase(option)
          }}
        />
      ))}
    </>
  );
};

type Props = {
  onClose: () => any;
  accountId?: string;
  displayCustomerCatalogFilter?: boolean;
  productsByType: {
    [key: string]: IProduct[];
  };
  setProductsByType: React.Dispatch<React.SetStateAction<Record<string, IProduct[]> | undefined>>;
  // eslint-disable-next-line no-unused-vars
  onCustomerCatalogChange?: (accountId: string | undefined) => any;
};
const CatalogFilter: React.FC<Props> = ({
  accountId,
  displayCustomerCatalogFilter,
  productsByType,
  onClose,
  setProductsByType
  //onCustomerCatalogChange
}) => {
  const [form] = Form.useForm();
  const [sections, setSections] = useState<{ name: string; options: string[] }[]>([]);

  const { data: allAccounts } = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allKvTagsQuery = useGetAllKvTagsQuery({});

  useEffect(() => {
    form.setFieldValue('customerCatalog', accountId);
  }, [accountId, form]);

  useEffect(() => {
    const sectionsObject: Record<string, string[]> = {
      model: [],
      type: [],
      productFamily: []
    };
    const allProducts = flatMap(productsByType, (prods) => prods);
    each(allProducts, (prod) => {
      const prodType = prod.data?.type;
      const prodModel = prod.data?.model;
      const prodFamily = prod.data?.productFamily;

      const { model, type, productFamily } = sectionsObject;
      if (prodModel && model.length < 2 && !model.includes(prodModel)) {
        model.push(prodModel);
      }

      if (prodType && !type.includes(prodType)) {
        type.push(prodType);
      }

      if (prodFamily && !productFamily.includes(prodFamily)) {
        productFamily.push(prodFamily);
      }
    });

    const sections: { name: string; options: string[] }[] = [];
    each(sectionsObject, (options, name) => sections.push({ name, options }));
    setSections([
      ...sections.filter((section) => !isEmpty(section.options)),
      {
        name: 'kvTags',
        options: uniq(map(allKvTagsQuery.data?.content, (kvTag) => kvTag.name))
      }
    ]);
  }, [productsByType, allKvTagsQuery]);

  const handleValuesChange = (_: any, values: any) => {
    const filters: Record<string, string[]> = {};
    each(values, (options, key: string) => {
      filters[key] = filter(keys(options), (op) => !!options[op]);
      // if (key === 'customerCatalog') {
      //   onCustomerCatalogChange(values[key]);
      // } else {
      //   filters[key] = filter(keys(options), (op) => !!options[op]);
      // }
    });
    const filteredProducts: Record<string, IProduct[]> = {};
    console.log({ productsByType });
    each(productsByType, (prods, prodType) => {
      filteredProducts[prodType] = filter(prods, (prod) => {
        const isNotMatchFilter = some(filters, (options, key) => {
          if (!isEmpty(options) && key == 'tags') {
            return every(prod?.data?.tags, (tag) => !options.includes(tag.name.toLowerCase()));
          } else if (!isEmpty(options) && key == 'kvTags') {
            return every(prod?.data?.kvTags, (kvTag) => !options.includes(kvTag.name.toLowerCase()));
          }

          return !isEmpty(options) && !options.includes(prod.data?.[key as keyof IProduct]);
        });
        return !isNotMatchFilter;
      });
    });
    setProductsByType(filteredProducts);
  };

  return (
    <div className="w-[220px]">
      <Flex justify="space-between" align="center">
        <Text strong>Filters</Text>
        <Button shape="circle" type="text" icon={<CloseOutlined />} onClick={onClose} />
      </Flex>

      <Divider className="my-2 border-neutral-200" />

      <Form
        form={form}
        style={{ height: 'calc(100% - 61px)', overflowY: 'auto', paddingRight: 8 }}
        onValuesChange={handleValuesChange}
      >
        {displayCustomerCatalogFilter && (
          <>
            <div className="mb-2">
              <Text strong>Customer Catalog</Text>
            </div>
            <GenericFormItem
              hideLabel
              field={{
                name: 'customerCatalog',
                type: FieldDataTypes.picklist,
                isEditable: true,
                isViewable: true,
                options: allAccounts?.data,
                optionsKeyField: 'id',
                optionsNameField: 'name'
              }}
            />
            <Divider className="my-2 border-neutral-200" />
          </>
        )}

        {sections.map((section) => (
          <>
            <FilterSection name={section.name} options={section.options} />
            <Divider className="my-2 border-neutral-200" />
          </>
        ))}
      </Form>
    </div>
  );
};

export default CatalogFilter;
