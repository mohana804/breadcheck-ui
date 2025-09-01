import { Divider } from 'antd';
import styled from 'styled-components';

const TitleDivider = styled(Divider)`
  height: 24px;
  border-width: 2px;
  margin-inline: 18px;
  color: ${(props) => props.theme.antd.colorPrimary};
  border-color: ${(props) => props.theme.antd.colorPrimary};
`;

export default TitleDivider;
