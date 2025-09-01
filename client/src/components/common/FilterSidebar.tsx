import React, { useEffect } from 'react';

import { CloseOutlined } from '@ant-design/icons';
import { Button, Divider, Flex, Form, FormInstance } from 'antd';
import { isEmpty, startCase } from 'lodash';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export type FilterSectionType = { name: string; options?: { value: string; label: string }[]; metadata?: IMetadata };

const FilterSection: React.FC<{ section: FilterSectionType }> = ({ section }) => {
  let title = startCase(section.name?.replaceAll('Id', '')?.replaceAll('_s', ''));
  switch (section.name) {
    case 'classificationl1_s':
      title = 'Classification L1';
      break;
    case 'classificationl2_s':
      title = 'Classification L2';
      break;
    case 'elementtype_s':
      title = 'Element Type';
      break;
    case 'offertag_s':
      title = 'Offer Tag';
      break;
    case 'tagforbilling_s':
      title = 'Tag For Billing';
      break;
    case 'custatus_s':
      title = 'CU Status';
      break;
    case 'cutype_s':
      title = 'CU Type';
      break;
    case 'itemcategory_s':
      title = 'Item Category';
      break;
    case 'testl2classfortest_s':
      title = 'L2 Class';
      break;
    case 'l1code_s':
      title = 'L1 Code';
      break;
    case 'l2codebg_s':
      title = 'L2 Code BG';
      break;
    case 'l3bgcode_s':
      title = 'L3 Code BG';
      break;
    case 'l4bg1code_s':
      title = 'L4 BG1 Code';
      break;
    case 'l5bg2code_s':
      title = 'L5 BG2 Code';
      break;
    case 'l6bg3code_s':
      title = 'L6 BG3 Code';
      break;
    case 'isexist_s':
      title = 'Is Exist';
      break;
  }
  return (
    <>
      <div className="mb-2">
        <Text strong>{title}</Text>
      </div>
      {isEmpty(section.options) && !section.metadata && <Text level={1}>No Matching Products data to filter by</Text>}
      {section.options &&
        section.options.map((option) => (
          <GenericFormItem
            key={option.value}
            field={{
              name: [section.name, option.value],
              type: FieldDataTypes.checkbox,
              isEditable: true,
              isViewable: true,
              label: option.label
            }}
          />
        ))}

      {section.metadata && <GenericFormItem hideLabel field={section.metadata} />}
    </>
  );
};

type Props = {
  form: FormInstance;
  width?: number | 'full';
  onClose?: () => any;
  onChange: (values: any) => any; //eslint-disable-line no-unused-vars
  sections: FilterSectionType[];
  triggerReset?: number;
};
const FilterSidebar: React.FC<Props> = ({ form, width, sections, triggerReset, onClose, onChange }) => {
  useEffect(() => {
    if (triggerReset && triggerReset > 0) {
      form.resetFields();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerReset]);

  const handleValuesChange = (_: any, values: any) => {
    onChange(values);
  };

  return (
    <div className={`h-full ${width == 'full' ? 'w-full' : `w-[${width ?? 220}px]`}`}>
      <Flex justify="space-between" align="center">
        <Text strong>Filters</Text>
        {onClose && <Button shape="circle" type="text" icon={<CloseOutlined />} onClick={onClose} />}
      </Flex>

      <Divider className="my-2 border-neutral-200" />

      <Form
        form={form}
        style={{ height: 'calc(100% - 61px)', overflowY: 'auto', paddingRight: 8 }}
        onValuesChange={handleValuesChange}
      >
        {sections.map((section) => (
          <React.Fragment key={section.name}>
            <FilterSection section={section} />
            <Divider className="my-2 border-neutral-200" />
          </React.Fragment>
        ))}
      </Form>
    </div>
  );
};

export default FilterSidebar;
