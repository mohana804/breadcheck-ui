import React, { useEffect } from 'react';

import Modal from '@/components/custom/Modal';
import Select from '@/components/custom/Select';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useUpsertUserPreferenceMutation } from '@/redux/actions';
import { IPreferences } from '@/types/settings';
import { getLocalStorage } from '@/utils/localStorage';

export type UserTypeModalProps = { preferences: IPreferences; onCancel: () => void; onRefetch: () => void };
export const UserTypeModal: React.FC<UserTypeModalProps> = ({ preferences, onCancel, onRefetch }) => {
  // STATES
  const [userType, setUserType] = React.useState('CPQ User');

  // QUERIES
  const [updateUserPreference, { isLoading: upsertingPref }] = useUpsertUserPreferenceMutation();
  // EFFECTS
  useEffect(() => {
    if (preferences) {
      setUserType(preferences?.customFields?.userType);
    }
  }, [preferences]);

  // METHODS
  const onSave = async () => {
    const response: any = await updateUserPreference({
      ...preferences,
      customFields: { ...preferences?.customFields, userType },
      userId: preferences?.userId ?? getLocalStorage('email')
    });
    const success = dispatchResponseMessage({ response, entity: 'User Type' });
    if (success) {
      onCancel();
      onRefetch();
    }
  };

  return (
    <Modal
      open
      width={300}
      title="User Type"
      onCancel={onCancel}
      okButtonProps={{ children: 'Save', onClick: onSave, loading: upsertingPref }}
    >
      <Select
        size="large"
        value={userType}
        options={[{ value: 'Procurement User' }, { value: 'CPQ User' }]}
        onChange={(val) => setUserType(val)}
        className="w-full"
      />
    </Modal>
  );
};
