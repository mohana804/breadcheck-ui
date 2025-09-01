import React, { useEffect, useState } from 'react';

import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Form, FormInstance, Tooltip } from 'antd';
import { DefaultOptionType } from 'antd/es/select';

import Select from '@/components/custom/Select';
import { Text } from '@/components/custom/Typography';
import { IMetadata } from '@/types/common';

type SelectOption = { value: string; label: string };
type Props = {
  field: IMetadata;
  selectOptions: any;
  keySelectOptions: SelectOption[];
  form?: FormInstance;
  multiple?: boolean;
};
const KvTagField: React.FC<Props> = ({ field, form, selectOptions, keySelectOptions, multiple }) => {
  const [keys, setKeys] = useState<DefaultOptionType[]>([]);
  const [values, setValues] = useState<DefaultOptionType[]>([]);
  // const [name, setValue] = useState('');
  // const [currentKey, setCurrentKey] = useState('');
  // const [newValues, setNewValues] = useState<DefaultOptionType[]>([]);
  const kvTags = Form.useWatch(field.name as string, form);

  useEffect(() => {
    setKeys(keySelectOptions.map((key) => ({ value: key.label })));
  }, [keySelectOptions]);

  useEffect(() => {
    if (!kvTags) {
      form?.setFieldValue(field.name as string, [{ customKey: [], customValues: [] }]);
    }
  }, [kvTags]); //eslint-disable-line

  const onKeyChange = (value: string[]) => {
    const existingKeys = keySelectOptions.map((item) => item.label);
    const newKeys = value.filter(
      (item) => !keys.some((key) => key.value === item) && !keySelectOptions.some((key) => key.value === item)
    );
    setKeys((prev) =>
      [...newKeys.map((key) => ({ value: key })), ...prev].filter((item) =>
        [...existingKeys, ...value].includes(item.value as string)
      )
    );
  };

  // const onValueChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   setValue(event.target.value);
  // };

  // const addItem = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
  //   e.preventDefault();
  //   const addedOption = `${currentKey} - ${name || `new_value`}`;
  //   setNewValues((prev) => [...prev, { value: addedOption }]);
  //   setValues([...values, { value: addedOption }]);
  //   setValue('');
  // };

  const onDropdownValuesOpened = (open: boolean, index: number) => {
    if (open) {
      // console.log(field.name, { kvTags, index });
      // console.log(form?.getFieldsValue());
      const valuesByseltedKey = (selectOptions[kvTags[index]?.customKey[0]] || []).map((item: any) => ({
        value: item.id,
        label: item.name
      }));
      setValues(valuesByseltedKey);
    }
  };

  return (
    <Form.List name={field.name as string} initialValue={[{ customKey: [], customValues: [] }]}>
      {(fields, { add, remove }) => (
        <>
          <Flex justify="space-between" align="baseline">
            <Text level={1}>{field.label}</Text>
            {multiple && (
              <Tooltip title="Add">
                <Button type="text" icon={<PlusCircleOutlined />} onClick={() => add()} />
              </Tooltip>
            )}
          </Flex>
          {fields.map((f, index) => {
            return (
              <Flex className="w-full items-center gap-2" key={f.name}>
                <div className="flex-1">
                  <Form.Item
                    name={[f.name, 'customKey']}
                    rules={
                      field.rules?.some((r: any) => !!r?.required)
                        ? [{ required: true, message: 'Key is required' }]
                        : []
                    }
                  >
                    <Select
                      allowClear
                      disabled={field.isDisabled}
                      mode="tags"
                      maxCount={1}
                      maxTagCount={field.maxTagCount}
                      maxTagTextLength={field.maxTagTextLength}
                      options={keySelectOptions}
                      placeholder={'Please Select Values'}
                      size={field.size || 'large'}
                      showSearch
                      onChange={onKeyChange}
                      virtual={false}
                      getPopupContainer={() => document.getElementById('area')! || undefined}
                      filterOption={(input, option) =>
                        (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
                      }
                    />
                  </Form.Item>
                </div>
                <div className="flex-1">
                  <Form.Item
                    name={[f.name, 'customValues']}
                    rules={
                      field.rules?.some((r: any) => !!r?.required)
                        ? [{ required: true, message: 'Please Select Values' }]
                        : []
                    }
                  >
                    <Select
                      allowClear
                      disabled={field.isDisabled}
                      mode="tags"
                      maxCount={field.maxOptionCount}
                      maxTagCount={field.maxTagCount}
                      maxTagTextLength={field.maxTagTextLength}
                      options={values}
                      placeholder={'Please Select Values'}
                      size={field.size || 'large'}
                      showSearch
                      virtual={false}
                      onDropdownVisibleChange={(open: boolean) => onDropdownValuesOpened(open, index)}
                      getPopupContainer={() => document.getElementById('area')! || undefined}
                      filterOption={(input, option) =>
                        (option?.label as string)?.toLowerCase().includes(input.toLowerCase())
                      }
                      // dropdownRender={(menu) => (
                      //   <>
                      //     {menu}
                      //     <Divider style={{ margin: '8px 0' }} />
                      //     <Flex className="gap-2 items-center" style={{ padding: '0 8px 4px' }}>
                      //       <Select
                      //         options={keys}
                      //         placeholder="Select key"
                      //         size={field.size || 'large'}
                      //         onChange={setCurrentKey}
                      //         onClick={(e) => e.stopPropagation()}
                      //         onMouseDown={(e) => e.stopPropagation()}
                      //       />
                      //       <Input
                      //         size={field.size || 'large'}
                      //         value={name}
                      //         onKeyDown={(e) => e.stopPropagation()}
                      //         placeholder="Enter value"
                      //         onChange={onValueChange}
                      //       />
                      //       <Button type="text" icon={<PlusOutlined />} onClick={addItem} />
                      //     </Flex>
                      //   </>
                      // )}
                    />
                  </Form.Item>
                </div>
                {multiple && (
                  <Button shape="circle" type="text" icon={<DeleteOutlined />} onClick={() => remove(f.name)} />
                )}
              </Flex>
            );
          })}
        </>
      )}
    </Form.List>
  );
};

export default KvTagField;
