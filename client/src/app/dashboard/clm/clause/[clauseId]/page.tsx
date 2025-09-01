'use client';

import React, { useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import ClauseLayout from '@/components/clm/clause/ClauseLayout';
import DetailRenderer from '@/components/common/DetailRenderer';
import { getClauseMetadata } from '@/components/common/metadata/clm';
import ScrollSpy from '@/components/common/ScrollSpy';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetClmObjectByIdQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IClause } from '@/types/clm';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const ClauseDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { clauseId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ mode: Mode; data?: IClause }>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.clause,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const clauseByIdQuery = useGetClmObjectByIdQuery({ id: clauseId, type: 'clauses' }, { skip: !clauseId });

  const handleActionClause = (mode: Mode) => {
    setModalState({ mode, data: clauseByIdQuery.data });
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <>
      <ClauseLayout
        headingProps={{
          title: clauseByIdQuery.data?.clauseName,
          onBack: () => router.push('/dashboard/clm/clause'),
          breadcrumb: [
            { title: 'Clauses', href: '/dashboard/clm/clause' },
            { title: clauseByIdQuery.data?.clauseName }
          ],
          iconButtons: (common) => [
            common.onEdit(() => handleActionClause(Mode.Edit)),
            common.onDelete(() => handleActionClause(Mode.Delete))
          ]
        }}
        error={clauseByIdQuery.error}
        onRefetchData={clauseByIdQuery.refetch}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy initialSection={searchParams.get('tab')} sections={['Information']} titles={['Details']}>
            {[
              <>
                <DetailRenderer
                  items={(() => {
                    const metadata: IMetadata[] = getClauseMetadata({ entityDef: entityDefQuery?.data });
                    const fieldsToMove = ['clauseText', 'preferredClause', 'alternativeClause'];
                    const remainingFields = metadata.filter(
                      (item) => typeof item.name === 'string' && !fieldsToMove.includes(item.name)
                    );
                    const fieldsToMoveAtEnd = metadata.filter(
                      (item) => typeof item.name === 'string' && fieldsToMove.includes(item.name)
                    );
                    return [...remainingFields, ...fieldsToMoveAtEnd];
                  })()}
                  numCols={3}
                  objectDetail={clauseByIdQuery?.data}
                  selectionMap={selectOptionsQuery?.data}
                />
              </>
            ]}
          </ScrollSpy>
        </Flex>
      </ClauseLayout>
    </>
  );
};

export default ClauseDetail;
