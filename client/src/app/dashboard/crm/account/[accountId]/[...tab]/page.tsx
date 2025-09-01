'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { camelCase, startCase } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';
import { CgAdd } from 'react-icons/cg';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getBillingPreferencesMetadata } from '@/components/common/metadata/billing/billing';
import {
  getAccountMetadata,
  getAddressMetadata,
  getContactMetadata,
  getNoteMetadata,
  getOppMetadata
} from '@/components/common/metadata/crm';
import CrmLayout from '@/components/crm/CrmLayout';
import Button from '@/components/custom/Button';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { CrmRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetCrmObjectByIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useUpsertCrmObjectMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { getCrmTypeByRenderType } from '@/utils/type';

const TabDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();

  const searchParams = useSearchParams();
  const { token: themeToken } = theme.useToken();
  const [tab, id] = params.tab;

  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ entity: CrmRenderType; mode: Mode; data?: any }>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Crm.account,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const accountByIdQuery = useGetCrmObjectByIdQuery(
    { id: params.accountId, type: crm_types.accounts },
    { skip: !params.accountId }
  );
  const byIdQuery = useGetCrmObjectByIdQuery({ id, type: getCrmTypeByRenderType(tab) }, { skip: !id });
  const [upsertProvisionUser] = useUpsertCrmObjectMutation();

  useEffect(() => {
    if (entityDefQuery.data) {
      switch (tab) {
        case CrmRenderType.Address:
          setAllFields(getAddressMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.Contact:
          setAllFields(getContactMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.Note:
          setAllFields(getNoteMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.Opportunity:
          setAllFields(getOppMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.LegalEntity:
          setAllFields(getAccountMetadata({ entityDef: entityDefQuery?.data }));
          break;
        case CrmRenderType.BillingPreferences:
          setAllFields(getBillingPreferencesMetadata({}));
          break;
        default:
          break;
      }
    }
  }, [entityDefQuery, tab]);

  const handleBack = () => router.push(`/dashboard/crm/account/${params.accountId}?tab=${tab}`);

  const handleAction = (mode: Mode) => {
    setModalState({ entity: tab, data: byIdQuery.data, mode });
  };

  const onClickProvisionUser = async () => {
    let payload = {
      requestBody: {
        ...byIdQuery.data,
        accountManagerId: accountByIdQuery.data?.accountManager
      },
      entityType: 'contacts/users/provision'
    };
    const response = await upsertProvisionUser(payload);
    dispatchResponseMessage({
      response,
      entity: startCase(CrmRenderType.Contact),
      name: byIdQuery.data?.name
    });
  };

  return (
    <CrmLayout
      headingProps={{
        title: byIdQuery.data?.name,
        onBack: handleBack,
        entityName: camelCase(tab),
        breadcrumb: [
          { title: 'Accounts', href: '/dashboard/crm/account' },
          { title: searchParams?.get('accountName'), href: `/dashboard/crm/account/${params.accountId}` },
          { title: tab, href: `/dashboard/crm/account/${params.accountId}?tab=${tab}` },
          { title: byIdQuery.data?.name }
        ],
        ...(tab === CrmRenderType.BillingPreferences && {
          iconButtons: (common) => [common.onEdit(() => handleAction(Mode.Edit))]
        }),
        ...(tab !== CrmRenderType.BillingPreferences && {
          iconButtons: (common) => [
            common.onEdit(() => handleAction(Mode.Edit)),
            common.onDelete(() => handleAction(Mode.Delete))
          ]
        }),
        ...(accountByIdQuery?.data?.type?.toLowerCase() === 'partner' &&
          tab === CrmRenderType.Contact &&
          byIdQuery.data?.status !== 'approved' && {
            buttons: [
              <Button key="1" size="large" icon={<CgAdd />} onClick={onClickProvisionUser}>
                Provision User
              </Button>
            ]
          })
      }}
      error={byIdQuery.error}
      onReload={byIdQuery.refetch}
      modalState={modalState}
      onCloseModal={() => setModalState(undefined)}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        <div style={{ height: 'calc(100% - 20px)', overflow: 'auto' }}>
          <Title className="mb-2">Detail</Title>
          <DetailRenderer
            items={allFields}
            numCols={3}
            objectDetail={byIdQuery.data}
            selectionMap={selectOptionsQuery.data}
          />
        </div>
      </Flex>
    </CrmLayout>
  );
};

export default TabDetail;
