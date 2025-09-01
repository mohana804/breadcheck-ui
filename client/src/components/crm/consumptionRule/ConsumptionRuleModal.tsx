import React from 'react';

import { find } from 'lodash';

import { Form, Modal, ModalProps } from '@/components/common2';
import { convertDatesToFormValues, convertDatesToPayloadValues } from '@/components/common2/form/util';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetAllMetabenchObjectsQuery, useGetSetupObjectQuery, usePostCrmObjectMutation } from '@/redux/actions';

import { getConsumptionRuleMetadata } from './consumptionRule.metadata';
import { ConsumptionRule } from './consumptionRule.type';

export type ConsumptionRuleModalProps = ModalProps & {
  consumptionRule?: ConsumptionRule;
  onSuccess?: (rule: ConsumptionRule) => void; // eslint-disable-line
};
export const ConsumptionRuleModal: React.FC<ConsumptionRuleModalProps> = ({
  consumptionRule,
  onSuccess,
  ...modalProps
}) => {
  const [walletForm] = Form.useForm();

  // STATES
  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const currenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });

  const [saveCrmObject, { isLoading: saving }] = usePostCrmObjectMutation();

  // EFFECTS
  React.useEffect(() => {
    if (consumptionRule) walletForm.setFieldsValue(convertDatesToFormValues(consumptionRule));
    else walletForm.resetFields();
  }, [consumptionRule, walletForm]);

  // METHODS
  const onSave = async (values: Partial<ConsumptionRule>) => {
    const response: any = await saveCrmObject({
      pathName: ApiPathNames.Crm.consumption_rules,
      requestBody: convertDatesToPayloadValues({
        ...consumptionRule,
        ...values,
        uomName: find(uomsQuery.data, { id: values.uomId })?.name
      })
    });

    const isSuccess = dispatchResponseMessage({ response, entity: 'Consumption rule' });
    if (!isSuccess) return;
    onSuccess?.(response.data.data);
    modalProps.onCancel?.();
  };

  return (
    <Modal
      open
      {...modalProps}
      title={['Consumption Rule']}
      width={600}
      onOk={walletForm.submit}
      okButtonProps={{ loading: saving }}
    >
      <Form
        form={walletForm}
        metadata={getConsumptionRuleMetadata({ uoms: uomsQuery.data ?? [], currencies: currenciesQuery.data ?? [] })}
        onFinish={onSave}
      />
    </Modal>
  );
};
