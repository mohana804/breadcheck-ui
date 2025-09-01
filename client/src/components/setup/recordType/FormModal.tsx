import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { each, filter } from 'lodash';

import { getRecordTypeMetadata } from '@/components/common/metadata/setup/recordType';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetMetabenchObjByNameQuery, useUpsertSetupObjectMutation } from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

type Props = {
  editedData?: any;
  isUpserting?: boolean;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onSubmitSuccess?: () => any; // eslint-disable-line
};

const RecordTypeFormModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onSubmitSuccess } = props;

  const [form] = AntForm.useForm<any>();
  const currentKVTags = AntForm.useWatch('kvTags', form);

  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.recordType, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: mode === undefined }
  );
  const allKvTagsQuery = useGetAllKvTagsQuery({});

  const [upsert, { isLoading: upserting }] = useUpsertSetupObjectMutation();

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      let editFields = [];
      const kvKeyOptions = allKvTagsQuery.data?.content;
      const kvValuesOptions: any = {};
      each(kvKeyOptions, (option) => {
        kvValuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
      });

      // if (currentKVTags?.customValues !== undefined) {
      //   const filteredCustomValues = currentKVTags?.customValues?.filter((value: any) =>
      //     kvValuesOptions?.some((option) => option.id === value)
      //   );
      //   form.setFieldValue('kvTags', { ...currentKVTags, customValues: filteredCustomValues });
      // }

      const metadata = getRecordTypeMetadata();
      editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityDefQuery, allKvTagsQuery, currentKVTags]);

  const handleSubmit = async (values: any) => {
    const response = await upsert({
      payload: values,
      pathName: ApiPathNames.Setup.recordType
    });
    dispatchResponseMessage({
      response,
      entity: EntityNames.Setup.recordType,
      name: values?.name
    });
    onSubmitSuccess?.();
    handleClose();
  };

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  return (
    <ModalForm
      title={generateModalTitle(['Record Type', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
      form={form}
      open={open}
      mode={mode}
      fields={formItems}
      formTitle="Details"
      onCancel={handleClose}
      onSubmit={handleSubmit}
      submitting={upserting}
    />
  );
};

export default RecordTypeFormModal;
