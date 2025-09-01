import React from 'react';

import { Flex, theme, Tree, TreeDataNode } from 'antd';
import styled from 'styled-components';

import { Text } from '@/components/custom/Typography';
import { IProductBundleItem } from '@/types/setup';

const ItemContainer = styled('div')`
  border: 1px solid #bbbbff;
  background: ${(props) => props.theme.antd?.colorBgElevated};
  padding: 16px;
`;

type Props = {
  data: IProductBundleItem;
  searchText?: string;
};

const ProductBundleItem: React.FC<Props> = ({ data, searchText }) => {
  const { token } = theme.useToken();

  const treeData: TreeDataNode[] = data['Options'].map((option, idx) => ({
    title: idx,
    key: idx,
    children: [
      {
        title: <CustomRow searchText={searchText} txtLabel={'Option Name'} txtValue={option['Option Name']} />,
        key: `${idx}-0`
      },
      {
        title: (
          <CustomRow
            searchText={searchText}
            txtLabel={'Option External Reference'}
            txtValue={option['Option External Reference']}
          />
        ),
        key: `${idx}-1`
      }
    ]
  }));

  return (
    <ItemContainer>
      <CustomRow txtLabel={'External Reference:'} txtValue={data['External Reference']} />
      <CustomRow txtLabel={'Options:'} />
      <Tree
        showLine={true}
        defaultExpandAll={true}
        treeData={treeData}
        style={{ backgroundColor: token.colorBgElevated }}
      />
    </ItemContainer>
  );
};

const CustomRow = ({
  txtLabel,
  txtValue,
  searchText
}: {
  txtLabel: string;
  txtValue?: string;
  searchText?: string;
}) => {
  const { token } = theme.useToken();

  const highlightMatch = (text: string | undefined) => {
    if (!text) return '';
    if (!searchText) return text;

    const regex = new RegExp(`(${searchText})`, 'gi');
    return text.replace(regex, '<span style="background-color: #FFCA00A6;">$1</span>');
  };

  return (
    <Flex className="w-full">
      <Text className="mr-4" style={{ color: token.colorSuccessText, fontSize: '12px', fontWeight: 500 }}>
        <span dangerouslySetInnerHTML={{ __html: highlightMatch(txtLabel) }} />
      </Text>
      <Text style={{ color: token?.colorErrorText, fontSize: '12px', fontWeight: 500 }}>
        <span dangerouslySetInnerHTML={{ __html: highlightMatch(txtValue) }} />
      </Text>
    </Flex>
  );
};

export default ProductBundleItem;
