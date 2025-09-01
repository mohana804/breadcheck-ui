import React, { useEffect } from 'react';

import { Form } from 'antd';

import { getAgentPropertiesMetadata } from '@/components/common/metadata/setup/agentProperties';
import ModalForm from '@/components/common/modal/ModalForm';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetSelectOptionsQuery, usePostSetupObjectMutation } from '@/redux/actions';
import { IPriceListItem } from '@/types/setup';
import { IAgentProperties } from '@/types/setup/agentProperties';

type Props = {
  priceListItem: IPriceListItem;
  editedData?: IAgentProperties;
  onCancel: () => void;
  onRefetch?: () => void;
};

const AgentPropertiesModal: React.FC<Props> = ({ onCancel, editedData, priceListItem, onRefetch }) => {
  const [form] = Form.useForm<IAgentProperties>();

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [postSetupObject, { isLoading }] = usePostSetupObjectMutation();

  useEffect(() => {
    if (editedData) {
      form.setFieldsValue(editedData);
    }
  }, [editedData, form]);

  const handleSubmit = async (values: any) => {
    const response = await postSetupObject({
      pathName: ApiPathNames.Setup.agentProperties,
      payload: { ...editedData, ...values, pliId: priceListItem.id }
    });

    dispatchResponseMessage({ response, entity: 'Agent Properties', type: 'save' });
    onRefetch?.();
    onCancel();
  };

  return (
    <ModalForm
      title={editedData ? 'Edit Agent Properties' : 'Add Agent Properties'}
      open
      width={600}
      form={form}
      fields={getAgentPropertiesMetadata({ selectionMap: selectOptionsQuery.data })}
      onCancel={onCancel}
      onSubmit={handleSubmit}
      submitting={isLoading}
    />
  );
};

export default AgentPropertiesModal;
