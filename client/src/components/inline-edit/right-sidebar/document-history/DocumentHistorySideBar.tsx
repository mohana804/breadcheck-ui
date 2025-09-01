import React from 'react';

import { MoreOutlined, LeftOutlined } from '@ant-design/icons';
import { Typography, Dropdown, Tooltip, Modal, Button } from 'antd';
import styled from 'styled-components';

import { convertDateToReadableFormatWithTime } from '@/utils/dateUtils';

import { runWithoutTracking } from '../../utils/trackChangesUtils';

const { Title } = Typography;

const SidebarContainer = styled.div`
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f7f9fb;
`;

const HeaderSection = styled.div`
  padding: 16px 18px 8px 18px;
  background: #fff;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
`;

const StyledTitle = styled(Title)`
  &.ant-typography {
    margin-left: 6px;
    font-size: 17px;
    color: #222;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
`;

const ContentSection = styled.div`
  flex: 1;
  overflow: auto;
  padding: 12px 10px 10px 10px;
  background: #f7f9fb;
`;

const PanelContainer = styled.div`
  position: relative;
  background: #fff;
  border-radius: 10px;
  margin-bottom: 10px;
  border: 1px solid #f0f0f0;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.04);
  padding: 18px 18px 18px 18px;
  min-height: 60px;
`;

const PanelHeader = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #222;
  letter-spacing: 0.2px;
  line-height: 1.2;
  font-size: 16px;
  cursor: pointer;
`;

const MoreButton = styled.div`
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 10;
  cursor: pointer;
  font-size: 16px;
  color: #888;
  padding: 2px;
`;

interface DocumentHistorySideBarProps {
  documentHistory?: any[];
  editor?: any;
  isTracking?: boolean;
  setIsTracking?: (value: boolean) => void; //eslint-disable-line
  onRestoreVersion?: (html: string) => void; //eslint-disable-line
  originalPayload?: any;
  currentPayload?: any;
  onBack?: () => void;
  onSave?: () => void;
}

const DocumentHistorySideBar: React.FC<DocumentHistorySideBarProps> = ({
  documentHistory = [],
  editor,
  isTracking,
  setIsTracking,
  onRestoreVersion,
  originalPayload,
  currentPayload,
  onBack,
  onSave
}) => {
  const handlePanelClick = (html: string) => {
    if (editor) {
      runWithoutTracking(editor, !!isTracking, setIsTracking ?? (() => {}), () => {
        editor.commands.setContent(html);
      });
    }
  };

  const showRestoreConfirm = (html: string) => {
    Modal.confirm({
      title: 'Restore this version?',
      content: 'Are you sure you want to restore this version?',
      okText: 'Yes',
      cancelText: 'No',
      onOk: async () => {
        onRestoreVersion?.(html);
        await onSave?.();
      }
    });
  };

  // Determine which items to show
  const itemsToShowRaw =
    !documentHistory || documentHistory.length === 0
      ? [currentPayload, originalPayload].filter(Boolean)
      : [currentPayload, ...documentHistory].filter(Boolean);

  const itemsToShow = itemsToShowRaw.sort((a, b) => {
    const aTime = Number(a?.clauses?.[0]?.editTimeStamp ?? a?.clauses?.[0]?.editTimestamp ?? 0);
    const bTime = Number(b?.clauses?.[0]?.editTimeStamp ?? b?.clauses?.[0]?.editTimestamp ?? 0);
    return bTime - aTime;
  });

  const panels = itemsToShow.map((item, idx) => {
    let displayDate = 'No date';
    if (item?.clauses && item.clauses.length > 0 && (item.clauses[0].editTimeStamp || item.clauses[0].editTimestamp)) {
      const timeStamp = item.clauses[0].editTimeStamp || item.clauses[0].editTimestamp;
      displayDate = convertDateToReadableFormatWithTime(new Date(Number(timeStamp)));
    }

    const menuItems = [
      {
        key: 'restore',
        label: <span onClick={() => showRestoreConfirm(item.htmlText)}>Restore to this version</span>
      }
    ];

    return (
      <PanelContainer key={displayDate + idx}>
        <Tooltip title="Click to preview this version">
          <PanelHeader onClick={() => handlePanelClick(item.htmlText)}>
            <span>{displayDate}</span>
          </PanelHeader>
        </Tooltip>
        <Dropdown menu={{ items: menuItems }} trigger={['click']} placement="bottomRight">
          <MoreButton>
            <MoreOutlined />
          </MoreButton>
        </Dropdown>
      </PanelContainer>
    );
  });

  return (
    <SidebarContainer>
      <HeaderSection>
        <Button size="small" icon={<LeftOutlined />} onClick={onBack} />
        <StyledTitle level={5}>Document History</StyledTitle>
      </HeaderSection>
      <ContentSection>{panels}</ContentSection>
    </SidebarContainer>
  );
};

export default DocumentHistorySideBar;
