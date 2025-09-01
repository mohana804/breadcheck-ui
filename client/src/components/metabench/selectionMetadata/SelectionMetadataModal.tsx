import React, { useEffect } from 'react';

import { Form } from 'antd';
import { map } from 'lodash';

import { getSelectionMetadata } from '@/components/common/metadata/metabench/selectionMetadata';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetAllTagsQuery, useGetSelectOptionsQuery, useUpsertSelectOptionsMutation } from '@/redux/actions';
import { ISelectionMetadata } from '@/types/metabench/metabench';
import { Mode } from '@/types/modal';
import { mapFormTags } from '@/utils/tag';

type Props = {
  open: boolean;
  mode?: Mode;
  editedData?: ISelectionMetadata;
  onClose: () => any;
};
const SelectionMetadataModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose } = props;
  const [form] = Form.useForm<any>();

  const allTagsQuery = useGetAllTagsQuery({});
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: !mode });
  const [upsertSelection, { isLoading }] = useUpsertSelectOptionsMutation();

  useEffect(() => {
    if (editedData) form.setFieldsValue(editedData);
  }, [editedData, form]);

  const handleCancel = () => {
    onClose();
    form.resetFields();
  };

  const handleSubmit = async (values: any) => {
    const response: any = await upsertSelection({
      ...editedData,
      ...values,
      tags: mapFormTags(allTagsQuery.data, values?.tags)
    });
    dispatchResponseMessage({ response, entity: 'Currency Exchange Rate', type: 'save', name: values.displayName });
    handleCancel();
  };

  return (
    <ModalForm
      open={open}
      width={700}
      title={generateModalTitle([
        'Selection Metadata',
        mode === Mode.Create ? 'Create' : `Edit ${editedData?.displayName}`
      ])}
      fields={getSelectionMetadata({
        tagOptions: allTagsQuery.data,
        objectNameOptions: map(selectOptionsQuery.data, (i, objectName) => ({ name: objectName }))
      }).filter((i) => i.isEditable)}
      form={form}
      onCancel={handleCancel}
      onSubmit={handleSubmit}
      submitting={isLoading}
    />
  );
};

export default SelectionMetadataModal;
