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
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { SetupRenderType } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

type Props = { params: Params };

const FeatureOfferingDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { featureOfferingId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ mode: Mode; data: IGroupTemplate }>();
  const [showDiagram, setShowDiagram] = useState(false);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.featureOffering,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const foTemplateByIdQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.groupTemplate}/${featureOfferingId}?isActive=true`
    },
    { skip: !featureOfferingId }
  );
  const propertiesQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.groupProperties_by_groupTemplate}/${featureOfferingId}`
    },
    { skip: !featureOfferingId }
  );
  const associatedFtrsQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.featureGroup_groupTemplate}/${featureOfferingId}`
    },
    { skip: !featureOfferingId }
  );

  const handleActionFO = (mode: Mode) => {
    setModalState({ mode, data: foTemplateByIdQuery.data });
  };

  const handleRefetch = () => {
    foTemplateByIdQuery?.refetch();
  };

  const handleCloseModal = () => setModalState(undefined);

  return (
    <CommonSetupLayout
      headingProps={{
        title: foTemplateByIdQuery.data?.name,
        onBack: () => (showDiagram ? setShowDiagram(false) : router.push(RouteNames.Setup.featureOffering)),
        entityName: EntityNames.Setup.featureOffering,
        breadcrumb: [
          { title: 'Feature Groups', href: RouteNames.Setup.featureOffering },
          {
            title: foTemplateByIdQuery?.data?.name,
            href: showDiagram ? `/dashboard/setup/featureOffering/${featureOfferingId}` : undefined
          },
          ...(showDiagram ? [{ title: 'Hierarchy' }] : [])
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionFO(Mode.Edit)),
          common.onGraph(() => setShowDiagram(true)),
          common.onDelete(() => handleActionFO(Mode.Delete))
        ]
      }}
      error={foTemplateByIdQuery.error}
      onReload={handleRefetch}
      modalState={modalState ? { ...modalState, entity: SetupRenderType.FeatureOffering } : undefined}
      onCloseModal={handleCloseModal}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        <ScrollSpy sections={['Details', 'Associated Features']} titles={['Details', 'Associated Features']}>
          {[
            <DetailRenderer
              key="Feature-offering-detail-renderer"
              items={getOptionGroupMetadata({ entityDef: entityDefQuery?.data })}
              numCols={3}
              objectDetail={{ ...propertiesQuery?.data?.[0], ...foTemplateByIdQuery?.data }}
              selectionMap={selectOptionsQuery?.data}
            />,
            <>
              <Table
                key="featureOffering-table"
                loading={foTemplateByIdQuery.isFetching || associatedFtrsQuery.isFetching || propertiesQuery.isFetching}
                table={{
                  rowData: associatedFtrsQuery.data ? getConfigOptionTreeData(associatedFtrsQuery.data) : [],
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
                    headerName: 'Feature Name',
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
      </Flex>
    </CommonSetupLayout>
  );
};

export default FeatureOfferingDetail;
