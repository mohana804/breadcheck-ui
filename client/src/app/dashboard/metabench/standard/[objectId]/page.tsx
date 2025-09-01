'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { find, isEmpty } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getFieldMetadata, getObjectMetadata } from '@/components/common/metadata/metabench';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import MetabenchLayout from '@/components/metabench/MetabenchLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { useGetAllMetabenchObjectsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const LeftSideItem = styled('div')`
  &:hover {
    background: ${(props) => props.theme.antd.colorPrimaryBg};
  }
`;

const StandardDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { objectId } = params;
  const { token: themeToken } = theme.useToken();

  const [allObjFields, setAllObjFields] = useState<any>([]);
  const [allChildFields, setAllChildFields] = useState<any>([]);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState('Details');
  const [modalState, setModalState] = useState<{ entity: MetabenchRenderType; mode: Mode; data?: any }>();

  const allEntityDefsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.entity_definition_all });
  useEffect(() => {
    if (allEntityDefsQuery?.isSuccess) {
      const found = find(allEntityDefsQuery?.data, (e) => e?.id === objectId);
      setModalState({ entity: MetabenchRenderType.Standard, mode: Mode.Edit, data: found });
    }
    setAllObjFields(getObjectMetadata({}));
    setAllChildFields(getFieldMetadata({}));
  }, [allEntityDefsQuery, objectId]);

  const handleEdit = () => {
    setOpenEditModal(true);
  };

  return (
    <>
      <MetabenchLayout
        headingProps={{
          title: modalState?.data?.name || 'N/A',
          onBack: () => router.push('/dashboard/metabench/standard'),
          entityName: EntityNames.Metabench.standard,
          breadcrumb: [{ title: 'Standard', href: '/dashboard/metabench/standard' }, { title: modalState?.data?.name }],
          iconButtons: (common) => [common.onEdit(handleEdit)]
        }}
        error={allEntityDefsQuery.error}
        pathName={ApiPathNames.Metabench.currency}
        getAllPathName={ApiPathNames.Metabench.currency_all}
        onReload={allEntityDefsQuery.refetch}
        modalState={openEditModal ? modalState : undefined}
        onCloseModal={() => setOpenEditModal(false)}
      >
        <Flex gap={12} className="h-full">
          <Flex vertical className="w-[234px] gap-2">
            {['Details', 'Fields'].map((tab) => (
              <LeftSideItem
                key={tab}
                className="py-2 px-4 cursor-pointer rounded-lg"
                style={{ backgroundColor: selectedTab === tab ? themeToken.colorPrimaryBg : undefined }}
                onClick={() => setSelectedTab(tab)}
              >
                <Text level={2}>{tab}</Text>
              </LeftSideItem>
            ))}
          </Flex>

          {selectedTab === 'Details' && (
            <div className="flex-1 h-max p-4 rounded-lg" style={{ border: `1px solid ${themeToken.colorBorder}` }}>
              <DetailRenderer items={allObjFields} numCols={2} objectDetail={modalState?.data} selectionMap={null} />
            </div>
          )}
          {selectedTab === 'Fields' && (
            <div className="flex-1 max-h-full p-4 rounded-lg" style={{ border: `1px solid ${themeToken.colorBorder}` }}>
              {!isEmpty(modalState?.data?.fieldDefinitions) ? (
                <Table
                  table={{
                    columnDefs: mapTableColumns({
                      fields: allChildFields,
                      selectionMap: null
                    }),
                    rowData: modalState?.data?.fieldDefinitions
                  }}
                />
              ) : (
                <Empty type="colorful" />
              )}
            </div>
          )}
        </Flex>
      </MetabenchLayout>
    </>
  );
};

export default StandardDetail;
