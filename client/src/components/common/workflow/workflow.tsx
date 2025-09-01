import Tag from '@/components/workflow/custom/Tag';
import { FieldDataTypes, LabelNames } from '@/constants/app';
import { calculateDifferenceTime, formatDateAndTime } from '@/utils/commonUtils';

export const getWorkflowMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      rules: [{ required: true }],
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Name',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'folder',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: false,
      label: 'Folder',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'triggerType',
      type: FieldDataTypes.radio,
      options: [
        { value: 'byEvent', label: 'Event' },
        { value: 'byScheduler', label: 'Scheduler', disabled: true },
        { value: 'byManual', label: 'Manual' }
      ],
      rules: [{ required: true }],
      hide: false,
      isEditable: true,
      isViewable: false,
      label: 'Trigger Type',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'type',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Type',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'status',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Status',
      sortable: false,
      span: 12,
      cellRenderer: (params: any) => {
        const getStatusWorkflow = () => {
          if (params) {
            switch (params?.value) {
              case 'PUBLISHED':
                return (
                  <Tag color="green" className="trigger-title">
                    {params?.value}
                  </Tag>
                );
              default:
                return (
                  <Tag color="geekblue" className="trigger-title">
                    DRAFT
                  </Tag>
                );
            }
          } else {
            return <></>;
          }
        };
        return <>{getStatusWorkflow()}</>;
      }
    },
    {
      cellClass: 'name-cell',
      name: 'createdDate',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Created Date',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'lastModifiedDate',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Last Modified Date',
      sortable: false,
      span: 12
    }
  ];
  return [...cols];
};

export const getProcessMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'processInstanceId',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Process ID',
      sortable: false,
      span: 24,
      minWidth: 340,
      isMasterDetail: true
      // cellRenderer: (params: any) => {
      //   console.log(params);
      //   const getStatusIcons = () => {
      //     switch (params.data.status.toLowerCase()) {
      //       case 'success':
      //         return <CheckCircleTwoTone twoToneColor={'#52c41a'} />;
      //       case 'fail':
      //         return <CloseCircleTwoTone twoToneColor={'#ff3d57'} />;
      //       case 'aborted':
      //       case 'canceled':
      //         return <WarningTwoTone twoToneColor={'#ffca00'} />;
      //     }
      //   };
      //   return (
      //     <>
      //       {getStatusIcons()} {params.value}
      //     </>
      //   );
      // }
    },
    {
      cellClass: 'name-cell',
      name: 'workflowName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Workflow Name',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'startTime',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Triggered Time',
      sortable: false,
      span: 12,
      cellRenderer: (params: any) => {
        return formatDateAndTime(new Date(params.value), true);
      }
    },
    {
      cellClass: 'name-cell',
      name: 'timeSince',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Time Since',
      sortable: false,
      span: 12,
      cellRenderer: (params: any) => {
        return calculateDifferenceTime(new Date(params.data.startTime), new Date(params.data.endTime));
      }
    },
    {
      cellClass: 'name-cell',
      name: 'status',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Status',
      sortable: false,
      span: 12,
      cellRenderer: (params: any) => {
        return <Tag className={`'status ' ${params.value.toLowerCase()}`}>{params.value}</Tag>;
      }
    },
    {
      cellClass: 'name-cell',
      name: 'triggerBy',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Triggered By',
      sortable: false,
      span: 12
    }
  ];
  return [...cols];
};

export const getTriggerConfigMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'category',
      type: FieldDataTypes.picklist,
      options: [{ value: 'QWORKS', label: 'QWORKS' }],
      hide: false,
      isEditable: true,
      isViewable: false,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      label: 'Category',
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'eventTopic',
      type: FieldDataTypes.picklist,
      options: [
        { value: 'ACCOUNT', label: 'ACCOUNT' },
        { value: 'CONTRACT', label: 'CONTRACT' },
        { value: 'QUOTE', label: 'QUOTE' }
      ],
      hide: false,
      isEditable: true,
      isViewable: false,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      label: 'Event',
      span: 24
    }
  ];
  return [...cols];
};

export const getIfConfigMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'displayName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Display Name',
      sortable: false,
      span: 24
    }
  ];
  return [...cols];
};

export const getActionBaseMetadata = (objectOptions?: any) => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'displayName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Display Name',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'actionType',
      type: FieldDataTypes.picklist,
      options: [
        { value: 'Update', label: 'Update' },
        { value: 'Get', label: 'Get' }
      ],
      hide: false,
      isEditable: true,
      isViewable: false,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      label: 'Action',
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'object',
      type: FieldDataTypes.picklist,
      options: objectOptions ?? [
        { value: 'Account', label: 'Account' },
        { value: 'Contract', label: 'Contract' },
        { value: 'Quote', label: LabelNames.offer_quote }
      ],
      hide: false,
      isEditable: true,
      isViewable: false,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      label: 'Object',
      span: 24
    }
  ];
  return [...cols];
};

export const getActionFieldsMetadata = ({ metadataFields = [], metadataTriggerFields = [] }: any) => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'field',
      type: FieldDataTypes.picklist,
      options: metadataFields,
      hide: false,
      isEditable: true,
      isViewable: false,
      optionsKeyField: 'apiName',
      optionsNameField: 'displayName',
      label: 'Field',
      span: 24
    },
    metadataTriggerFields.length > 0
      ? {
          cellClass: 'name-cell',
          name: 'value',
          type: FieldDataTypes.autoComplete,
          options: metadataTriggerFields,
          hide: false,
          isEditable: true,
          isViewable: false,
          optionsKeyField: 'apiName',
          optionsNameField: 'displayName',
          label: 'Value',
          span: 24
        }
      : {
          cellClass: 'name-cell',
          name: 'value',
          type: FieldDataTypes.input,
          hide: false,
          isEditable: true,
          isViewable: false,
          isViewableOnModal: false,
          label: 'Value',
          sortable: false,
          span: 24
        }
  ];
  return [...cols];
};

export const getLoopConfigMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'displayName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Display Name',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'inputList',
      type: FieldDataTypes.picklist,
      options: [{ value: 'elements', label: 'Elements' }],
      hide: false,
      isEditable: true,
      isViewable: false,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      label: 'Input List',
      span: 24
    }
  ];
  return [...cols];
};
