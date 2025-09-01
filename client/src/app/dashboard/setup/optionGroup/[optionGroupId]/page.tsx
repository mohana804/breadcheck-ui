'use client';

import React, { useState } from 'react';

import { Flex, theme } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import { getConfigOptionTreeData } from '@/components/catalog/helper';
import DetailRenderer from '@/components/common/DetailRenderer';
import { getOGAssociatedProdMetadata, getOptionGroupMetadata } from '@/components/common/metadata/setup';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import OptionGroupDiagram from '@/components/setup/optionGroup/OptionGroupDiagram';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { SetupRenderType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

type Props = { params: Params };

const OptionGroupDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { optionGroupId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ mode: Mode; data: IGroupTemplate }>();
  const [showDiagram, setShowDiagram] = useState(false);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.optionGroup,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const optionGrpTemplateByIdQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.groupTemplate}/${optionGroupId}?isActive=true`
    },
    { skip: !optionGroupId }
  );
  const propertiesQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.groupProperties_by_groupTemplate}/${optionGroupId}`
    },
    { skip: !optionGroupId }
  );
  const associatedOptionsQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.optionGroup_groupTemplate}/${optionGroupId}`
    },
    { skip: !optionGroupId }
  );

  const handleActionOptionGroup = (mode: Mode) => {
    setModalState({ mode, data: optionGrpTemplateByIdQuery.data });
  };

  const handleRefetch = () => {
    optionGrpTemplateByIdQuery?.refetch();
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <CommonSetupLayout
      headingProps={{
        title: optionGrpTemplateByIdQuery.data?.name,
        onBack: () => (showDiagram ? setShowDiagram(false) : router.push(RouteNames.Setup.optionGroup)),
        entityName: EntityNames.Setup.optionGroup,
        breadcrumb: [
          { title: 'Option Groups', href: RouteNames.Setup.optionGroup },
          {
            title: optionGrpTemplateByIdQuery?.data?.name,
            href: showDiagram ? `/dashboard/setup/optionGroup/${optionGroupId}` : undefined
          },
          ...(showDiagram ? [{ title: 'Hierarchy' }] : [])
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionOptionGroup(Mode.Edit)),
          common.onGraph(() => setShowDiagram(true)),
          common.onDelete(() => handleActionOptionGroup(Mode.Delete))
        ]
      }}
      error={optionGrpTemplateByIdQuery.error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: SetupRenderType.OptionGroup } : undefined}
      onCloseModal={handleCloseModal}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        {showDiagram ? (
          <OptionGroupDiagram optionGroup={optionGrpTemplateByIdQuery?.data} />
        ) : (
          <ScrollSpy sections={['Details', 'Associated Products']} titles={['Details', 'Associated Products']}>
            {[
              <DetailRenderer
                key="Option-group-detail-renderer"
                items={getOptionGroupMetadata({ entityDef: entityDefQuery?.data })}
                numCols={3}
                objectDetail={{ ...propertiesQuery?.data?.[0], ...optionGrpTemplateByIdQuery?.data }}
                selectionMap={selectOptionsQuery?.data}
              />,
              <>
                <Table
                  key="Option-group-table"
                  loading={
                    optionGrpTemplateByIdQuery.isFetching ||
                    associatedOptionsQuery.isFetching ||
                    propertiesQuery.isFetching
                  }
                  table={{
                    rowData: associatedOptionsQuery.data ? getConfigOptionTreeData(associatedOptionsQuery.data) : [],
                    treeData: true,
                    animateRows: true,
                    getDataPath: (data: any) => data.groupIds,
                    components: { nameCellRenderer: (params: any) => params.data.name },
                    groupDefaultExpanded: -1,
                    columnDefs: mapTableColumns({
                      fields: getOGAssociatedProdMetadata(),
                      selectionMap: selectOptionsQuery?.data
                    }),
                    autoGroupColumnDef: {
                      headerName: 'Product Name',
                      cellRendererParams: {
                        innerRenderer: 'nameCellRenderer'
                      }
                    },
                    defaultColDef: {
                      cellStyle: (params) => {
                        const { level } = params.node;
                        const groupCell = params.value === params.node.key;
                        const indent = 24;
                        if (groupCell && level > 3) {
                          return {
                            paddingLeft: level * indent + 'px'
                          };
                        }
                      }
                    }
                  }}
                />
              </>
            ]}
          </ScrollSpy>
        )}
      </Flex>
    </CommonSetupLayout>
  );
};

export default OptionGroupDetail;
