import React, { useEffect, useState } from 'react';

import { CaretDownFilled } from '@ant-design/icons';
import { Flex, Tree, TreeDataNode } from 'antd';
import { each, find, map } from 'lodash';
import styled from 'styled-components';

import { Text } from '@/components/custom/Typography';
import { useGetTimeLocationRecipeAssociationByRecipeIdQuery } from '@/redux/actions';
import { IMDRecipeAssociation, IMDTimeLocationAssociation } from '@/types/cpq/multiDimension';
import { IPriceRecipe } from '@/types/setup';

import { getLocationName } from './helper';

const StyledAntdTree = styled(Tree)`
  background: ${(props) => props.theme.antd.colorBgBase};
  font-size: 16px;

  .ant-tree-treenode {
    gap: 8px;
  }

  .ant-tree-checkbox {
    margin-top: 2px;
  }
  .ant-tree-checkbox-inner {
    width: 16px !important;
    height: 16px !important;
  }
`;

type Props = {
  recipe: IPriceRecipe;
  timeLocationAssocs: IMDTimeLocationAssociation[];
  TLRecipeAssociations: Record<string, any[]>;
  setTLRecipeAssociations: React.Dispatch<React.SetStateAction<Record<string, any[]>>>;
};

const DefinePriceRepriceDetail: React.FC<Props> = ({ recipe, timeLocationAssocs, setTLRecipeAssociations }) => {
  const [treeData, setTreeData] = useState<TreeDataNode[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const { data: allTLRAssocs, refetch } = useGetTimeLocationRecipeAssociationByRecipeIdQuery(recipe.id);

  useEffect(() => {
    if (allTLRAssocs) refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setTreeData(
      map(timeLocationAssocs, (tlAssoc) => ({
        title: tlAssoc.name,
        key: tlAssoc.id as string,
        children: map(tlAssoc.timeandlocation.locationDimensions, (location) => ({
          title: location.custom || getLocationName(location),
          key: `${tlAssoc.id}_${location.id}`
        }))
      }))
    );
  }, [timeLocationAssocs]);

  useEffect(() => {
    if (allTLRAssocs) {
      // console.log({ allTLRAssocs });
      each(allTLRAssocs, (tlr) =>
        setSelectedKeys((prev) => [...prev, ...map(tlr.locationIds, (id) => `${tlr.tlDimensionId}_${id}`)])
      );
      setTLRecipeAssociations((prev) => ({ ...prev, [recipe.id]: [...allTLRAssocs] }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allTLRAssocs, recipe]);

  const onCheck = (checkedKeysValue: any) => {
    const tlAssocMapLocations: Record<string, string[]> = {};
    setSelectedKeys(checkedKeysValue);
    each(
      checkedKeysValue.filter((key: string) => key.includes('_')),
      (key) => {
        const [tlAssocId, locationId] = key.split('_');
        tlAssocMapLocations[tlAssocId] = [...(tlAssocMapLocations[tlAssocId] || []), locationId];
      }
    );

    setTLRecipeAssociations((prev) => {
      const selectedTLAssociations: any[] = [];
      each(tlAssocMapLocations, (locationIds, tlId) => {
        const foundTL = find(timeLocationAssocs, (tl) => tl.id === tlId) as IMDTimeLocationAssociation;
        const foundTLR = find(allTLRAssocs, (tlr: IMDRecipeAssociation) => tlr.tlDimensionId === tlId);
        selectedTLAssociations.push({
          ...foundTLR,
          tlDimensionName: foundTL.name,
          tlDimensionId: foundTL.id,
          locationIds,
          recipeId: recipe.id
        });
      });

      return { ...prev, [recipe.id]: selectedTLAssociations };
    });
  };

  return (
    <Flex vertical className="px-5 py-3 h-full">
      <Text className="text-neutral-500 mb-3">Select created Dimensions</Text>

      <div style={{ height: 'calc(100% - 36px)', overflow: 'auto' }}>
        <StyledAntdTree
          showLine
          checkable
          onCheck={onCheck}
          treeData={treeData}
          checkedKeys={selectedKeys}
          switcherIcon={<CaretDownFilled />}
          autoExpandParent
        />
      </div>
    </Flex>
  );
};

export default DefinePriceRepriceDetail;
