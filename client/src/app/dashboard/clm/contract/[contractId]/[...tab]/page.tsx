'use client';

import React, { useEffect, useState } from 'react';

import { theme } from 'antd';
import { find } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import ContractLayout from '@/components/clm/contract/Layout';
import DetailRenderer from '@/components/common/DetailRenderer';
import { getClauseMetadata, getContractMetadata } from '@/components/common/metadata/clm';
import { getLineItemMetadata } from '@/components/common/metadata/pricing/lineItem';
import Collapse from '@/components/custom/Collapse';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import {
  useGetClmObjectQuery,
  useGetContractByIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';

const ContractTabDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();

  const searchParams = useSearchParams();
  // eslint-disable-next-line no-unused-vars
  const { token: themeToken } = theme.useToken();

  const {
    contractId,
    tab: [tab, id]
  } = params;

  const [allFields, setAllFields] = useState<any>([]);
  const [childData, setChildData] = useState<any>(null);
  const [modalState, setModalState] = useState<{ entity: ClmRenderType; mode: Mode; data?: any }>();

  const contractByIdQuery = useGetContractByIdQuery(contractId, { skip: !contractId });
  const contractDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Clm.contract, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: tab !== ClmRenderType.Information
    }
  );
  const clauseDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Clm.clause, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: tab !== ClmRenderType.Information || tab !== ClmRenderType.LineItems
    }
  );
  const lineItemEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Pricing.lineitem, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: tab !== ClmRenderType.LineItems
    }
  );

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allEntityClausesByEntityIdQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.clauses_by_entityId}${contractId}` },
    {
      skip: !contractId
    }
  );
  const contractLineItemsQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.contract_line_items_by_contractId}${contractId}` },
    {
      skip: !contractId || tab !== ClmRenderType.LineItems
    }
  );

  useEffect(() => {
    if (tab) {
      // let replaced = tab?.replaceAll('%20', ' ');
      // replaced = replaced?.replaceAll('%26', '&');
      switch (tab) {
        case ClmRenderType.Information: {
          const metadata: any[] = getContractMetadata({ entityDef: contractDefQuery?.data });
          setAllFields(metadata);
          break;
        }
        case ClmRenderType.MSA_KEY: {
          const metadata: any[] = getClauseMetadata({ entityDef: clauseDefQuery?.data });
          setAllFields(metadata);
          break;
        }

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

          // Add replaceText and aiSummary fields for TC_KEY
          if (tab === ClmRenderType.TC_KEY) {
            reorderedMetadata.push(
              {
                cellClass: 'cell',
                name: 'replaceText',
                type: FieldDataTypes.textArea,
                hide: false,
                isEditable: false,
                isViewable: true,
                label: 'Replace Text',
                rows: 12
              },
              {
                cellClass: 'cell',
                name: 'aiSummary',
                type: FieldDataTypes.textArea,
                hide: false,
                isEditable: false,
                isViewable: true,
                label: 'AI Summary',
                rows: 12
              }
            );
          }
          setAllFields(reorderedMetadata);
          break;
        }
        case ClmRenderType.LineItems: {
          const metadata: any[] = getLineItemMetadata({ entityDef: lineItemEntityDefQuery?.data });
          // const customFlds = lineItemEntityDefQuery?.data?.fieldDefinitions?.filter((i: any) => i?.fieldType === FieldTypes.custom);
          // setAllFields([...metadata, ...(customFlds ?? [])]);
          setAllFields(metadata);
          break;
        }
        default:
          break;
      }
    }
  }, [clauseDefQuery, contractDefQuery, lineItemEntityDefQuery, tab]);

  useEffect(() => {
    if (contractLineItemsQuery?.isSuccess || allEntityClausesByEntityIdQuery?.isSuccess) {
      switch (tab) {
        case ClmRenderType.LineItems: {
          setChildData(find(contractLineItemsQuery?.data, (e) => e?.id === id));
          break;
        }
        case ClmRenderType.MSA_KEY:
        case ClmRenderType.TC_KEY: {
          setChildData(find(allEntityClausesByEntityIdQuery?.data, (e) => e?.id === id));
          break;
        }
        default:
          break;
      }
    }
  }, [allEntityClausesByEntityIdQuery, contractLineItemsQuery, id, tab]);

  const handleBack = () => router.push(`${RouteNames.Clm.contract}/${params.contractId}?tab=${tab}`);

  const handleAction = (mode: Mode) => {
    setModalState({ entity: tab, data: childData, mode });
  };

  const handleRefetch = () => {
    allEntityClausesByEntityIdQuery?.refetch();
  };

  return (
    <ContractLayout
      headingProps={{
        title: childData?.name ?? childData?.productName ?? childData?.clauseName,
        onBack: handleBack,
        breadcrumb: [
          { title: 'Contracts', href: RouteNames.Clm.contract },
          { title: searchParams.get('contractName'), href: `${RouteNames.Clm.contract}/${params.contractId}` },
          { title: tab, href: `${RouteNames.Clm.contract}/${params.contractId}?tab=${tab}` },
          { title: childData?.name ?? childData?.productName ?? childData?.clauseName }
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleAction(Mode.Edit)),
          common.onDelete(() => handleAction(Mode.Delete))
        ]
      }}
      contractType={contractByIdQuery?.data?.contractType}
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
    </ContractLayout>
  );
};

export default ContractTabDetail;
