'use client';
import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { each, isEmpty } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import {
  getDimensionAttributeColumns,
  getDimensionMetadata,
  getDimensionObjColumns
} from '@/components/common/metadata/setup';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import CommonSetupLayout from '@/components/setup/CommonSetupLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IPriceDimension, SetupRenderType } from '@/types/setup';

type Props = { params: Params };

const PriceDimensionDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { priceDimensionId } = params;
  const { token: themeToken } = theme.useToken();

  const [modalState, setModalState] = useState<{ mode: Mode; data: IPriceDimension }>();
  const [attributeRows, setAttributeRows] = useState<any[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.dimension,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const dimensionByIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.dimension}?dimensionId=${priceDimensionId}` },
    { skip: !priceDimensionId }
  );

  useEffect(() => {
    if (!isEmpty(dimensionByIdQuery?.data?.attributeGroupDimensions)) {
      const rows: any[] = [];
      each(dimensionByIdQuery?.data?.attributeGroupDimensions, (eachAttrGrp) => {
        each(eachAttrGrp?.attributes, (eachAttr) => {
          rows.push({
            attributeGroupName: eachAttrGrp?.name,
            attributeName: eachAttr?.name,
            id: `${eachAttrGrp?.id}${eachAttr?.id}`
          });
        });
      });
      setAttributeRows(rows);
    }
  }, [dimensionByIdQuery]);

  const handleActionPriceDimension = (mode: Mode) => {
    setModalState({ mode, data: dimensionByIdQuery.data });
  };
  const handleCloseModal = () => setModalState(undefined);

  return (
    <>
      <CommonSetupLayout
        headingProps={{
          title: dimensionByIdQuery.data?.name,
          onBack: () => router.push(RouteNames.Setup.dimension),
          entityName: EntityNames.Setup.featureGroup,
          breadcrumb: [
            { title: 'Price Dimensions', href: RouteNames.Setup.dimension },
            { title: dimensionByIdQuery?.data?.name }
          ],
          iconButtons: (common) => [
            common.onEdit(() => handleActionPriceDimension(Mode.Edit)),
            common.onDelete(() => handleActionPriceDimension(Mode.Delete))
          ]
        }}
        error={dimensionByIdQuery.error}
        onReload={dimensionByIdQuery.refetch}
        modalState={modalState ? { ...modalState, entity: SetupRenderType.PriceDimension } : undefined}
        onCloseModal={handleCloseModal}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy
            sections={['Details', 'Attributes', 'Business Asset']}
            titles={['Details', 'Attributes', 'Business Asset']}
          >
            {[
              <DetailRenderer
                key="Price-dimension-detail-renderer"
                items={getDimensionMetadata({ entityDef: entityDefQuery?.data })}
                numCols={3}
                objectDetail={dimensionByIdQuery?.data}
                selectionMap={selectOptionsQuery?.data}
              />,
              <Table
                key="Price-dimension-attribute-table"
                table={{
                  rowData: attributeRows,
                  columnDefs: mapTableColumns({
                    fields: getDimensionAttributeColumns(),
                    selectionMap: selectOptionsQuery?.data
                  })
                }}
              />,
              <>
                {dimensionByIdQuery?.data?.dimensionObject === EntityNames.Setup.attribute && <Empty type="colorful" />}
                {dimensionByIdQuery?.data?.dimensionObject !== EntityNames.Setup.attribute && (
                  <Table
                    table={{
                      rowData: [dimensionByIdQuery?.data],
                      columnDefs: mapTableColumns({
                        fields: getDimensionObjColumns(),
                        selectionMap: selectOptionsQuery?.data
                      })
                    }}
                  />
                )}
              </>
            ]}
          </ScrollSpy>
        </Flex>
      </CommonSetupLayout>
    </>
  );
};

export default PriceDimensionDetail;
