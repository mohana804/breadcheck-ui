import React from 'react';

import { AutoComplete as AntAutoComplete, AutoCompleteProps } from 'antd';
import styled from 'styled-components';

import { inputDefaultShadow } from '../../theme/shadows';

const StyledAutoComplete = styled(AntAutoComplete)`
  .ant-select-selector {
    padding: 0 12px !important;
    box-shadow: ${inputDefaultShadow};
  }
`;

const AutoComplete: React.FC<AutoCompleteProps> = ({ ...props }) => {
  return <StyledAutoComplete {...props} />;
};

export default AutoComplete;
