import { PercentageOutlined } from '@ant-design/icons';
import { Flex } from 'antd';

import NumbericEdit from '@/components/clm/contract/NumbericEdit';
import Button from '@/components/custom/Button';
import { FieldDataTypes } from '@/constants/app';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { convertDateToRender } from '@/utils/dateUtils';

export const getContractLinesMetadata = ({ changeQuantity, entityDef, onClickAdjustment, productOptions }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'product',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('product'),
      options: productOptions,
      optionsKeyField: 'id',
      optionsNameField: 'title',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quantity',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'quantity',
      span: 12,
      cellRenderer: (params: any) => {
        return (
          params.data && (
            <Flex className="h-full items-center">
              <NumbericEdit data={params.data} changeQuantity={changeQuantity}></NumbericEdit>
            </Flex>
          )
        );
      }
    },
    {
      cellClass: 'cell',
      name: 'adjustments',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Adjustments',
      span: 12,
      cellRenderer: (param: any) => {
        return (
          param.data && (
            <Flex className="h-full items-center">
              <Button
                shape="circle"
                type="text"
                icon={<PercentageOutlined />}
                style={{ background: 'rgba(255, 202, 0, 0.88)' }}
                className="size-[32px] text-white shadow-lg"
                onClick={() => onClickAdjustment(param.data)}
              />
            </Flex>
          )
        );
      }
    },
    {
      name: 'subscriptionPeriod',
      type: FieldDataTypes.input,
      label: 'Subscription Period',
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      name: 'netPrice',
      type: FieldDataTypes.inputNumber,
      label: 'Net Price',
      isEditable: false,
      isViewable: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.datetime,
      hide: true,
      // icon: <FaIndustry />,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Start Date',
      span: 12,
      cellRenderer: (params: any) => {
        return convertDateToRender(params?.data?.startDate);
      },
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'End Date',
      span: 12,
      tagColor: 'red'
    }
  ];
  return [...cols];
};
