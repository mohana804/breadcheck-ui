import React, { useEffect } from 'react';

import { DeleteOutlined } from '@ant-design/icons';
import { Button, Checkbox, Form, Popconfirm, Table } from 'antd';
import { filter, forEach, isString } from 'lodash';

import DatePicker from '@/components/custom/DatePicker';
import { InputNumber } from '@/components/custom/Input';
import Select from '@/components/custom/Select';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { useGetPricingEngineApiQuery, useGetSelectOptionsQuery } from '@/redux/actions';

type EditableTableProps = Parameters<typeof Table>[0];

type ColumnTypes = Exclude<EditableTableProps['columns'], undefined>;

interface DataType {
  key: React.Key;
  active: boolean;
  quantityRamp: string;
  priceRamp: string;
  adjustmentType: string;
  startDate: string;
  endDate: string;
}

type Props = {
  rampLineForm: any;
  rampLineData: any;
  dataSource: any;
  setDataSource: (data: any) => any; // eslint-disable-line
};

const RampLineTable: React.FC<Props> = ({ ...props }) => {
  const { rampLineForm, rampLineData, dataSource, setDataSource } = props;

  const {
    data: allRampLines,
    isLoading: rampLineLoading,
    isSuccess: rampLinesSuccess
  } = useGetPricingEngineApiQuery(
    {
      pathName: `${ApiPathNames.Pricing.ramp_lines}?priceListItemId=${rampLineData?.priceListItemId}&productConfigId=${rampLineData?.productConfigId}&rampType=${rampLineData?.rampType}`
    },
    { skip: !rampLineData?.priceListItemId || !rampLineData?.productConfigId || !rampLineData?.rampType }
  );

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  useEffect(() => {
    if (!isString(allRampLines) && rampLinesSuccess) {
      const response = allRampLines?.map((item: any, index: any) => {
        rampLineForm.setFieldsValue({
          ['RAMP_ROW_' + index]: {
            active: item?.isActive,
            adjustmentType: item?.adjustmentType || '',
            //adjustmentValue: item?.adjustmentValue || 0,
            endDate: item?.endDate,
            lineItemId: item?.id,
            priceListItemId: item?.priceListItemId,
            priceRamp: item?.priceRamp || 0,
            productConfigurationId: item?.id,
            quantityRamp: item?.quantityRamp || 0,
            sellingFrequency: item?.sellingFrequency,
            startDate: item?.startDate
          }
        });

        return {
          active: item?.isActive,
          adjustmentType: item?.adjustmentType || '',
          //adjustmentValue: item?.adjustmentValue || "",
          endDate: item?.endDate,
          lineItemId: item?.id,
          priceListItemId: item?.priceListItemId,
          priceRamp: item?.priceRamp || 0,
          productConfigurationId: item?.id,
          quantityRamp: item?.quantityRamp || 0,
          sellingFrequency: item?.sellingFrequency,
          startDate: item?.startDate
        };
      });
      setDataSource(response);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allRampLines, rampLinesSuccess, rampLineLoading]);

  const handleDelete = (key: React.Key) => {
    const newData = dataSource.filter((item: any) => item.key !== key);
    setDataSource(newData);
  };

  const defaultColumns: (ColumnTypes[number] & { dataIndex: string })[] = [
    {
      title: 'Active',
      dataIndex: 'active',
      render: (_, record: any) => (
        <Form.Item name={['rampLines', record?.key, 'active']} valuePropName="checked">
          <Checkbox />
        </Form.Item>
      )
    },
    {
      title: 'Quantity Ramp',
      dataIndex: 'quantityRamp',
      render: (_, record: any) => (
        <Form.Item name={['rampLines', record?.key, 'quantityRamp']}>
          <InputNumber />
        </Form.Item>
      )
    },
    {
      title: 'Price Ramp',
      dataIndex: 'priceRamp',
      render: (_, record: any) => (
        <Form.Item name={['rampLines', record?.key, 'priceRamp']}>
          <InputNumber />
        </Form.Item>
      )
    },
    {
      title: 'Adjustment Type',
      dataIndex: 'adjustmentType',
      render: (_, record: any) => (
        <Form.Item name={['rampLines', record?.key, 'adjustmentType']}>
          <Select
            allowClear
            style={{ width: '100%' }}
            options={getFilteredRampLineAdjValues()}
            placeholder={'Please Select'}
            showSearch
          />
        </Form.Item>
      )
    },
    {
      title: 'Start Date',
      dataIndex: 'startDate',
      render: (_, record: any) => (
        <Form.Item name={['rampLines', record?.key, 'startDate']}>
          <DatePicker style={{ width: '100%' }} placeholder={'Please Select'} />
        </Form.Item>
      )
    },
    {
      title: 'End Date',
      dataIndex: 'endDate',
      render: (_, record: any) => (
        <Form.Item name={['rampLines', record?.key, 'endDate']}>
          <DatePicker style={{ width: '100%' }} placeholder={'Please Select'} />
        </Form.Item>
      )
    },
    {
      title: 'Action',
      dataIndex: 'action',
      render: (_, record: any) =>
        dataSource.length >= 1 ? (
          <Popconfirm title="Sure to delete?" onConfirm={() => handleDelete(record?.key)}>
            <Button shape="circle" icon={<DeleteOutlined />} />
          </Popconfirm>
        ) : null
    }
  ];

  const handleAdd = () => {
    const newData: DataType = {
      key: 'RAMP_ROW_' + (dataSource.length + 1),
      active: false,
      quantityRamp: '',
      priceRamp: '',
      adjustmentType: '',
      startDate: '',
      endDate: ''
    };
    setDataSource([...dataSource, newData]);
  };

  const adjustmentType = SelectionNames.Setup.Pli.Subs.adjustment_type;

  const getFilteredRampLineAdjValues = () => {
    const allOptions: any = [];
    const adjustmentsListData = filter(selectOptionsQuery?.data?.[adjustmentType], (adjustment: any) =>
      adjustment.selectValue?.includes('basePrice_', 0)
    );
    forEach(adjustmentsListData, (item) => {
      allOptions.push({ key: item['selectValue'], value: item['displayName'] });
    });
    return allOptions;
  };

  return (
    <div>
      {rampLineData?.rampType !== 'auto' && (
        <Button onClick={handleAdd} type="primary" style={{ marginBottom: 16 }}>
          Add a row
        </Button>
      )}
      <Table
        rowClassName={() => 'editable-row'}
        bordered
        pagination={{ defaultPageSize: 5 }}
        dataSource={dataSource}
        columns={defaultColumns as ColumnTypes}
      />
    </div>
  );
};

export default RampLineTable;
