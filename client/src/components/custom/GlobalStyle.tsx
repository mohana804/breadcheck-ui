import { createGlobalStyle } from 'styled-components';

const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    // transition: 0.3s;
  }

  body {
    font-family: sans-serif;
  }
`;

export default GlobalStyle;
