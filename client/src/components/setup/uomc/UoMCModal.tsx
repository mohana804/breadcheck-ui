import React, { useEffect, useState } from 'react';

import { Flex, Form, theme } from 'antd';
import { each, filter, find, has, isEmpty, startCase } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { getUomcListMetadata, getUomcMetadata } from '@/components/common/metadata/setup/uomc';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllSetupObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IUnitOfMeasure } from '@/types/setup/uom';
import { IUnitOfMeasureConversion } from '@/types/setup/uomc';

type Props = {
  mode?: Mode;
  open: boolean;
  editedData: IUnitOfMeasureConversion;
  onClose: () => void;
  onSubmitSucess?: (values: IUnitOfMeasureConversion) => void; // eslint-disable-line
};

const UoMCModal: React.FC<Props> = (props) => {
  const { editedData, mode, open, onClose, onSubmitSucess } = props;

  const { token } = theme.useToken();
  const [form] = Form.useForm<any>();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const sourceUomId = Form.useWatch('sourceUoM', form);

  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: mode === undefined });
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.unitOfMeasure,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const allUoMQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const allUoMCQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.unitOfMeasureConversion });
  const [upsert] = useUpsertSetupObjectMutation();

  const prefillConversions = () => {
    if (editedData && allUoMCQuery.data) {
      const conversions = filter(allUoMCQuery.data, (uomc) => uomc.usageType === editedData.usageType).map((uomc) => ({
        ...uomc,
        operator: uomc.expression?.match(/(\+|\\-|\*|\/)/)?.[0] || '+'
      }));
      form.setFieldsValue({ ...editedData, conversions });
    }
  };
  useEffect(() => {
    if (editedData && allUoMCQuery.data) {
      prefillConversions();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData, mode, allUoMCQuery]);

  useEffect(() => {
    const metadata: IMetadata[] = getUomcMetadata({
      entityDef: entityDefQuery.data,
      selectionMap: selectOptionsQuery.data,
      uomOptions: allUoMQuery.data,
      sourceUomId
    });
    setFormItems(metadata.filter((e: IMetadata) => e.isEditable));
  }, [editedData, selectOptionsQuery, entityDefQuery, allUoMQuery, sourceUomId]);

  const handleSubmit = async (values: any) => {
    // console.log('values for upsert:', values);
    const { conversions, name, usageType } = values;

    const allPayloads: any[] = [];
    each(conversions, (conversion: any) => {
      const { sourceUoM, targetUoM, value } = conversion;
      const exUoMC = find(allUoMCQuery.data, (uomc) => uomc.sourceUoM === sourceUoM && uomc.targetUoM === targetUoM);
      if (sourceUoM && targetUoM) {
        allPayloads.push({
          ...exUoMC,
          name: name,
          usageType: usageType,
          isActive: true,
          value,
          // expression: `${source?.name} ${values.operator} ${target?.name}`
          expression: `source${conversion.operator}target`,
          sourceUoM: conversion.sourceUoM,
          targetUoM: conversion.targetUoM
        });
      }
    });
    // console.log('Payload for upsert:', allPayloads);

    const response: any = await upsert({
      getAllPathName: ApiPathNames.Setup.unitOfMeasureConversion,
      pathName: ApiPathNames.Setup.unitOfMeasureConversion,
      payload: allPayloads
    });
    const success = dispatchResponseMessage({ response, entity: 'Unit of Measure-Conversion', name: editedData?.name });
    if (success) {
      handleClose();
      onSubmitSucess?.(isEmpty(response?.data?.data) ? null : response?.data?.data);
    }
  };

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  const onValueChanges = (chagnedValue: any) => {
    if (has(chagnedValue, 'usageType')) {
      const usageType = chagnedValue.usageType;
      if (usageType === editedData?.usageType) {
        prefillConversions();
      } else {
        const uoms = filter(allUoMQuery.data, (uom: IUnitOfMeasure) => uom.usageType === chagnedValue.usageType) || [];
        const conversions = [];
        for (let i = 0; i < uoms.length; i++) {
          for (let j = 0; j < uoms.length; j++) {
            if (i !== j) {
              conversions.push({
                sourceId: uoms[i]?.id,
                sourceUoM: uoms[i]?.name,
                targetId: uoms[j]?.id,
                targetUoM: uoms[j]?.name,
                operator: uoms[i].expression?.replace('source', '').replace('value', '')
              });
            }
          }
        }
        form.setFieldsValue({ conversions });
      }
    }
  };

  return (
    <ModalForm
      width={720}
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
      onValuesChange={onValueChanges}
    >
      <Form.List name="conversions">
        {(convFlds) => (
          <React.Fragment>
            <Text level={2} style={{ color: token.colorPrimary }} className="block mb-4">
              Conversions
            </Text>
            <Flex className="flex-col gap-3">
              {convFlds.map((conv, idx) => {
                return (
                  <FormItemsRenderer
                    key={idx}
                    fields={getUomcListMetadata({
                      idx: String(idx),
                      entityDef: entityDefQuery.data,
                      selectionMap: selectOptionsQuery.data
                    })}
                  />
                );
              })}
            </Flex>
          </React.Fragment>
        )}
      </Form.List>
    </ModalForm>
  );
};

export default UoMCModal;
