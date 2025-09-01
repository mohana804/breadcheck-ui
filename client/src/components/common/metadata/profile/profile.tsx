import { FieldDataTypes } from '@/constants/app';
import { IMetadata } from '@/types/common';

export const getUserProfileMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'firstName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'First Name',
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'lastName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Last Name',
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'email',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      isDisabled: true,
      label: 'Email Address',
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'role',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      isDisabled: true,
      label: 'Role',
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'bio',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Bio',
      pinned: 'left',
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'country',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Country',
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'timezone',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Timezone',
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: ['settings', 'delegator'],
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'a',
      pinned: 'left',
      span: 12
    }
  ];
  return [...cols];
};

export const getChangePasswordMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'currentPassword',
      type: FieldDataTypes.password,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Current Password',
      pinned: 'left',
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'newPassword',
      type: FieldDataTypes.password,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'New Password',
      pinned: 'left',
      span: 24
    },
    {
      cellClass: 'name-cell',
      name: 'confirmPassword',
      type: FieldDataTypes.password,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Confirm New Password',
      pinned: 'left',
      span: 24
    }
  ];
  return [...cols];
};

export const getDelegatorMetadata = (users: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'delegatorEmail',
      type: FieldDataTypes.picklist,
      options: users,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Delegator',
      pinned: 'left',
      span: 12
    }
  ];
  return [...cols];
};
