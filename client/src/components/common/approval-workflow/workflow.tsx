import Tag from '@/components/workflow/custom/Tag';
import UserTaskRenderer from '@/components/workflow/modal/approvalModals/UserTaskRenderer';
import { FieldDataTypes } from '@/constants/app';
import { calculateDifferenceTime, formatDateAndTime } from '@/utils/commonUtils';

export const getParallelMetadata = (approvalCriteria: string) => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'label',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Label',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'approvalCriteria',
      type: FieldDataTypes.picklist,
      options: [
        { value: 'ALL_REQUIRED', label: 'All required' },
        { value: 'FIRST_RESPONDER', label: 'First responder' },
        { value: 'PERCENTAGE_BASED', label: 'Percentage based' },
        { value: 'MINIMUM_COUNT', label: 'Minimum count' }
      ],
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      rules: [{ required: true }],
      label: 'Approval Criteria',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'approvalPercentageRequired',
      type: FieldDataTypes.picklist,
      options: [
        { value: 0.5, label: '50%' },
        { value: 0.75, label: '75%' },
        { value: 0.1, label: '100%' }
      ],
      hide: approvalCriteria !== 'PERCENTAGE_BASED',
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Approval Percentage Required',
      sortable: false,
      span: 24
    }
  ];
  return [...cols];
};

export const getUserTaskMetadata = (
  infoForm: any,
  criteriaName: string,
  mode: any,
  name: any,
  userIds: any,
  isChooseFromMatrix: boolean = false
) => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: [name, 'assigneeType'],
      type: FieldDataTypes.picklist,
      options: [
        { value: 'invidualUser', label: 'Invidual User', default: true },
        { value: 'role', label: 'Group / Role' }
      ],
      hide: true,
      isEditable: false,
      isViewable: false,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      label: 'Assignee Type',
      span: 24
    },
    // {
    //   name: [name, 'switch'],
    //   hide: false,
    //   isEditable: true,
    //   isViewable: false,
    //   span: 24,
    //   type: FieldDataTypes.switch,
    //   label: 'Choose from matrix?'
    // },
    {
      cellClass: 'name-cell',
      name: [name, 'filterAssignee', 'department'],
      type: FieldDataTypes.picklist,
      options: [
        { value: 'Finance', label: 'Finance' },
        { value: 'Marketing', label: 'Marketing' }
      ],
      hide: false,
      isEditable: isChooseFromMatrix,
      isViewable: true,
      label: 'Department',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: [name, 'filterAssignee', 'role'],
      type: FieldDataTypes.picklist,
      options: [
        { value: 'Manager', label: 'Manager' },
        { value: 'Director', label: 'Director' },
        { value: 'VP', label: 'VP' }
      ],
      hide: false,
      isEditable: isChooseFromMatrix,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Role',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: [name, 'filterAssignee', 'region'],
      type: FieldDataTypes.picklist,
      options: [
        { value: 'US', label: 'US' },
        { value: 'EUR', label: 'EUR' }
      ],
      hide: false,
      isEditable: isChooseFromMatrix,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Region',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: [name, 'filterAssignee', 'limitOfApproval', 'value'],
      type: FieldDataTypes.input,
      hide: false,
      isEditable: isChooseFromMatrix,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Value',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: [name, 'filterAssignee', 'limitOfApproval', 'currencyIsoCode'],
      type: FieldDataTypes.picklist,
      options: [
        { value: 'USD', label: 'USD' },
        { value: 'EUR', label: 'EUR' }
      ],
      hide: false,
      isEditable: isChooseFromMatrix,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Currency',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: [name, 'assigneeId'],
      type: FieldDataTypes.picklist,
      options: userIds.concat([
        {
          value: 'tuu@qworks.ai',
          label: 'Tựu'
        },
        {
          value: 'dien@qworks.ai',
          label: 'Diền'
        }
      ]),
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Assignee',
      sortable: false,
      span: 24
    },
    {
      name: 'conditions',
      labelRenderer: (
        <UserTaskRenderer
          infoForm={infoForm}
          criteriaName={`${criteriaName}, ${name}, conditions`}
          mode={mode}
          isWorkflow={true}
        />
      ),
      hide: false,
      isEditable: true,
      isViewable: false,
      span: 24,
      type: 'render'
    }
  ];
  return [...cols];
};

export const getConditionTaskMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'label',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Label',
      sortable: false,
      span: 24
    }
  ];
  return [...cols];
};

export const getServiceTaskMetadata = (
  serviceType: string,
  objectApprover: boolean,
  userIds: any,
  templates: any,
  objectType: any
) => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'label',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Label',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'serviceType',
      type: FieldDataTypes.picklist,
      options: [
        { value: 'NOTIFICATION', label: 'Notification' },
        { value: 'MODIFY_DATA', label: 'Update data' }
      ],
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Service Type',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: ['notificationConfig', 'title'],
      type: FieldDataTypes.input,
      hide: serviceType !== 'NOTIFICATION',
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Title',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: ['notificationConfig', 'body'],
      type: FieldDataTypes.textArea,
      hide: serviceType !== 'NOTIFICATION',
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Body',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: ['notificationConfig', 'objectApprover'],
      type: FieldDataTypes.checkbox,
      hide: serviceType !== 'NOTIFICATION',
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Do you want to custom approver?',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: ['notificationConfig', 'receivers'],
      type: FieldDataTypes.picklist,
      mode: 'multiple',
      options: userIds.concat([
        { value: 'tuu@qworks.ai', label: 'Tựu' },
        { value: 'dien@qworks.ai', label: 'Điền' }
      ]),
      hide: serviceType !== 'NOTIFICATION',
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      isDisabled: !objectApprover,
      label: 'Receivers',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: ['notificationConfig', 'template'],
      type: FieldDataTypes.picklist,
      options: templates,
      hide: serviceType !== 'NOTIFICATION',
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Template',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: ['modificationConfig', 'object'],
      type: FieldDataTypes.picklist,
      options: [{ value: objectType.toLowerCase(), label: objectType }],
      hide: serviceType !== 'MODIFY_DATA',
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

export const getServiceTaskMetadataForEdit = (serviceType: string, name: any, fieldOptions: any) => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: [name, 'field'],
      type: FieldDataTypes.picklist,
      options: fieldOptions,
      hide: serviceType !== 'MODIFY_DATA',
      isEditable: true,
      isViewable: false,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      label: 'Field',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: [name, 'newValue'],
      type: FieldDataTypes.input,
      hide: serviceType !== 'MODIFY_DATA',
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'New Value',
      sortable: false,
      span: 12
    }
  ];
  return [...cols];
};

export const getStartEventMetadata = () => {
  const cols = [
    {
      cellClass: 'cell',
      name: 'consolidateApproval',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Consolidate Approval',
      sortable: false,
      span: 12
    }
  ];
  return [...cols];
};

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
      name: 'objectType',
      type: FieldDataTypes.picklist,
      options: [
        { value: 'CONTRACT', label: 'CONTRACT' },
        { value: 'QUOTE', label: 'QUOTE' },
        { value: 'CLAUSE', label: 'CLAUSE' },
        { value: 'USER', label: 'USER' },
        { value: 'PRODUCT', label: 'PRODUCT' }
      ],
      hide: false,
      isEditable: true,
      isViewable: true,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      label: 'Object Type',
      span: 24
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
      span: 12,
      cellRenderer: (params: any) => {
        return formatDateAndTime(new Date(params.value), true);
      }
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
      span: 12,
      cellRenderer: (params: any) => {
        return formatDateAndTime(new Date(params.value), true);
      }
    }
  ];
  return [...cols];
};

export const getProcessMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'id',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Pipeline ID',
      sortable: false,
      span: 24,
      minWidth: 340,
      isMasterDetail: true
    },
    {
      cellClass: 'name-cell',
      name: 'workflowId',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Workflow Id',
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
      name: 'endTime',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: false,
      label: 'End Time',
      sortable: false,
      span: 12,
      cellRenderer: (params: any) => {
        if (!params.data.endTime) return '';
        return calculateDifferenceTime(new Date(params.data.startTime), new Date(params.data.endTime));
      }
    },
    {
      cellClass: 'name-cell',
      name: 'startedBy',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Requested By',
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
      isViewableOnModal: false,
      label: 'Status',
      sortable: false,
      span: 12,
      cellRenderer: (params: any) => {
        switch (params.value) {
          case 'RUNNING':
            return <Tag color="purple">RUNNING</Tag>;
          case 'COMPLETED':
            return <Tag color="green">COMPLETED</Tag>;
          case 'FAILED':
            return <Tag color="red">FAILED</Tag>;
        }
      }
    }
  ];
  return [...cols];
};

export const getApprovalMetadata = (workflowMap: any, userMap: any) => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'metadata',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Object Type',
      sortable: false,
      span: 12,
      cellRenderer: (params: any) => {
        return <Tag color="gold">{params.data?.metadata?.dataPool?.objecttype}</Tag>;
      }
    },
    {
      cellClass: 'name-cell',
      name: 'id',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Pipeline ID',
      sortable: false,
      span: 24,
      minWidth: 340
    },
    {
      cellClass: 'name-cell',
      name: 'workflowId',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Workflow',
      sortable: false,
      span: 24,
      cellRenderer: (params: any) => {
        // Use your mapping here
        return workflowMap[params.value] || params.value;
      }
    },
    {
      cellClass: 'name-cell',
      name: 'startedBy',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Requested By',
      sortable: false,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'assigneeId',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Assignee',
      sortable: false,
      span: 24,
      cellRenderer: (params: any) => {
        // Use your mapping here
        return userMap[params.value] || params.value;
      }
    },
    {
      cellClass: 'name-cell',
      name: 'approvalStatus',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Status',
      sortable: false,
      span: 12,
      cellRenderer: (params: any) => {
        switch (params.value) {
          case 'APPROVED':
            return <Tag color="green">APPROVED</Tag>;
          case 'REJECTED':
            return <Tag color="red">REJECTED</Tag>;
          case 'PENDING':
            return <Tag color="gold">PENDING</Tag>;
        }
      }
    }
  ];
  return [...cols];
};

export const getExecuteWorkflowMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'type',
      type: FieldDataTypes.picklist,
      options: [
        { value: 'LISTENER', label: 'LISTENER' },
        { value: 'APPROVAL', label: 'APPROVAL' }
      ],
      defaultValue: 'APPROVAL',
      isDisabled: true,
      hide: false,
      isEditable: true,
      isViewable: true,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      label: 'Type',
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'objectType',
      type: FieldDataTypes.picklist,
      options: [
        { value: 'CONTRACT', label: 'CONTRACT' },
        { value: 'QUOTE', label: 'QUOTE' },
        { value: 'CLAUSE', label: 'CLAUSE' },
        { value: 'USER', label: 'USER' },
        { value: 'PRODUCT', label: 'PRODUCT' }
      ],
      hide: false,
      isEditable: true,
      isViewable: true,
      optionsKeyField: 'value',
      optionsNameField: 'label',
      label: 'Object Type',
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'objectId',
      type: FieldDataTypes.input,
      rules: [{ required: true }],
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Object ID',
      sortable: false,
      span: 24
    }
  ];
  return [...cols];
};

export const getApprovalMatricesMetadata = (userIds: any) => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'id',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'ID',
      sortable: false,
      span: 24,
      minWidth: 340,
      isMasterDetail: true
    },
    {
      cellClass: 'name-cell',
      name: 'assignTo',
      type: FieldDataTypes.picklist,
      options: userIds,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: false,
      rules: [{ required: true }],
      label: 'Assign To',
      sortable: false,
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'limit',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: false,
      rules: [{ required: true }],
      label: 'Limit of Approval',
      sortable: false,
      span: 24,
      cellRenderer: (params: any) => {
        const limit = params.data?.limitOfApproval;
        if (!limit) return '';
        // eslint-disable-next-line no-unused-vars
        const { operator, value, currencyIsoCode, annotation } = limit;
        let result = '';
        if (operator) result += operator + ' ';
        if (value) result += value + ' ';
        if (currencyIsoCode) result += currencyIsoCode;
        return result.trim();
      }
    }
  ];
  return [...cols];
};

export const getLimitOfApprovalMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: ['limitOfApproval', 'operator'],
      type: FieldDataTypes.picklist,
      options: [
        { value: '>', label: '>' },
        { value: '<', label: '<' },
        { value: '>=', label: '>=' },
        { value: '<=', label: '<=' },
        { value: '==', label: '==' },
        { value: '!=', label: '!=' }
      ],
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Operator',
      sortable: false,
      span: 6
    },
    {
      cellClass: 'name-cell',
      name: ['limitOfApproval', 'value'],
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Value',
      sortable: false,
      span: 6
    },
    {
      cellClass: 'name-cell',
      name: ['limitOfApproval', 'currencyIsoCode'],
      type: FieldDataTypes.picklist,
      options: [
        { value: 'USD', label: 'USD' },
        { value: 'EUR', label: 'EUR' }
      ],
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Currency',
      sortable: false,
      span: 6
    },
    {
      cellClass: 'name-cell',
      name: ['limitOfApproval', 'annotation'],
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: false,
      label: 'Annotation',
      sortable: false,
      span: 6
    }
  ];
  return [...cols];
};

export const getReassignMetadata = (userIds: any) => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'newAssigneeId',
      type: FieldDataTypes.picklist,
      options: userIds,
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'New assignee',
      sortable: false,
      span: 24
    }
  ];
  return [...cols];
};

export const getApproval2Metadata = (isApprove: boolean = false) => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'comment',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: false,
      label: 'Comments',
      sortable: false,
      rules: [{ required: !isApprove }],
      span: 24
    }
  ];
  return [...cols];
};

export const getMatrixMetadata = () => {
  const cols = [
    {
      cellClass: 'name-cell',
      name: 'type',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Type',
      sortable: false,
      span: 6,
      cellRenderer: (record: any) => {
        return <Tag color="default">{record.data?.type}</Tag>;
      }
    },
    {
      cellClass: 'name-cell',
      name: 'combination',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Combination',
      sortable: false,
      span: 6,
      cellRenderer: (record: any) => {
        return <Tag color="default">{record.data?.combination}</Tag>;
      }
    },
    {
      cellClass: 'name-cell',
      name: 'field',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Field',
      sortable: false,
      span: 6
    },
    {
      cellClass: 'name-cell',
      name: 'operator',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Operator',
      sortable: false,
      span: 6
    },
    {
      cellClass: 'name-cell',
      name: 'value',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Value',
      sortable: false,
      span: 6
    },
    {
      cellClass: 'name-cell',
      name: 'annotation',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'Annotation',
      sortable: false,
      span: 6
    }
  ];
  return [...cols];
};
