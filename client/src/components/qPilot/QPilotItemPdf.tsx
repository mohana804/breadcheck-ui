import React from 'react';

import { Flex } from 'antd';
import { isEmpty } from 'lodash';

import { Text } from '../custom/Typography';
import PdfViewer from '../pdf/PdfViewer';

type Props = {
  pdfUrl: string;
};

const QPilotItemPdf: React.FC<Props> = ({ pdfUrl }) => {
  return (
    <Flex vertical gap={4} className={'h-full w-full'}>
      <div style={{ height: '100%' }} className="overflow-auto">
        {isEmpty(pdfUrl) ? (
          <Text level={2} style={{ marginRight: 8 }}>
            PDF preview will be shown here
          </Text>
        ) : (
          <PdfViewer pdfUrl={pdfUrl} highlightTexts={[]} />
        )}
      </div>
    </Flex>
  );
};

export default QPilotItemPdf;
