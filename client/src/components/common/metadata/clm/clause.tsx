import { MouseEvent } from 'react';

import { RobotOutlined } from '@ant-design/icons';
import { Flex, Button, Tooltip, Tag } from 'antd';

import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

interface FontAndFieldsProps {
  fontPickerProps?: {
    value: string;
    onChange: (value: string) => void; // eslint-disable-line
  };
  showPanel?: boolean;
  onTogglePanel?: () => void;
}

export const getClauseMetadata = ({
  fromTemplate = false,
  entityDef,
  selectionMap,
  tagOptions,
  onAiButtonClick,
  fontAndFieldsProps,
  mode,
  onClauseNameClick
}: {
  fromTemplate?: boolean;
  entityDef: any;
  selectionMap?: any;
  tagOptions?: any;
  // eslint-disable-next-line no-unused-vars
  onAiButtonClick?: (e: MouseEvent) => void;
  // eslint-disable-next-line no-unused-vars
  fontAndFieldsProps?: FontAndFieldsProps;
  mode?: Mode;
  tab?: string;
  // eslint-disable-next-line no-unused-vars
  onClauseNameClick?: (clauseId: string) => void;
}) => {
  const categoryOptions = selectionMap?.[SelectionNames.Clm.Clause.category];
  const subCategoryOptions = selectionMap?.[SelectionNames.Clm.Clause.subCategory];
  const applied = selectionMap?.contract_type;
  const legalFactorOptions = selectionMap?.[SelectionNames.Clm.Clause.legalFactor];
  const statusOptions = selectionMap?.[SelectionNames.Clm.Clause.status];
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'clauseName',
      checkbox: true,
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('clauseName'),
      minWidth: 240,
      pinned: 'left',
      canFilter: true,
      span: 12,
      cellRenderer: (params: any) => {
        const clauseName = params?.data?.clauseName;

        const clauseId = params?.data?.clauseId || params?.data?.id;
        if (fromTemplate && clauseName && clauseId) {
          return (
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onClauseNameClick?.(clauseId);
              }}
              style={{ color: '#1890ff', textDecoration: 'none' }}
            >
              {clauseName}
            </a>
          );
        }
        return clauseName || '';
      }
    },
    {
      cellClass: 'cell',
      name: 'clauseAppliedTo',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      label: nameLabelMap?.get('clauseAppliedTo'),
      options: applied,
      tagColor: 'blue',
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'category',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('category'),
      options: categoryOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      relatedEntityType: 'clause',
      span: 12,
      tagColor: 'volcano'
    },
    {
      cellClass: 'cell',
      name: 'subCategory',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('subCategory'),
      options: subCategoryOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      relatedEntityType: 'clause',
      span: 12,
      tagColor: 'purple'
    },
    {
      cellClass: 'cell',
      name: 'legalFactor',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('legalFactor'),
      options: legalFactorOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'expirationDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('expirationDate'),
      span: 12
    },
    {
      cellRenderer: (params: any) => {
        if (params?.data?.status === 'Need Review') {
          return (
            <Tooltip color="black">
              <Tag color="error">{params?.data?.status}</Tag>
            </Tooltip>
          );
        } else {
          return (
            <Tooltip color="black">
              <Tag color="success">{params?.data?.status}</Tag>
            </Tooltip>
          );
        }
      },
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: !fromTemplate,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'name-cell',
      name: 'keywords',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('keywords'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      mode: 'tags',
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'comments',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('comments'),
      rows: 6,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'clauseText',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('clauseText') || 'Clause Text',
      labelRenderer: (
        <Flex align="center" justify="space-between" className="w-full">
          <Title> Clause Text</Title>
          <Flex align="center" gap={8}>
            <Button
              onClick={onAiButtonClick || (() => console.log('AI button clicked'))}
              type="default"
              icon={<RobotOutlined style={{ color: '#ff4d4f' }} />}
            >
              Write with AI
            </Button>
            {mode !== Mode.Create && (
              <Button
                className="font-insert-fields-btn"
                onClick={fontAndFieldsProps?.onTogglePanel || (() => {})}
                type={fontAndFieldsProps?.showPanel ? 'primary' : 'default'}
              >
                {fontAndFieldsProps?.showPanel ? 'Hide' : 'Select'} Font & Insert Fields
              </Button>
            )}
          </Flex>
        </Flex>
      ),
      rows: 12,
      // span: fontAndFieldsProps?.showPanel ? 12 : 24
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'preferredClause',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('preferredClause') || 'Preferred Clause',
      labelRenderer: (
        <Flex align="center" justify="space-between" className="w-full">
          <Title> Preferred Clause</Title>
          {mode !== Mode.Create && (
            <Button
              onClick={fontAndFieldsProps?.onTogglePanel || (() => {})}
              type={fontAndFieldsProps?.showPanel ? 'primary' : 'default'}
            >
              {fontAndFieldsProps?.showPanel ? 'Hide' : 'Select'} Font & Insert Fields
            </Button>
          )}
        </Flex>
      ),
      rows: 12,
      // span: fontAndFieldsProps?.showPanel ? 12 : 24
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'alternativeClause',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('alternativeClause') || 'Alternative Clause',
      labelRenderer: (
        <Flex align="center" justify="space-between" className="w-full">
          <Title> Alternative Clause</Title>
          {mode !== Mode.Create && (
            <Button
              onClick={fontAndFieldsProps?.onTogglePanel || (() => {})}
              type={fontAndFieldsProps?.showPanel ? 'primary' : 'default'}
            >
              {fontAndFieldsProps?.showPanel ? 'Hide' : 'Select'} Font & Insert Fields
            </Button>
          )}
        </Flex>
      ),
      rows: 12,
      // span: fontAndFieldsProps?.showPanel ? 12 : 24
      span: 24
    }
  ];
  return [...cols, ...commonColumns];
};
