import React from 'react';

import { find } from 'lodash';

import { Form, Modal, ModalProps } from '@/components/common2';
import { convertDatesToFormValues, convertDatesToPayloadValues } from '@/components/common2/form/util';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetSetupObjectQuery, usePostCrmObjectMutation } from '@/redux/actions';
import { IAccount } from '@/types/crm/account';

import { getWalletMetadata } from './wallet.metadata';
import { Wallet } from './wallet.type';

export type WalletModalProps = ModalProps & {
  wallet?: Wallet;
  account: IAccount;
  onSuccess?: (wallet: Wallet) => void; // eslint-disable-line
};
const WalletModal: React.FC<WalletModalProps> = ({ wallet, account, onSuccess, ...modalProps }) => {
  const [walletForm] = Form.useForm();

  // STATES
  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const [saveCrmObject, { isLoading: saving }] = usePostCrmObjectMutation();

  // EFFECTS
  React.useEffect(() => {
    if (wallet) walletForm.setFieldsValue(convertDatesToFormValues(wallet));
    else walletForm.resetFields();
  }, [wallet, walletForm]);

  // METHODS
  const onSave = async (values: Partial<Wallet>) => {
    const response: any = await saveCrmObject({
      pathName: ApiPathNames.Crm.wallets,
      requestBody: convertDatesToPayloadValues({
        ...wallet,
        ...values,
        accountId: account.id,
        uomName: find(uomsQuery.data, { id: values.uomId })?.name
      })
    });

    const isSuccess = dispatchResponseMessage({ response, entity: 'wallet' });
    if (!isSuccess) return;
    onSuccess?.(response.data.data);
    modalProps.onCancel?.();
  };

  return (
    <Modal
      open
      {...modalProps}
      title={['Wallet']}
      width={600}
      onOk={walletForm.submit}
      okButtonProps={{ loading: saving }}
    >
      <Form form={walletForm} metadata={getWalletMetadata({ uoms: uomsQuery.data ?? [] })} onFinish={onSave} />
    </Modal>
  );
};

export default WalletModal;
