import React from 'react';

import { find } from 'lodash';

import { Form, Modal, ModalProps } from '@/components/common2';
import { convertDatesToFormValues, convertDatesToPayloadValues } from '@/components/common2/form/util';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetCrmObjectQuery, useGetSetupObjectQuery, usePostCrmObjectMutation } from '@/redux/actions';
import { IAccount } from '@/types/crm/account';

import { getWalletTransactionMetadata } from './wallet.metadata';
import { Wallet, WalletTransaction } from './wallet.type';

export type WalletTransactionModalProps = ModalProps & {
  wallet?: Wallet;
  account?: IAccount;
  walletTransaction?: WalletTransaction;
  onSuccess?: (wallet: Wallet) => void; // eslint-disable-line
};
const WalletTransactionModal: React.FC<WalletTransactionModalProps> = ({
  wallet,
  account,
  walletTransaction,
  onSuccess,
  ...modalProps
}) => {
  const [walletForm] = Form.useForm();

  // STATES
  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const walletsQuery = useGetCrmObjectQuery(
    { pathName: `${ApiPathNames.Crm.wallets_by_accountId}/${account?.id}` },
    { skip: !account }
  );
  const [saveCrmObject, { isLoading: saving }] = usePostCrmObjectMutation();

  // EFFECTS
  React.useEffect(() => {
    if (walletTransaction) walletForm.setFieldsValue(convertDatesToFormValues(walletTransaction));
    else walletForm.resetFields();
  }, [walletTransaction, walletForm]);

  // METHODS
  const onSave = async (values: Partial<Wallet>) => {
    const response: any = await saveCrmObject({
      pathName: ApiPathNames.Crm.wallet_transactions,
      requestBody: convertDatesToPayloadValues({
        ...walletTransaction,
        walletId: wallet?.id,
        ...values,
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
      title={['Wallet Transaction']}
      width={600}
      onOk={walletForm.submit}
      okButtonProps={{ loading: saving }}
    >
      <Form
        form={walletForm}
        metadata={getWalletTransactionMetadata({
          uoms: uomsQuery.data ?? [],
          wallets: account ? walletsQuery.data : undefined
        })}
        onFinish={onSave}
      />
    </Modal>
  );
};

export default WalletTransactionModal;
