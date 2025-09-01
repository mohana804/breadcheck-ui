import React from 'react';

import { Flex } from 'antd';

import { IQPilotItem, QPilotItemType } from '@/types/qPilot';

import QPilotItemList from './QPilotItemList';
import { SearchBox } from '../custom/Input';

type Props = {
  // pdfUrl: string;
  // agentKey: string;
  loading?: boolean;
  history: IQPilotItem[];
  selectedConversation?: IQPilotItem;
  onHistoryAction: (action: string, item: IQPilotItem) => any; //eslint-disable-line
};

const QPilotSidebar: React.FC<Props> = ({
  // pdfUrl,
  // agentKey,
  onHistoryAction,
  history,
  loading,
  selectedConversation
}) => {
  return (
    <Flex vertical className="overflow-hide pr-3" style={{ height: 'calc(100% - 112px)' }}>
      {/* {agentKey === 'askPdf' ? (
        <QPilotItemPdf pdfUrl={pdfUrl} />
      ) : (
        <> */}
      <SearchBox size="large" placeholder="Search Message" className="mb-4" />
      <QPilotItemList
        loading={loading}
        type={QPilotItemType.History}
        selectedId={selectedConversation?.id}
        items={history}
        onAction={onHistoryAction}
        showFAQs // Add prop to enable FAQ rendering
      />
      {/* </>
      )} */}
    </Flex>
  );
};

export default QPilotSidebar;
