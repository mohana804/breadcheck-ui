import { FieldDataTypes } from '@/constants/app';

export const getUserHistoryMetadata = () => {
  return [
    {
      cellClass: 'cell',
      name: 'ipaddress',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'IP Address',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'logintime',
      type: FieldDataTypes.time,
      hide: false,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Login Time',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'logouttime',
      type: FieldDataTypes.time,
      hide: false,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Logout Time',
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'useragent',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: 'User Agent',
      minWidth: 210,
      span: 12
    }
  ];
};
