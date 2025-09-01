'use client';

import React from 'react';

import {
  CloseOutlined,
  ControlOutlined,
  DownOutlined,
  EyeOutlined,
  FolderOutlined,
  LayoutOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { Dropdown, Flex, Space, theme, Tooltip } from 'antd';
import { MenuProps } from 'antd/lib';
import { useDispatch } from 'react-redux';
import styled from 'styled-components';

import Logo from '@/components/common/Logo';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import { useUpsertDynamicLayoutMutation } from '@/redux/actions/dynamicAPI';
import {
  setIsNavigator,
  setIsPreview,
  setIsShowElements,
  setIsShowSettings
} from '@/redux/silces/dynamic/dynamicSlice';

import Button from '../custom/Button';

const Wrapper = styled('div')`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 8px 16px;
  background-color: transparent;
`;

const DynamicHeader: React.FC = () => {
  const dispatch = useDispatch();
  const { token }: any = theme.useToken();

  const isShowElements: any = useAppSelector((state) => state.dynamic.isShowElements);
  const isPreview: any = useAppSelector((state) => state.dynamic.isPreview);
  const isNavigator: any = useAppSelector((state) => state.dynamic.isNavigator);
  const isShowSettings: any = useAppSelector((state) => state.dynamic.isShowSettings);
  const dataDynamicLayout: any = useAppSelector((state) => state.dynamic.dataDynamicLayout);

  const [upsertDynamicLayout] = useUpsertDynamicLayoutMutation();

  const items: MenuProps['items'] = [
    {
      icon: <LayoutOutlined style={{ fontSize: 16 }} />,
      label: 'Save Draft',
      key: 'saveDraft'
    },
    {
      icon: <FolderOutlined style={{ fontSize: 16 }} />,
      label: 'Save as Template',
      key: 'saveTemplate'
    }
  ];

  const handleMenuClick: MenuProps['onClick'] = async (e) => {
    if (e.key === 'saveDraft') {
      const response: any = await upsertDynamicLayout({ ...dataDynamicLayout });
      dispatchResponseMessage({ response, entity: 'Dynamic Layout', name: response.data.name, type: 'save' });
    }
  };

  const menuProps = {
    items,
    onClick: handleMenuClick
  };

  const handleShowElements = () => {
    dispatch(setIsShowElements(!isShowElements));
  };

  const handlePreview = () => {
    dispatch(setIsPreview(!isPreview));
  };

  const handleNavigator = () => {
    dispatch(setIsNavigator(!isNavigator));
    if (isShowSettings) dispatch(setIsShowSettings(false));
  };

  const handleShowSettings = () => {
    dispatch(setIsShowSettings(!isShowSettings));
    if (isNavigator) dispatch(setIsNavigator(false));
  };
  return (
    <Wrapper>
      <Flex className="w-full" justify="space-between" align="center">
        <Flex gap={8} align="center">
          <Logo type="colors" />
          <Tooltip title={isShowElements ? 'Hide elements' : 'Show elements'}>
            <Button
              icon={
                isShowElements ? <CloseOutlined style={{ fontSize: 20 }} /> : <PlusOutlined style={{ fontSize: 20 }} />
              }
              type="primary"
              size="large"
              style={{ background: isShowElements ? token.colorPrimaryHover : token.colorPrimary }}
              onClick={handleShowElements}
            />
          </Tooltip>
          <Button type="primary" size="large">
            Edit with Steppers
          </Button>
          <Button type="default" size="large">
            Add New Step
          </Button>
        </Flex>
        <Flex className="px-[20px] py-[8px] rounded-[32px]" style={{ background: token.colorBackground }}>
          <Tooltip title="Preview">
            <Button
              icon={<EyeOutlined style={{ fontSize: 20, color: isPreview ? token.colorPrimary : token.colorText }} />}
              type="text"
              onClick={handlePreview}
            />
          </Tooltip>
          <Tooltip title="Navigator">
            <Button
              icon={
                <LayoutOutlined style={{ fontSize: 20, color: isNavigator ? token.colorPrimary : token.colorText }} />
              }
              type="text"
              onClick={handleNavigator}
            />
          </Tooltip>
          <Tooltip title="Settings">
            <Button
              icon={
                <ControlOutlined
                  style={{ fontSize: 20, color: isShowSettings ? token.colorPrimary : token.colorText }}
                />
              }
              type="text"
              onClick={handleShowSettings}
            />
          </Tooltip>
          <Dropdown menu={menuProps}>
            <Button type="primary">
              <Space>
                Public
                <DownOutlined />
              </Space>
            </Button>
          </Dropdown>
        </Flex>
      </Flex>
    </Wrapper>
  );
};

export default DynamicHeader;
