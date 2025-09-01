'use client';
import React, { useEffect } from 'react';

import { Button, Flex, Form, FormInstance, theme } from 'antd';
import { each, find, lowerCase, map, startCase } from 'lodash';

import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';

import GenericFormItem from './GenericFormItem';

type Props = {
  form?: FormInstance;
  fields: Record<string, Object | string>;
  dataTable: any[];
  searchedField?: string;
  scrollToLookupValue?: string;
  onSubmit?: (vals: any) => any; // eslint-disable-line
};

const PdfForm: React.FC<Props> = ({ form, fields, dataTable, searchedField, scrollToLookupValue, onSubmit }) => {
  const { token } = theme.useToken();
  const [pdfForm] = Form.useForm();

  useEffect(() => {
    if (scrollToLookupValue) {
      const inputs = document.querySelectorAll('input');
      inputs.forEach((input) => {
        if (input.value.includes(scrollToLookupValue)) {
          input.scrollIntoView({ behavior: 'smooth', block: 'center' });
          input.style.transition = '0.3s';
          setTimeout(() => {
            input.style.background = 'yellow';
          }, 500);
          setTimeout(() => {
            input.style.background = '';
          }, 1000);
        }
      });
    }
  }, [scrollToLookupValue]);

  useEffect(() => {
    pdfForm.setFieldsValue(formatData());

    // eslint-disable-next-line
  }, [fields]);

  useEffect(() => {
    if (searchedField) {
      const allElements = document.querySelectorAll<HTMLElement>('*');
      const ele = find(allElements, (element) => element.id.includes(searchedField));
      if (ele) {
        const input = ele.getElementsByTagName('input')[0];
        input.focus();

        ele.scrollIntoView({ block: 'center', inline: 'nearest' });
        ele.style.transition = '0.3s';
        setTimeout(() => {
          ele.style.background = 'yellow';
        }, 500);
        setTimeout(() => {
          ele.style.background = '';
        }, 1000);
      }
    }
  }, [searchedField]);

  const formatData = () => {
    const formattedFields: Record<string, any> = {};
    const otherFields: Record<string, any> = {};
    each(fields, (fields, section) => {
      if (typeof fields === 'object') formattedFields[section] = fields;
      else otherFields[section] = fields;
    });
    return { ...formattedFields, Other: otherFields };
  };

  const handleeFinish = (vals: any) => {
    if (onSubmit) onSubmit({ fields: vals, table: dataTable });
  };

  const getFieldType = (name: string, val: string | number) => {
    if (typeof val === 'string') {
      return name.toLowerCase().includes('phone') ? 'phoneNumber' : 'input';
    }
    return 'inputNumber';
  };

  const FormItem: React.FC<{ rootName: string[]; name: string; val: string | number }> = ({ rootName, name, val }) => (
    <div key={val + name} id={lowerCase(name)} className="mb-2">
      <GenericFormItem
        field={{
          name: [...rootName, name],
          label: startCase(name),
          type: FieldDataTypes[getFieldType(name, val)],
          isEditable: true,
          isViewable: true
        }}
      />
    </div>
  );

  return (
    <Form layout="vertical" className="size-full" form={form || pdfForm} onFinish={handleeFinish}>
      <Flex className="w-full justify-center flex-wrap gap-6 overflow-auto" style={{ height: 'calc(100% - 40px)' }}>
        {map(formatData(), (fields, section) => (
          <div className="basis-[300px] flex-1 shadow rounded p-3" style={{ border: `1px solid ${token.colorBorder}` }}>
            <Title id={lowerCase(section)} className="mb-1">
              {startCase(section)}
            </Title>
            {map(fields, (val, name) => {
              if (['string', 'number'].includes(typeof val)) {
                return <FormItem key={name} rootName={[section]} name={name} val={val} />;
              } else {
                return (
                  <React.Fragment key={name}>
                    <Title id={lowerCase(name)} className="mb-1 pt-2">
                      {startCase(name)}
                    </Title>
                    {map(val, (subVal, subName) => (
                      <FormItem key={subName} rootName={[section, name]} name={subName} val={subVal} />
                    ))}
                  </React.Fragment>
                );
              }
            })}
          </div>
        ))}
      </Flex>

      <Flex className="justify-end mt-3">
        <Button type="primary" onClick={pdfForm.submit}>
          Save
        </Button>
      </Flex>
    </Form>
  );
};

export default PdfForm;
