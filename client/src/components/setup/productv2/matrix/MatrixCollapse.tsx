import React from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button, Flex } from 'antd';
import { find, flatMap, isEmpty, map, uniq } from 'lodash';

import SkeletonRows from '@/components/common/SkeletonRows';
import Empty from '@/components/custom/Empty';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllAttributeValuesQuery, useGetSetupObjectQuery, usePostSetupObjectMutation } from '@/redux/actions';
import { useGetAllSetupObjectsQuery } from '@/redux/actions/setupAPI';
import { IPriceDimension, IPriceListItem, IPriceMatrix } from '@/types/setup';

import MatrixCollapseItem from './MatrixCollapseItem';
import MatrixModal from './MatrixModal';
import { MinimalMatrixModal } from './MinimalMatrixModal';

export type MatrixCollapseProps = {
  priceListItem: IPriceListItem;
  minimalMatrix?: boolean;
};

const MatrixCollapse: React.FC<MatrixCollapseProps> = ({ priceListItem, minimalMatrix }) => {
  // STATES
  const [matrices, setMatrices] = React.useState<(IPriceMatrix & { dimensions: IPriceDimension[] })[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [openMatrixModal, setOpenMatrixModal] = React.useState(false);

  // QUERIES
  const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const matricesQuery = useGetSetupObjectQuery({
    pathName: `${ApiPathNames.Setup.rateMatrix_by_PLI}/${priceListItem.id}`
  });
  const allAttributeValuesQuery = useGetAllAttributeValuesQuery({});
  const allAttrGrpTemplatesQuery = useGetAllSetupObjectsQuery({
    pathName: ApiPathNames.Setup.groupTemplate_by_type_ag
  });
  const groupsByProductTemplateIdQuery = useGetSetupObjectQuery({
    pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${priceListItem.productId}`
  });
  const [getDimsByIds] = usePostSetupObjectMutation();

  // EFFECTS
  React.useEffect(() => {
    (async () => {
      if (matricesQuery.data) {
        setIsLoading(true);
        const matrices: IPriceMatrix[] = matricesQuery.data;
        const dimensionIds = uniq(flatMap(matrices, (matrix: IPriceMatrix) => matrix.dimensionIds));
        let dimensions: IPriceDimension[] = [];
        if (!isEmpty(dimensionIds)) {
          const { data: _dimensions }: any = await getDimsByIds({
            pathName: ApiPathNames.Setup.dimensions_by_ids,
            payload: dimensionIds
          });
          dimensions = [..._dimensions];
        }
        const mappedMatrices = map(matrices, (matrix) => ({ ...matrix, dimensions }));

        setMatrices(mappedMatrices);
        setIsLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matricesQuery]);

  // METHODS
  const onAddMatrix = (e: React.MouseEvent<HTMLElement, MouseEvent>) => {
    e.stopPropagation();
    setOpenMatrixModal(true);
  };
  const onCloseMatrixModal = () => {
    // matricesQuery.refetch();
    setOpenMatrixModal(false);
  };

  if (matricesQuery.isFetching || isLoading) return <SkeletonRows />;
  return (
    <React.Fragment>
      {openMatrixModal && !minimalMatrix && <MatrixModal priceListItem={priceListItem} onClose={onCloseMatrixModal} />}
      {openMatrixModal && minimalMatrix && (
        <MinimalMatrixModal
          onCancel={onCloseMatrixModal}
          onRefetch={matricesQuery.refetch}
          priceListItem={priceListItem}
        />
      )}

      <Flex className="items-center justify-between mb-3">
        <Title>Matrices</Title>
        <Button icon={<PlusOutlined />} type="text" onClick={onAddMatrix}>
          Add Matrix
        </Button>
      </Flex>

      <div style={{ height: 'calc(100% - 40px)', overflow: 'auto' }}>
        {isEmpty(matrices) && <Empty />}
        {matrices.map((matrix) => (
          <MatrixCollapseItem
            key={matrix.id}
            {...{ matrix, priceListItem }}
            allAGTemplates={allAttrGrpTemplatesQuery.data ?? []}
            priceUoMOptions={allUoMsQuery.data ?? []}
            allAttributeValues={allAttributeValuesQuery.data ?? []}
            associatedAGTemplates={map(groupsByProductTemplateIdQuery.data?.attributeGroups, (ag) => ({
              ...ag,
              ...find(allAttrGrpTemplatesQuery.data, (e) => e.id == ag.groupTemplateId)
            }))}
          />
        ))}
      </div>
    </React.Fragment>
  );
};

export default MatrixCollapse;
