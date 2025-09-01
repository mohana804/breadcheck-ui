import React, { useEffect, useState } from 'react';

import { Form } from 'antd';
import { isEmpty, startCase } from 'lodash';

import { getUomMetadata } from '@/components/common/metadata/setup/uom';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery, useUpsertSetupObjectMutation } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IUnitOfMeasure } from '@/types/setup/uom';

type Props = {
  mode?: Mode;
  open: boolean;
  editedData: IUnitOfMeasure;
  onClose: () => void;
  onSubmitSucess?: (values: IUnitOfMeasure) => void; // eslint-disable-line
};

const UoMModal: React.FC<Props> = (props) => {
  const { editedData, mode, open, onClose, onSubmitSucess } = props;

  const [form] = Form.useForm<any>();
  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: mode === undefined });
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.unitOfMeasure,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const [upsert] = useUpsertSetupObjectMutation();

  useEffect(() => {
    if (editedData) {
      form.setFieldsValue({ ...editedData });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData, mode]);

  useEffect(() => {
    const metadata: IMetadata[] = getUomMetadata({ entityDef: entityDefQuery.data });
    setFormItems(metadata.filter((e: IMetadata) => e?.isEditable));
  }, [editedData, selectOptionsQuery, entityDefQuery]);

  const handleSubmit = async (values: IUnitOfMeasure) => {
    const payload = { ...editedData, ...values, isActive: true };
    const response: any = await upsert({
      getAllPathName: ApiPathNames.Setup.unitOfMeasure,
      pathName: ApiPathNames.Setup.unitOfMeasure,
      payload
    });
    const success = dispatchResponseMessage({ response, entity: 'Unit of Measure', name: editedData?.name });
    if (success) {
      handleClose();
      onSubmitSucess?.(isEmpty(response?.data?.data) ? null : response?.data?.data);
    }
  };

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  return (
    <ModalForm
      width={500}
      title={generateModalTitle([
        startCase(EntityNames.Setup.unitOfMeasure),
        mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`
      ])}
      form={form}
      open={open}
      mode={mode}
      fields={formItems}
      onCancel={handleClose}
      onSubmit={handleSubmit}
    />
  );
};

export default UoMModal;
