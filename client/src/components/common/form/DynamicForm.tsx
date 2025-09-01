'use client';
import React from 'react';

import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Flex, Form, FormListFieldData, FormProps, theme } from 'antd';
import { isEmpty, startCase } from 'lodash';

import Button from '@/components/custom/Button';
import Empty from '@/components/custom/Empty';
import { Title } from '@/components/custom/Typography';
import { IMetadata } from '@/types/common';

import GenericFormItem from './GenericFormItem';

type Props = {
  gap?: number;
  title: string;
  fields: IMetadata[];
  listName: string;
  disableAdd?: boolean;
  hideHeaderNames?: boolean;
  fieldsRender?: (fields: FormListFieldData[], remove: (name: number) => any) => React.ReactNode; // eslint-disable-line
} & FormProps;

const DynamicForm: React.FC<Props> = ({
  gap = 16,
  title,
  fields: fieldsProp,
  disableAdd,
  listName,
  hideHeaderNames = false,
  fieldsRender,
  ...props
}) => {
  const { token: themeToken } = theme.useToken();
  const { form } = props;

  const getHeaderNames = () =>
    fieldsProp.filter((f) => f?.isEditable).map((f) => startCase(f.label || f.name.toString()));

  // eslint-disable-next-line no-unused-vars
  const handleAdd = (add: (props: any) => void) => {
    const ranges = form?.getFieldValue('ranges');
    if (!isEmpty(ranges) && ranges[ranges.length - 1] !== undefined) {
      const { applicationValue, endTier } = ranges[ranges.length - 1];
      form?.setFieldValue('ranges', [
        ...ranges,
        {
          startTier: endTier + 1 || undefined,
          endTier: undefined,
          applicationValue
        }
      ]);
    } else {
      add({ isNew: true });
    }
  };

  return (
    <Form {...props}>
      <Form.List name={listName}>
        {(fields, { add, remove }) => (
          <>
            <Flex align="center" justify="space-between" className="mb-2">
              <Title>{title}</Title>
              {!disableAdd && (
                <Button type="text" icon={<PlusCircleOutlined />} onClick={() => handleAdd(add)}>
                  Add
                </Button>
              )}
            </Flex>
            {fields.length > 0 ? (
              <div className="w-full min-h-[100px] overflow-x-auto">
                {!hideHeaderNames && (
                  <Flex gap={gap} className={`px-1 py-1 font-bold`} style={{ background: themeToken.colorPrimaryBg }}>
                    {getHeaderNames().map((h) => (
                      <div key={h} className={`flex-1 ${h !== '' ? 'basis-[200px] ' : 'basis-[100px]'}`}>
                        {h}
                      </div>
                    ))}
                    {!disableAdd && <div className="w-[32px]"></div>}
                  </Flex>
                )}
                {fieldsRender
                  ? fieldsRender(fields, remove)
                  : fields.map(({ key, name }, index) => {
                      const pricingStrategy = props.form?.getFieldValue(['ranges', name, 'applicationType']);
                      const fieldItem = form?.getFieldValue([listName, name]) || {};
                      const isNewField = fieldItem?.isNew === true;

                      return (
                        <Flex
                          gap={gap}
                          key={key}
                          className="relative py-3"
                          style={{ borderBottom: `1px solid ${themeToken.colorBorder}}` }}
                        >
                          {fieldsProp
                            .filter((f) => f?.isEditable)
                            .map((f) => {
                              const fieldDisabled = isNewField ? false : f.isDisabled;

                              return (
                                <div
                                  className={`flex-1 ${f.name !== '' ? 'basis-[200px]' : 'basis-[100px]'}`}
                                  key={f.placeholder}
                                >
                                  <GenericFormItem
                                    hideLabel
                                    field={{
                                      ...f,
                                      name: [name, f.name as string],
                                      isDisabled:
                                        fieldDisabled ??
                                        ((f.name === 'pricingStrategy' && pricingStrategy === 'targetPrice') ||
                                          f.isDisabled)
                                    }}
                                    index={index}
                                  />
                                </div>
                              );
                            })}
                          {!disableAdd && (
                            <Button className="w-[32px]" icon={<DeleteOutlined />} onClick={() => remove(name)} />
                          )}
                        </Flex>
                      );
                    })}
              </div>
            ) : (
              <Empty type="colorful" />
            )}
          </>
        )}
      </Form.List>
    </Form>
  );
};

export default DynamicForm;
