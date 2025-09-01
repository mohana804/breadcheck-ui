'use client';

import React, { useEffect, useState } from 'react';

import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getClauseMetadata } from '@/components/common/metadata/clm';
import Collapse from '@/components/custom/Collapse';
import { Title } from '@/components/custom/Typography';
import TemplateLayout from '@/components/template/TemplateLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import {
  useGetClmObjectQuery,
  useGetMetabenchObjByNameQuery,
  useGetNotificationObjectQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';

const TemplateTabDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();

  const {
    templateId,
    tab: [tab, id]
  } = params;

  const [allFields, setAllFields] = useState<any>([]);
  const [childData, setChildData] = useState<any>(null);
  const [modalState, setModalState] = useState<{ entity: ClmRenderType; mode: Mode; data?: any }>();

  const clauseDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Clm.clause, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: tab !== ClmRenderType.Information || tab !== ClmRenderType.LineItems
    }
  );

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const clauseByIdQuery = useGetClmObjectQuery({ pathName: `${ApiPathNames.Clm.clauses}/${id}` }, { skip: !id });
  const templateByIdQuery = useGetNotificationObjectQuery(
    { pathName: `${ApiPathNames.Common.Notifications.templates}?id=${templateId}` },
    { skip: !templateId }
  );

  useEffect(() => {
    if (tab) {
      // let replaced = tab?.replaceAll('%20', ' ');
      // replaced = replaced?.replaceAll('%26', '&');
      switch (tab) {
        case ClmRenderType.MSA_KEY:
        case ClmRenderType.TC_KEY: {
          const metadata: any[] = getClauseMetadata({ entityDef: clauseDefQuery?.data });
          // Move clauseText, preferredClause, and alternativeClause to the end
          const fieldsToMove = ['clauseText', 'preferredClause', 'alternativeClause'];
          const remainingFields = metadata.filter(
            (item) => typeof item.name === 'string' && !fieldsToMove.includes(item.name)
          );
          const fieldsToMoveAtEnd = metadata.filter(
            (item) => typeof item.name === 'string' && fieldsToMove.includes(item.name)
          );
          const reorderedMetadata = [...remainingFields, ...fieldsToMoveAtEnd];
          setAllFields(reorderedMetadata);
          break;
        }
        default:
          break;
      }
    }
  }, [clauseDefQuery, tab]);

  useEffect(() => {
    if (clauseByIdQuery.isSuccess) {
      switch (tab) {
        case ClmRenderType.MSA_KEY:
        case ClmRenderType.TC_KEY: {
          setChildData(clauseByIdQuery?.data);
          break;
        }
        default:
          break;
      }
    }
  }, [clauseByIdQuery, id, tab]);

  const handleBack = () => router.push(`${RouteNames.Template}/${params.templateId}?tab=${tab}`);

  const handleRefetch = () => {
    templateByIdQuery?.refetch();
  };

  return (
    <TemplateLayout
      headingProps={{
        title: childData?.clauseName,
        onBack: handleBack,
        breadcrumb: [
          { title: 'Templates', href: RouteNames.Template },
          { title: templateByIdQuery.data?.name, href: `${RouteNames.Template}/${templateId}` },
          { title: tab, href: `${RouteNames.Template}/${templateId}?tab=${tab}` },
          { title: childData?.clauseName }
        ]
      }}
      onRefetchData={handleRefetch}
      modalState={modalState}
      onCloseModal={() => setModalState(undefined)}
    >
      <div className="h-full overflow-auto">
        <Collapse
          isBoxStyle={true}
          defaultActiveKey={'tab-detail'}
          expandIconPosition={'end'}
          items={[
            {
              key: 'tab-detail',
              label: <Title>Clause Detail</Title>,
              children: (
                <DetailRenderer
                  items={allFields}
                  numCols={3}
                  objectDetail={childData}
                  selectionMap={selectOptionsQuery?.data}
                />
              )
            }
          ]}
        />
      </div>
    </TemplateLayout>
  );
};

export default TemplateTabDetail;
