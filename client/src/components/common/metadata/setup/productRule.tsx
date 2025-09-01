import Tag from '@/components/workflow/custom/Tag';

export const getProductRuleMetadata = () => {
  return [
    {
      name: 'name',
      label: 'Name',
      isEditable: false,
      isViewable: true
    },
    {
      name: 'ruleType',
      label: 'Type',
      cellRenderer: (params: any) => <Tag color="blue">{params.value}</Tag>,
      isEditable: false,
      isViewable: true
    },
    {
      name: 'sequence',
      label: 'Sequence',
      width: 100,
      isEditable: false,
      isViewable: false
    },
    {
      name: 'ruleOn',
      isEditable: false,
      isViewable: true
    },
    {
      name: 'conditions',
      label: 'Conditions',
      cellRenderer: (params: any) =>
        params.data.conditions?.length ? <Tag color="orange">{params.data.conditions.length} condition(s)</Tag> : '--',
      isEditable: false,
      isViewable: true
    },
    {
      name: 'actions',
      label: 'Actions',
      cellRenderer: (params: any) => <Tag color="green">{params.data.actions?.length} action(s)</Tag>,
      isEditable: false,
      isViewable: true
    }
  ];
};
