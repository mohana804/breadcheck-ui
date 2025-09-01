import React, { useState, useRef, useEffect, useReducer } from 'react';

import { CloseOutlined, SearchOutlined, EyeInvisibleOutlined, HistoryOutlined } from '@ant-design/icons';
import { Editor } from '@tiptap/react';
import { Button, Input, Popover, Tooltip } from 'antd';
import styled from 'styled-components';

import { TabGroup } from './TabGroup';
import { getTabsConfig } from './tabs-config';

import './toolbar-editor.scss';

const ToolbarContainer = styled.div`
  position: sticky;
  top: 0;
  z-index: 100;
  background: ${({ theme }) => theme.antd.colorBgContainer};
  border-bottom: 1px solid ${({ theme }) => theme.antd.colorBorder};
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 3px;
`;

const ActionIcon = styled.span<{ color?: string; disabled?: boolean }>`
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
  font-size: 22px;
  color: ${({ color, disabled, theme }) => (disabled ? '#ccc' : color || theme.antd.colorPrimary)};
  transition: color 0.2s;
  display: inline-flex;
  align-items: center;
`;

const TitleBar = styled.div`
  width: 100%;
  padding: 2px 10px;
  font-size: 17px;
  font-weight: 600;
  background: ${({ theme }) => theme.antd.colorBgContainer};
  color: ${({ theme }) => theme.antd.colorText};
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 1px 0 0 ${({ theme }) => theme.antd.colorBorder};
`;

const MainTabsHeader = styled.div`
  display: flex;
  align-items: center;
  background: #f3f2f1;
  border-bottom: 1px solid ${({ theme }) => theme.antd.colorBorder};
  padding: 0 12px;
  min-height: 40px;
  overflow-x: auto;

  @media (max-width: 768px) {
    padding: 0 8px;
  }
`;

const Tab = styled.button<{ isActive: boolean }>`
  padding: 8px 16px;
  border: none;
  background: ${({ isActive }) => (isActive ? '#ffffff' : 'transparent')};
  color: ${({ theme }) => theme.antd.colorText};
  font-size: 13px;
  font-weight: ${({ isActive }) => (isActive ? '600' : '400')};
  cursor: pointer;
  border-radius: 4px 4px 0 0;
  position: relative;
  transition: all 0.2s ease;
  white-space: nowrap;
  flex-shrink: 0;

  &:hover {
    background: ${({ isActive }) => (isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.8)')};
  }

  ${({ isActive, theme }) =>
    isActive &&
    `
    border-bottom: 2px solid ${theme.antd.colorPrimary};
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  `}

  @media (max-width: 768px) {
    padding: 6px 12px;
    font-size: 12px;
  }
`;

const TabContent = styled.div`
  display: flex;
  align-items: stretch;
  padding: 4px 10px;
  min-height: 70px;
  overflow-x: auto;
  background: #ffffff;
  border: 1px solid #e1dfdd;
  border-top: none;
  @media (max-width: 768px) {
    padding: 6px 8px;
    min-height: 100px;
  }
  @media (max-width: 576px) {
    min-height: 80px;
  }
`;

const SearchContainer = styled.div`
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  padding: 4px 8px;

  @media (max-width: 768px) {
    gap: 4px;
    padding: 3px 6px;
  }
`;

const StyledInput = styled(Input)`
  width: 200px;
  border-radius: 3px;
  font-size: 13px;
  color: ${({ theme }) => theme.antd.colorText};
  border: 1px solid #d1d1d1;
  background: #ffffff;
  transition: all 0.2s ease;

  &:focus {
    border-color: ${({ theme }) => theme.antd.colorPrimary};
    box-shadow: 0 0 0 2px ${({ theme }) => theme.antd.colorPrimary}20;
  }

  &:hover {
    border-color: #b3b3b3;
  }

  @media (max-width: 1200px) {
    width: 160px;
  }

  @media (max-width: 992px) {
    width: 120px;
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

interface ToolbarProps {
  editor: Editor | null;
  editMode?: 'online-edit' | 'normal';
  trackingState: { isTracking: boolean; setIsTracking: (v: boolean) => void }; //eslint-disable-line
  toggleTracking: () => void;
  setLink: () => void;
  leftSidebar: any;
  setLeftSidebar: any;
  rightSidebar: { open: boolean; tab: 'track-changes' | 'comments' | 'clause-history' | 'document-history' | null };
  openRightSidebarTab: (tab: 'track-changes' | 'comments' | 'clause-history' | 'document-history' | null) => void; //eslint-disable-line
  settingsTrackChanges: React.ReactNode;
  searchTerm: string;
  setSearchTerm: (term: string) => void; //eslint-disable-line
  handleSearchKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void; //eslint-disable-line
  title?: React.ReactNode;
  toolbarHeaderActions?: () => React.ReactNode;
  onClose: () => void;
  previewMode?: boolean;
  togglePreview?: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  editor,
  editMode,
  trackingState,
  toggleTracking,
  setLink,
  leftSidebar,
  setLeftSidebar,
  rightSidebar,
  openRightSidebarTab,
  settingsTrackChanges,
  searchTerm,
  setSearchTerm,
  handleSearchKeyDown,
  title,
  toolbarHeaderActions,
  onClose,
  previewMode,
  togglePreview
}) => {
  const searchInputRef = useRef<any>(null);
  const { isTracking, setIsTracking } = trackingState;
  const [activeTab, setActiveTab] = useState('home');
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [, forceUpdate] = useReducer((x) => x + 1, 0);

  useEffect(() => {
    if (!editor) return;
    editor.on('selectionUpdate', forceUpdate);
    editor.on('transaction', forceUpdate);
    return () => {
      editor.off('selectionUpdate', forceUpdate);
      editor.off('transaction', forceUpdate);
    };
  }, [editor]);

  if (!editor) return null;

  const tabsConfig = getTabsConfig(
    toggleTracking,
    setLink,
    editMode,
    isTracking,
    setIsTracking,
    openRightSidebarTab,
    setLeftSidebar,
    leftSidebar
  );

  const currentTab = tabsConfig.find((tab) => tab.id === activeTab);
  return (
    <ToolbarContainer className="toolbar-editor">
      <TitleBar>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', color: '#6161ff' }}>{title}</div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {previewMode ? (
            <Tooltip title="Exit Preview">
              <ActionIcon color="#1677ff" onClick={togglePreview}>
                <EyeInvisibleOutlined />
              </ActionIcon>
            </Tooltip>
          ) : (
            toolbarHeaderActions && toolbarHeaderActions()
          )}
        </div>
        <Button shape="circle" icon={<CloseOutlined />} size="large" onClick={onClose}></Button>
      </TitleBar>
      {!previewMode && (
        <MainTabsHeader>
          {tabsConfig.map((tab) => (
            <Tab key={tab.id} isActive={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}>
              {tab.label}
            </Tab>
          ))}

          <SearchContainer>
            <Tooltip title="Document History">
              <HistoryOutlined
                style={{ fontSize: 18, color: '#888', cursor: 'pointer', marginRight: 8 }}
                onClick={() => {
                  if (rightSidebar.open && rightSidebar.tab === 'document-history') {
                    openRightSidebarTab(null);
                  } else {
                    openRightSidebarTab('document-history');
                  }
                }}
              />
            </Tooltip>
            {rightSidebar.open && leftSidebar.open ? (
              <Popover
                open={showSearchInput}
                onOpenChange={(open) => setShowSearchInput(open)}
                content={
                  <StyledInput
                    ref={searchInputRef}
                    autoFocus
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      document.body.classList.remove('clause-search');
                    }}
                    onKeyDown={handleSearchKeyDown}
                    onBlur={() => setShowSearchInput(false)}
                    style={{ width: 200 }}
                    allowClear
                  />
                }
                trigger="click"
                placement="bottomRight"
                destroyOnHidden
                arrow={false}
                styles={{ root: { padding: 0 } }}
                afterOpenChange={(open) => {
                  if (open) {
                    setTimeout(() => searchInputRef.current?.focus(), 100);
                  }
                }}
              >
                <SearchOutlined
                  style={{ fontSize: 18, color: '#888', cursor: 'pointer' }}
                  onClick={() => setShowSearchInput(true)}
                />
              </Popover>
            ) : (
              <StyledInput
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                allowClear
              />
            )}
          </SearchContainer>
        </MainTabsHeader>
      )}

      {!previewMode && (
        <TabContent>
          {currentTab?.groups
            .filter((group) => !group.hidden)
            .map((group) => (
              <TabGroup
                key={group.id}
                group={group}
                editor={editor}
                isTracking={isTracking}
                settingsTrackChanges={settingsTrackChanges}
              />
            ))}
        </TabContent>
      )}
    </ToolbarContainer>
  );
};
