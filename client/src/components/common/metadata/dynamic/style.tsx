import { AlignCenterOutlined, AlignLeftOutlined, AlignRightOutlined, MenuOutlined } from '@ant-design/icons';

import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getDynamicStyleMetadata = () => {
  const cols: IMetadata[] = [
    {
      layout: 'horizontal',
      cellClass: 'cell',
      name: 'fontSize',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      size: 'middle',
      label: 'Font size',
      span: 24
    },
    {
      layout: 'horizontal',
      cellClass: 'cell',
      name: 'alignment',
      type: FieldDataTypes.radio,
      hide: false,
      isEditable: true,
      isViewable: true,
      options: [
        {
          value: 'text-left',
          label: <AlignLeftOutlined />
        },
        {
          value: 'text-center',
          label: <AlignCenterOutlined />
        },
        {
          value: 'text-right',
          label: <AlignRightOutlined />
        },
        {
          value: 'text-justify',
          label: <MenuOutlined />
        }
      ],
      optionType: 'button',
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 24
    },
    {
      layout: 'horizontal',
      cellClass: 'cell',
      name: 'typography',
      type: FieldDataTypes.radio,
      hide: false,
      isEditable: true,
      isViewable: true,
      options: [
        {
          value: 'font-bold',
          label: (
            <Text level={2} className="font-bold">
              B
            </Text>
          )
        },
        {
          value: 'italic',
          label: (
            <Text level={2} className="italic">
              I
            </Text>
          )
        },
        {
          value: 'underline',
          label: (
            <Text level={2} className="underline">
              U
            </Text>
          )
        }
      ],
      optionType: 'button',
      optionsKeyField: 'value',
      optionsNameField: 'label',
      span: 24
    },
    {
      layout: 'horizontal',
      cellClass: 'cell',
      name: 'background',
      type: FieldDataTypes.color,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Background',
      span: 24
    },
    {
      layout: 'horizontal',
      cellClass: 'cell',
      name: 'color',
      type: FieldDataTypes.color,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Color',
      span: 24
    }
  ];
  return [...cols];
};
