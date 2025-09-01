'use client';

import React, { useState } from 'react';

import { AppstoreOutlined, ControlOutlined, MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons';
import { Anchor, Button, Collapse, ConfigProvider, Flex, Tooltip, theme } from 'antd';
import Image from 'next/image';
import styled from 'styled-components';

import useAppDispatch from '@/hooks/useAppDispatch';
import { setIsOpenRasaModal, setWorkshopTab } from '@/redux/silces/workshop/workshopSlice';
import { dropdownSidebarConfig } from '@/theme/navigation';

import { SearchBox } from '../custom/Input';
import { Text } from '../custom/Typography';

// Exact same styling as Sidebar.tsx
const Wrapper = styled(Flex)`
  height: 100%;
  padding: 16px 8px;
  background: ${(props) => props.theme.antd.colorSidebar};
`;

const ItemsWrapper = styled(Flex)`
  flex: 1;
`;

// Exact same StyledBtn as Sidebar.tsx
const StyledBtn = styled(Button)`
  width: 32px !important;
  height: 32px !important;
  padding: 4px 8px !important;
  border-radius: 6px;
  border: ${(props) => props.theme.antd.colorBorderBotChat};
  background: ${(props) => (props.type !== 'primary' ? props.theme.antd.colorBackgroundBotChat : null)};
  color: ${(props) => (props.type !== 'primary' ? props.theme.antd.colorTextBase : null)};
  padding-inline: revert !important;
`;

const StyledCollapse = styled(Collapse)`
  background: transparent;
  .ant-collapse-header {
    background: ${(props) => props.theme.antd.colorPrimaryBg};
  }
  .ant-collapse-content {
    background: transparent;
  }
`;

const StyledAnchor = styled(Anchor)`
  .ant-anchor-link-title {
    fontsize: 16px;
  }
`;

const WorkshopSidebar: React.FC<{}> = () => {
  const { token }: any = theme.useToken();
  const dispatch = useAppDispatch();
  const [expand, setExpand] = useState(false);

  const onSearchInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event?.target?.value;
    console.log(value);
  };

  const onShowRasaModal = () => {
    dispatch(setIsOpenRasaModal(true));
  };

  const handleChangeTab = (tab: string) => {
    if (tab) dispatch(setWorkshopTab(tab));
  };

  return (
    <ConfigProvider theme={{ components: { Dropdown: dropdownSidebarConfig } }}>
      <Wrapper vertical align="center" gap="large" style={{ borderRadius: 8 }}>
        {/* Exact same toggle button styling as Sidebar.tsx */}
        <StyledBtn
          size="small"
          shape="default"
          icon={expand ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
          className={expand ? 'absolute top-1 right-1 icon-expand p-4 rounded-lg' : 'icon-expand p-4 rounded-lg'}
          onClick={() => setExpand(!expand)}
        />

        {/* Content area - matching Sidebar structure */}
        <div className="h-full overflow-auto">
          <ItemsWrapper vertical gap="small">
            {expand ? (
              // Expanded view
              <>
                <div className="mt-8">
                  {' '}
                  {/* Add margin-top to push searchbox down */}
                  <SearchBox
                    size="large"
                    onChange={(event) => onSearchInputChange(event)}
                    placeholder="Search something..."
                  />
                </div>
                <StyledCollapse
                  collapsible="header"
                  defaultActiveKey={['function1']}
                  expandIconPosition="end"
                  key="function"
                  items={[
                    {
                      key: 'function1',
                      label: (
                        <Flex gap={8}>
                          <AppstoreOutlined style={{ fontSize: 16, color: token.colorTextBase }} />
                          <Text>Function</Text>
                        </Flex>
                      ),
                      children: (
                        <StyledAnchor
                          onChange={handleChangeTab}
                          className="text-base"
                          items={[
                            {
                              key: 'workspace',
                              href: '#workspace',
                              title: 'Workspace'
                            },
                            {
                              key: 'overview',
                              href: '#overview',
                              title: 'Dashboard'
                            },
                            {
                              key: 'contract',
                              href: '#contract',
                              title: 'Contracts'
                            }
                          ]}
                        />
                      )
                    }
                  ]}
                />
                <StyledCollapse
                  collapsible="header"
                  defaultActiveKey={['setup1']}
                  expandIconPosition="end"
                  key="setup"
                  items={[
                    {
                      key: 'setup1',
                      label: (
                        <Flex gap={8}>
                          <ControlOutlined style={{ fontSize: 16, color: token.colorTextBase }} />
                          <Text>Setup</Text>
                        </Flex>
                      ),
                      children: (
                        <StyledAnchor
                          onChange={handleChangeTab}
                          items={[
                            {
                              key: 'clause-management',
                              href: '#clause-management',
                              title: 'Clause Management'
                            },
                            {
                              key: 'e-signature-integration',
                              href: '#e-signature-integration',
                              title: 'E-Signature Integration'
                            },
                            {
                              key: 'templates',
                              href: '#templates',
                              title: 'Templates'
                            }
                          ]}
                        />
                      )
                    }
                  ]}
                />
              </>
            ) : (
              // Collapsed view - icon only buttons
              <>
                <Tooltip title="Function" placement="right">
                  <StyledBtn
                    size="small"
                    shape="default"
                    icon={<AppstoreOutlined />}
                    onClick={() => dispatch(setWorkshopTab('workspace'))}
                  />
                </Tooltip>
                <Tooltip title="Setup" placement="right">
                  <StyledBtn
                    size="small"
                    shape="default"
                    icon={<ControlOutlined />}
                    onClick={() => dispatch(setWorkshopTab('clause-management'))}
                  />
                </Tooltip>
              </>
            )}
          </ItemsWrapper>
        </div>

        {/* Sidebar Footer - matching Sidebar structure */}
        <Flex vertical gap="large" align="center">
          {expand ? (
            <Flex gap={8} className="w-full px-3" align="center" justify="center">
              <Image
                alt="rasa-btn"
                src={'/icons/rasa-btn.svg'}
                width={250} /* Increased from 220 to 250 */
                height={180} /* Increased from 120 to 180 */
                className="cursor-pointer"
                onClick={onShowRasaModal}
                style={{
                  transition: 'transform 0.2s ease'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              />
            </Flex>
          ) : (
            <Tooltip title="Rasa" placement="right">
              <Image
                alt="rasa-btn"
                src={'/icons/rasa-btn.svg'}
                width={40}
                height={40}
                className="cursor-pointer"
                onClick={onShowRasaModal}
                style={{
                  transition: 'transform 0.2s ease'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              />
            </Tooltip>
          )}
        </Flex>
      </Wrapper>
    </ConfigProvider>
  );
};

export default WorkshopSidebar;
