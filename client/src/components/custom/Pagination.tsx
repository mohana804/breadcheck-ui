import React from 'react';

import { PaginationProps, Pagination as AntPagination } from 'antd';
import styled from 'styled-components';

import { inputDefaultShadow } from '../../theme/shadows';

const StyledPagination = styled(AntPagination)`
  .ant-pagination-options-size-changer > .ant-select-selector,
  .ant-pagination-options-quick-jumper > input {
    box-shadow: ${inputDefaultShadow};
  }

  .ant-pagination-item {
    margin-inline: 4px !important;
  }
`;

const Pagination: React.FC<PaginationProps> = ({ ...props }) => {
  return <StyledPagination {...{ ...props, align: 'end' }} />;
};

export default Pagination;
