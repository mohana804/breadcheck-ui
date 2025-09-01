import React, { useEffect, useState } from 'react';

import { Form } from 'antd';
import { each, every, filter, isEmpty, keys, map, some } from 'lodash';

import FilterSidebar, { FilterSectionType } from '@/components/common/FilterSidebar';
import { IProduct } from '@/types/setup';

const mapTemp: any = {
  itemcategory_s: 'Item Category',
  currency_s: 'Currency',
  customermaterialnumber_s: 'Customer Material Number'
};

type Props = {
  show: boolean;
  width?: number;
  onHide: () => any;
  allProducts: any[];
  sectionsFields?: ('model' | 'type' | 'productFamily' | 'tags' | 'kvTags')[];
  // eslint-disable-next-line no-unused-vars
  setFilteredProducts: (products: IProduct[]) => any;
  nameLabelMap?: any;
};
const CatalogDSFilter: React.FC<Props> = ({
  show,
  width,
  onHide,
  allProducts,
  sectionsFields,
  setFilteredProducts
  //nameLabelMap
}) => {
  const [form] = Form.useForm();
  const [sections, setSections] = useState<FilterSectionType[]>([]);

  useEffect(() => {
    const sectionsObject: Record<string, { value: string; label: string }[]> = {};
    const allFields = sectionsFields || [
      'itemcategory_s',
      'currency_s',
      'customermaterialnumber_s',
      'optiongroup_s',
      'productFamily',
      'tags',
      'kvTags'
    ];
    each(allFields, (field) => {
      sectionsObject[field] = [];
    });
    each(allProducts, (product) => {
      const productData = product.data || product;
      each(allFields, (field) => {
        const value = productData[field];

        if (Array.isArray(value)) {
          each(value, (item) => {
            const itemValue = item.id;
            const itemLabel = item.name;
            const alreadyExists = sectionsObject[field].some((sectionItem) => sectionItem.value === itemValue);
            if (!alreadyExists) {
              sectionsObject[field].push({ value: itemValue, label: itemLabel });
            }
          });
        } else if (value) {
          const alreadyExists = sectionsObject[field].some((sectionItem) => sectionItem.value === value);
          if (!alreadyExists) {
            sectionsObject[field].push({ value, label: value });
          }
        }
      });
    });
    const newSections: FilterSectionType[] = [];
    each(sectionsObject, (options, name) => {
      newSections.push({ name: mapTemp?.[name], options }); //nameLabelMap?.get?.[name]??name
    });

    setSections([...newSections.filter((section) => !isEmpty(section.options))]);
  }, [allProducts, sectionsFields]);

  const handleFilter = (values: any) => {
    const filters: Record<string, string[] | string> = {};
    each(values, (options, key: string) => {
      filters[key] = map(
        filter(keys(options), (op) => !!options[op]),
        (op) => op.toLowerCase()
      );
    });

    setFilteredProducts(
      filter(allProducts, (prod) => {
        const productData = prod.data ?? prod;
        const isNotMatchFilter = some(filters, (options, key) => {
          if (!isEmpty(options)) {
            if (key == 'tags') {
              return every(productData.tags, (tag) => !options.includes(tag.id.toLowerCase()));
            } else if (key == 'kvTags') {
              return every(productData.kvTags, (kvTag) => !options.includes(kvTag.id.toLowerCase()));
            } else return !options.includes(productData[key as keyof IProduct]?.toLowerCase());
          } else return false;
        });
        return !isNotMatchFilter;
      })
    );
  };

  return (
    <div className="h-full overflow-hidden" style={{ width: show ? undefined : 0 }}>
      <FilterSidebar form={form} width={width} sections={sections} onClose={onHide} onChange={handleFilter} />;
    </div>
  );
};

export default CatalogDSFilter;
