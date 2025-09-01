'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { find } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getWebhookMetadata } from '@/components/common/metadata/metabench';
import { Title } from '@/components/custom/Typography';
import WebhookLayout from '@/components/metabench/webhook/WebhookLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import {
  useGetAllMetabenchObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const TriggerDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { objectId } = params;
  const { token: themeToken } = theme.useToken();

  const [allObjFields, setAllObjFields] = useState<any>([]);
  const [mode, setMode] = useState<Mode>();
  const [formType, setFormType] = useState<MetabenchRenderType>(MetabenchRenderType.Webhook);
  const [parentData, setParentData] = useState<any>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Metabench.trigger,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allTriggersQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.trigger_all });

  useEffect(() => {
    if (entityDefQuery?.isSuccess || selectOptionsQuery?.isSuccess) {
      setAllObjFields(getWebhookMetadata({ entityDef: entityDefQuery?.data, selectionMap: selectOptionsQuery?.data }));
    }
  }, [entityDefQuery, selectOptionsQuery]);

  useEffect(() => {
    if (allTriggersQuery?.isSuccess) {
      const found = find(allTriggersQuery?.data, (e) => e?.id === objectId);
      setParentData(found);
    }
  }, [allTriggersQuery, objectId]);

  const handleEdit = () => {
    setMode(Mode.Edit);
    setFormType(MetabenchRenderType.Trigger);
  };

  const handleDelete = () => {
    setMode(Mode.Delete);
    setFormType(MetabenchRenderType.Trigger);
  };

  const handleRefetch = () => {
    allTriggersQuery?.refetch();
  };

  return (
    <>
      <WebhookLayout
        mode={mode}
        onBack={() => router.push('/dashboard/metabench/webhook')}
        breadcrumb={[{ title: 'Trigger', href: '/dashboard/metabench/webhook' }, { title: parentData?.name }]}
        parentData={parentData}
        openedFormType={formType}
        detailName={parentData?.name}
        onCloseModal={() => setMode(undefined)}
        onClickDelete={handleDelete}
        onClickEdit={handleEdit}
        onRefetchData={handleRefetch}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <Title className="mb-2">
            <b>Details</b>
          </Title>
          <DetailRenderer items={allObjFields} numCols={3} objectDetail={parentData} selectionMap={null} />
        </Flex>
      </WebhookLayout>
    </>
  );
};

export default TriggerDetail;
