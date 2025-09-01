import React from 'react';

import {
  FileExcelOutlined,
  FileGifOutlined,
  FileImageOutlined,
  FileJpgOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  LoadingOutlined
} from '@ant-design/icons';

export const fileIcon: { [key: string]: React.ReactNode } = {
  csv: <FileExcelOutlined style={{ fontSize: 24, color: '#52C41A' }} />,
  xls: <FileExcelOutlined style={{ fontSize: 24, color: '#52C41A' }} />,
  xlsx: <FileExcelOutlined style={{ fontSize: 24, color: '#52C41A' }} />,
  xlsm: <FileExcelOutlined style={{ fontSize: 24, color: '#52C41A' }} />,
  xlsb: <FileExcelOutlined style={{ fontSize: 24, color: '#52C41A' }} />,
  DOC: <FileWordOutlined style={{ fontSize: 24, color: '#6161FF' }} />,
  docx: <FileWordOutlined style={{ fontSize: 24, color: '#6161FF' }} />,
  pdf: <FilePdfOutlined style={{ fontSize: 24, color: 'inherit' }} />,
  gif: <FileGifOutlined style={{ fontSize: 24, color: '#00C5BD' }} />,
  jpeg: <FileJpgOutlined style={{ fontSize: 24, color: '#00C5BD' }} />,
  image: <FileImageOutlined style={{ fontSize: 24, color: '#00C5BD' }} />,
  inprogress: <LoadingOutlined style={{ fontSize: 14, color: '#6161FF' }} />
};

export const welcomeQuestions = [
  'Show me how to upload the data?',
  'Give me whole data',
  'What is the data about?',
  "Got any creative ideas for a 10  years old's birthday?",
  'Explain quantum computing in simple terms',
  'May occasionally produce harmful instructions or biases content'
];
