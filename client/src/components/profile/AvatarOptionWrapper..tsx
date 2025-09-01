import styled from 'styled-components';

const AvatarOptionWrapper = styled.div<{ $active?: boolean }>`
  border: 4px solid ${(props) => (props.$active ? props.theme.antd.colorPrimary : 'transparent')};
  border-radius: 9999px;
  position: relative;
  cursor: pointer;

  & > div:first-child {
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
  }
  & > div:last-child {
    border-bottom-left-radius: 8px;
    border-bottom-right-radius: 8px;
  }

  &::before {
    content: '✔';
    position: absolute;
    bottom: -2px;
    right: -2px;
    display: ${(props) => (props.$active ? 'flex' : 'none')};
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 9999px;
    color: #fff;
    background-color: ${(props) => props.theme.antd.colorSuccessHover};
    border: 2px solid ${(props) => props.theme.antd.colorBgBase};
  }
`;

export default AvatarOptionWrapper;
