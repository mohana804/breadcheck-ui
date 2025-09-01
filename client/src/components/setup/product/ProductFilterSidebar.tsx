import React, { useEffect, useState } from 'react';

import { Form } from 'antd';
import { each, every, filter, isEmpty, isString, keys, map, mapValues, orderBy, some } from 'lodash';

import FilterSidebar, { FilterSectionType } from '@/components/common/FilterSidebar';
import ResizableBox from '@/components/common/ResizableBox';

type Props = {
  show: boolean;
  width?: number | 'full';
  onHide?: () => any;
  resizeable?: boolean;
  allProducts: any[];
  sectionsFields?: string[];
  initialFilterValue?: Record<string, string[] | string>;
  additionalFilterSections?: string[];
  onFilterChanged?: (value: Record<string, string[] | string>) => any; // eslint-disable-line no-unused-vars
  setFilteredProducts?: (products: any[]) => any; // eslint-disable-line no-unused-vars
};
const ProductFilterSidebar: React.FC<Props> = ({
  show,
  onHide,
  resizeable,
  allProducts,
  initialFilterValue,
  sectionsFields,
  additionalFilterSections,
  onFilterChanged,
  setFilteredProducts
}) => {
  const [form] = Form.useForm();
  const [sections, setSections] = useState<FilterSectionType[]>([]);

  useEffect(() => {
    if (initialFilterValue) {
      const values = mapValues(initialFilterValue, (options) => {
        if (Array.isArray(options)) {
          return options.reduce(
            (acc, op) => {
              acc[op.toUpperCase()] = true;
              return acc;
            },
            {} as Record<string, boolean>
          );
        }
        return { [options.toUpperCase()]: true };
      });
      form.setFieldsValue(values);
    }
    if (!isEmpty(form.getFieldsValue())) handleFilter(form.getFieldsValue());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFilterValue, form, allProducts]);

  useEffect(() => {
    const sectionsObject: Record<string, { value: string; label: string }[]> = {};
    const allFields = sectionsFields || [
      'model',
      'type',
      'productFamily',
      'tags',
      'kvTags',
      ...(additionalFilterSections || [])
    ];
    each(allFields, (field) => {
      sectionsObject[field] = [];
    });

    // Tree data: only parent rows
    // Other : all
    const productsCanBeFiltered = filter(allProducts, (prod) => !prod.tree || prod.tree.length == 1);

    each(productsCanBeFiltered, (product) => {
      const productData = product.data || product;
      each(allFields, (field) => {
        const value = productData[field];

        if (Array.isArray(value)) {
          each(value, (item) => {
            if (item) {
              const itemValue = item.id;
              const itemLabel = item.name;
              const itemValues = item.values;
              const alreadyExists =
                field === 'kvTags'
                  ? sectionsObject[field].some(
                      (sectionItem) => sectionItem.value === buildKvTagString(itemLabel, itemValues)
                    )
                  : sectionsObject[field].some((sectionItem) => sectionItem.value === itemValue);
              if (!alreadyExists) {
                sectionsObject[field].push({
                  value: field === 'kvTags' ? buildKvTagString(itemLabel, itemValues) : itemValue,
                  label: isEmpty(itemValues) ? itemLabel : buildKvTagString(itemLabel, itemValues)
                });
              }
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
      const sorted = orderBy(options, ['value']);
      newSections.push({ name, options: sorted });
    });

    // setSections([...newSections.filter((section) => !isEmpty(section.options))]);
    setSections(newSections);
  }, [allProducts, sectionsFields, additionalFilterSections]);

  const buildKvTagString = (name: string, value: string[] = []) => {
    return `${name} - ${value?.length ? value.join(', ') : ''}`;
  };

  const handleFilter = (values: any) => {
    const filters: Record<string, string[] | string> = {};
    each(values, (options, key: string) => {
      filters[key] = map(
        filter(keys(options), (op) => !!options[op]),
        (op) => op?.toLowerCase()
      );
    });
    // for treeData
    const filteredData = filter(allProducts, (prod) => {
      const productData = prod.data ?? prod;
      const isNotMatchFilter = some(filters, (options, key) => {
        if (!isEmpty(options)) {
          if (key == 'tags') {
            return every(productData.tags, (tag) => !options.includes(tag.id?.toLowerCase()));
          } else if (key == 'kvTags') {
            return every(
              productData.kvTags,
              (kvTag) => !options.includes(buildKvTagString(kvTag.name, kvTag.values)?.toLowerCase())
            );
          } else {
            if (isString(productData[key])) {
              return !options.includes(productData[key]?.toLowerCase());
            } else {
              return !options.includes(productData[key]);
            }
          }
        } else return false;
      });

      return !isNotMatchFilter;
    });

    const parentIds: string[] = [];
    const filterMatchChildrenWithNoParent = filter(filteredData, (fd) => {
      if (!fd.tree) return true; // non treedata
      if (fd.tree?.length == 1) {
        parentIds.push(fd.id);
        return true;
      }
      return fd.tree?.length >= 2 && some(filteredData, (_fd) => _fd.id === fd.tree[0]);
    });
    const childRows = isEmpty(parentIds)
      ? []
      : filter(allProducts, (prod) => prod.tree?.length >= 2 && some(parentIds, (pId) => prod.tree?.includes(pId)));

    // console.log({ allProducts, filteredData, filterMatchChildrenWithNoParent, childRows });

    if (onFilterChanged) onFilterChanged(filters);
    if (setFilteredProducts) setFilteredProducts([...filterMatchChildrenWithNoParent, ...childRows]);
  };

  return resizeable == false ? (
    <div className="size-full pl-2">
      <FilterSidebar form={form} width="full" sections={sections} onClose={onHide} onChange={handleFilter} />
    </div>
  ) : (
    <ResizableBox
      initialWidth={200}
      toggleExpand={{ isExpanded: show, minWidth: 0, maxWidth: 200 }}
      minConstraints={[150, Infinity]}
      maxConstraints={[300, Infinity]}
    >
      <div className="size-full pr-2">
        <FilterSidebar form={form} width="full" sections={sections} onClose={onHide} onChange={handleFilter} />
      </div>
    </ResizableBox>
  );
};

export default ProductFilterSidebar;
