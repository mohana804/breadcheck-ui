'use client';

import React from 'react';

import {
  ArrowUpOutlined,
  CreditCardOutlined,
  InfoCircleFilled,
  MinusOutlined,
  PlusOutlined,
  ShoppingOutlined,
  WalletOutlined
} from '@ant-design/icons';
import { AgGridReact } from 'ag-grid-react';
import { Avatar, Button, Card } from 'antd';
import { filter, find, isEmpty, map } from 'lodash';
import { useRouter } from 'next/navigation';

import { ConfirmModal, CustomBar, Table } from '@/components/common2';
import { ConsumptionRule } from '@/components/crm/consumptionRule/consumptionRule.type';
import { ConsumptionRuleModal } from '@/components/crm/consumptionRule/ConsumptionRuleModal';
import { getWalletMetadata } from '@/components/crm/wallet/wallet.metadata';
import { Wallet, WalletTransaction } from '@/components/crm/wallet/wallet.type';
import WalletModal from '@/components/crm/wallet/WalletModal';
import WalletTransactionModal from '@/components/crm/wallet/WalletTransactionModal';
import Empty from '@/components/custom/Empty';
import Select from '@/components/custom/Select';
import { Text, Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteCrmObjectMutation,
  useGetAllCrmObjectsQuery,
  useGetCrmObjectQuery,
  useGetSetupObjectQuery
} from '@/redux/actions';
import { convertDateToReadableFormat } from '@/utils/dateUtils';

const CreditSystemDashboard: React.FC = () => {
  const router = useRouter();
  const walletTableRef = React.useRef<AgGridReact>(null);

  // STATES
  const [modalProps, setModalProps] = React.useState<{
    wallet?: Wallet | boolean;
    delete?: { entity: string; data: Wallet | WalletTransaction };
    transaction?: boolean;
    rule?: boolean;
  }>({});
  const [selectedAccount, setSelectedAccount] = React.useState<string | null>(null);
  const [recentTransactions, setRecentTransactions] = React.useState<WalletTransaction[]>([]);

  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const walletsQuery = useGetCrmObjectQuery(
    { pathName: `${ApiPathNames.Crm.wallets_by_accountId}/${selectedAccount}` },
    { skip: !selectedAccount }
  );
  const accountsQuery = useGetAllCrmObjectsQuery({ type: 'accounts', page: 0, size: 999 });
  const transactionsQuery = useGetAllCrmObjectsQuery({
    type: ApiPathNames.Crm.wallet_transactions,
    page: 0,
    size: 999
  });
  const consumptionRulesQuery = useGetCrmObjectQuery({
    pathName: ApiPathNames.Crm.consumption_rules
  });
  const [deleteCrm] = useDeleteCrmObjectMutation();

  // EFFECTS
  React.useEffect(() => {
    if (accountsQuery.data?.data.length) {
      setSelectedAccount(accountsQuery.data.data[0].id);
    }
  }, [accountsQuery.data]);

  React.useEffect(() => {
    if (isEmpty(walletsQuery.data) || isEmpty(transactionsQuery.data)) setRecentTransactions([]);
    const walletIds = map(walletsQuery.data, 'id');
    setRecentTransactions(filter(transactionsQuery.data?.results, ({ walletId }) => walletIds.includes(walletId)));
  }, [walletsQuery, transactionsQuery]);

  // METHODS
  const closeModal = () => {
    setModalProps({});
  };

  const onCofirmDelete = async () => {
    if (!modalProps.delete) return;
    const { entity, data } = modalProps.delete;
    const response: any = await deleteCrm({
      pathName: `${ApiPathNames.Crm[entity == 'wallet' ? 'wallets' : 'wallet_transactions']}/${data.id}`
    });
    dispatchResponseMessage({ response, entity: 'wallet', type: 'delete' });
    closeModal();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <ConfirmModal
        open={!!modalProps.delete}
        action={`delete ${modalProps.delete?.entity}`}
        onOk={onCofirmDelete}
        onCancel={closeModal}
      />
      <WalletModal
        open={!!modalProps.wallet}
        wallet={typeof modalProps.wallet === 'boolean' ? undefined : modalProps.wallet}
        account={find(accountsQuery.data?.data, { id: selectedAccount })}
        onCancel={closeModal}
        onSuccess={walletsQuery.refetch}
      />
      <WalletTransactionModal
        open={!!modalProps.transaction}
        account={find(accountsQuery.data?.data, { id: selectedAccount })}
        onCancel={closeModal}
        onSuccess={transactionsQuery.refetch}
      />
      <ConsumptionRuleModal open={!!modalProps.rule} onCancel={closeModal} onSuccess={consumptionRulesQuery.refetch} />

      <div className="flex justify-between px-5 py-3 shadow">
        <div>
          <Title level={3} className="mb-0 text-gray-800 font-bold">
            💼 Wallet Management
          </Title>
          <Text className="text-gray-600 text-sm">Manage your credits and wallet transactions</Text>
        </div>

        <div className="flex items-center gap-3">
          <Select
            value={selectedAccount}
            showSearch
            options={map(accountsQuery.data?.data, (acc) => ({ label: acc.name, value: acc.id }))}
            onChange={(value) => setSelectedAccount(value as string)}
            className="w-[240px]"
            placeholder="Select Account"
          />
          <Avatar
            src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=48&h=48&fit=crop&crop=face"
            size="large"
            className="ring-2 ring-purple-200 hover:ring-purple-400 transition-all duration-200"
          />
        </div>
      </div>
      <div className="p-5">
        {/* Top Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-8">
          <Card
            className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
          >
            <div className="flex justify-between items-start text-white">
              <div>
                <Text className="text-white opacity-90 text-sm font-medium">Total Credits</Text>
                <div className="text-3xl font-bold text-white mt-1">2,500</div>
                <div className="flex items-center mt-2">
                  <ArrowUpOutlined className="text-green-300 text-xs mr-1" />
                  <Text className="text-green-300 text-sm font-medium">12% from last month</Text>
                </div>
              </div>
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <CreditCardOutlined className="text-white text-xl" />
              </div>
            </div>
          </Card>

          <Card
            className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}
          >
            <div className="flex justify-between items-start text-white">
              <div>
                <Text className="text-white opacity-90 text-sm font-medium">Active Wallets</Text>
                <div className="text-3xl font-bold text-white mt-1">{walletsQuery.data?.length ?? 0}</div>
                <div className="flex items-center mt-2">
                  <PlusOutlined className="text-green-300 text-xs mr-1" />
                  <Text className="text-green-300 text-sm font-medium">1 new wallet added</Text>
                </div>
              </div>
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <WalletOutlined className="text-white text-xl" />
              </div>
            </div>
          </Card>

          <Card
            className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}
          >
            <div className="flex justify-between items-start text-white">
              <div>
                <Text className="text-white opacity-90 text-sm font-medium">Recent Purchases</Text>
                <div className="text-3xl font-bold text-white mt-1">8</div>
                <Text className="text-white opacity-80 text-sm mt-2">Last purchase: 2 days ago</Text>
              </div>
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <ShoppingOutlined className="text-white text-xl" />
              </div>
            </div>
          </Card>
        </div>

        {/* Wallet Summary Table */}
        <div className="p-5 mb-4 bg-white rounded-lg shadow-lg">
          <div className="h-[300px]">
            <Table
              ref={walletTableRef}
              large
              loading={walletsQuery.isFetching}
              rowData={walletsQuery.data ?? []}
              metadata={{
                metadata: getWalletMetadata({ uoms: uomsQuery.data ?? [], detailMaster: false }),
                rowActions: (cc) => [
                  cc.view((data: Wallet) => router.push(`wallet/${data.id}`)),
                  cc.edit((data: Wallet) => setModalProps({ wallet: data })),
                  cc.delete((data) => setModalProps({ delete: { entity: 'walllet', data } }))
                ]
              }}
              customBar={{
                left: () => [
                  <Title key="wallet-summary-table" level={4}>
                    Wallet Summary
                  </Title>
                ],
                right: (cc) => [
                  cc.search({ onChange: (e) => walletTableRef.current!.api.setQuickFilter(e.target.value) }),
                  cc.add({ type: 'primary', children: 'Add Wallet', onClick: () => setModalProps({ wallet: true }) })
                ]
              }}
            />
          </div>
        </div>

        {/* Bottom Section with Conversion Rules and Transactions */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6 lg:gap-8 mb-5">
          {/* Credit Conversion Rules */}
          <div className="p-5 rounded-lg shadow-lg bg-white">
            <CustomBar
              className="mb-3"
              left={() => [
                <Title level={4} key="recent-transactions">
                  Credit Conversion Rules
                </Title>
              ]}
              right={(cc) => [cc.add({ children: 'Add Rule', onClick: () => setModalProps({ rule: true }) })]}
            />
            {isEmpty([consumptionRulesQuery.data]) ? (
              <Empty />
            ) : (
              <div className="h-[calc(425px-44px)] overflow-auto">
                {([{ id: 'id' }, { id: '2' }] as ConsumptionRule[]).map((item, idx) => {
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 p-3 rounded-md bg-neutral-100"
                      style={idx < 2 ? { marginBottom: 12 } : undefined}
                    >
                      <div>
                        <Text level={4}>Rule Name</Text>
                        <div></div>
                        <Text level={2} className="text-neutral-500">
                          1UDS = 10 Credits
                        </Text>
                      </div>

                      <InfoCircleFilled className="text-primary-light text-[26px]" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Transactions */}
          <div className="p-5 rounded-lg shadow-lg bg-white">
            <CustomBar
              className="mb-3"
              left={() => [
                <Title level={4} key="recent-transactions">
                  Recent Transactions
                </Title>
              ]}
              right={(cc) => [
                cc.add({ children: 'Add Transaction', onClick: () => setModalProps({ transaction: true }) })
              ]}
            />
            {isEmpty(recentTransactions) ? (
              <Empty />
            ) : (
              <div className="h-[calc(425px-44px)] overflow-auto">
                {recentTransactions.map(({ transactionType, ...trans }, idx) => {
                  const isDeduction = transactionType === 'Deduction';
                  return (
                    <div
                      key={trans.id}
                      className="flex items-center gap-4 p-3"
                      style={idx < recentTransactions.length ? { borderBottom: '1px solid #e5e5e5' } : undefined}
                    >
                      <div
                        className="size-[40px] flex items-center justify-center rounded-full"
                        style={{
                          color: isDeduction ? '#dc2625' : '#189e47',
                          background: isDeduction ? '#fee2e1' : '#dcfce7'
                        }}
                      >
                        {isDeduction ? (
                          <MinusOutlined style={{ fontSize: 16 }} />
                        ) : (
                          <PlusOutlined style={{ fontSize: 16 }} />
                        )}
                      </div>
                      <div className="flex-1">
                        <Text level={4}>{transactionType}</Text>
                        <div className="mb-1"></div>
                        <Text level={2} className="text-neutral-500">
                          {convertDateToReadableFormat(trans.transactionDate)}
                        </Text>
                      </div>
                      <div className="flex flex-col items-end" style={{ color: isDeduction ? '#dc2625' : '#189e47' }}>
                        <Text level={4}>
                          {isDeduction ? '-' : '+'}
                          {trans.balanceAfter}
                        </Text>
                        <div className="mb-1"></div>
                        <Text level={2} className="text-neutral-500">
                          consumedUOM: {trans.consumedUOM ?? 0}
                        </Text>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Promotional Banner */}
        <div
          className="rounded-lg p-5"
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
          }}
        >
          <div className="flex justify-between items-center text-white relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-5 rounded-xl"></div>
            <div className="relative z-10">
              <Title level={3} className="text-white mb-3 font-bold">
                Need More Credits?
              </Title>
              <Text className="text-white opacity-90 text-lg">
                Purchase additional credits to continue using our services without interruption.
              </Text>
              <div className="mt-6">
                <Button
                  size="large"
                  className="bg-white text-purple-700 border-0 font-bold hover:bg-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 px-8 py-2 h-12"
                >
                  Buy Credits Now
                </Button>
              </div>
            </div>
            <div className="text-right relative z-10">
              <div className="text-6xl font-black opacity-90 bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                20% OFF
              </div>
              <Text className="text-white opacity-80 text-lg font-medium">Limited time offer on bulk purchases</Text>
              <div className="mt-2">
                <span className="inline-block px-4 py-2 bg-white bg-opacity-20 rounded-full text-sm font-medium backdrop-blur-sm">
                  Ends in 2 days
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Custom component for minus icon since it's not in antd icons
// const MinusOutlined: React.FC<{ className?: string }> = ({ className }) => <span className={className}>−</span>;

export default CreditSystemDashboard;
