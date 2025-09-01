import React from 'react';

import { FileExcelFilled, FilePdfFilled, FilePptFilled, FileWordFilled } from '@ant-design/icons';
import { Button, Flex, theme } from 'antd';

import { IQPilotItem } from '@/types/qPilot';

import { Text } from '../custom/Typography';

type Props = {
  pinnedFiles: IQPilotItem[];
};

const PinnedAttachments: React.FC<Props> = ({ pinnedFiles }) => {
  const { token }: any = theme.useToken();

  const renderIcon = (fileType: string | undefined) => {
    switch (fileType) {
      case 'DOC':
        return { icon: <FileWordFilled />, color: token.colorPrimaryText };
      case 'csv':
      case 'xls':
      case 'xlsx':
      case 'xlsm':
      case 'xlsb':
        return { icon: <FileExcelFilled />, color: token.colorSuccess };
      case 'pdf':
        return { icon: <FilePdfFilled />, color: token.colorError };
      default:
        return { icon: <FilePptFilled />, color: token.orange };
    }
  };

  return (
    <Flex gap={8} className="px-3 py-2">
      {pinnedFiles.map((item) => (
        <Button
          key={item.id}
          type="text"
          className="px-1"
          icon={renderIcon(item.file?.type).icon}
          style={{ color: renderIcon(item.file?.type).color }}
        >
          <Text level={1} style={{ color: token.colorTextDescription }}>
            {item.file?.name}
          </Text>
        </Button>
      ))}
    </Flex>
  );
};

export default PinnedAttachments;
