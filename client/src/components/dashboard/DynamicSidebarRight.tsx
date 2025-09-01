'use client';

import { useEffect, useState } from 'react';

import { CloseOutlined } from '@ant-design/icons';
import { Form as AntForm, ConfigProvider, Flex, theme } from 'antd';
import { useDispatch } from 'react-redux';
import styled from 'styled-components';

import useAppSelector from '@/hooks/useAppSelector';
import { setDataGeneral, setIsNavigator, setIsShowSettings } from '@/redux/silces/dynamic/dynamicSlice';
import { dropdownSidebarConfig } from '@/theme/navigation';

import Form from '../common/form/Form';
import { getDynamicSettingsMetadata } from '../common/metadata/dynamic/settings';
import { getDynamicStyleMetadata } from '../common/metadata/dynamic/style';
import Button from '../custom/Button';
import Empty from '../custom/Empty';
import Segmented from '../custom/Segmented';
import { Text } from '../custom/Typography';

const CenterBox = styled(Flex)`
  height: 100%;
  align-items: center;
  justify-content: center;
`;

const Wrapper = styled(Flex)`
  height: 100%;
  padding: 24px 8px;
  background: ${(props) => props.theme.antd.colorSidebar};
  width: 250px;
`;

const ItemsWrapper = styled(Flex)`
  flex: 1;

  .ant-radio-group {
    width: unset !important;
  }
`;

const StyledForm = styled(Flex)`
  background: transparent;
  .ant-collapse-header {
    border-bottom: 1px solid ${(props) => props.theme.antd.colorBorder};
  }
  .ant-collapse-content {
    background: transparent;
  }

  .ant-form-item-horizontal .ant-form-item-control {
    text-align: right;
    &:has(.ant-switch) {
      text-align: right;
    }
  }
`;

const DynamicSidebarRight = () => {
  const dispatch = useDispatch();
  const [form] = AntForm.useForm();

  const { token }: any = theme.useToken();

  const [currentTab, setCurrentTab] = useState('Content');

  const dataGeneral: any = useAppSelector((state) => state.dynamic.dataGeneral);
  const isNavigator: any = useAppSelector((state) => state.dynamic.isNavigator);

  useEffect(() => {
    if (dataGeneral) {
      form.setFieldsValue(dataGeneral);
    }
  }, [dataGeneral, form, currentTab, isNavigator]);

  const handleChangeTab = (val: string) => {
    setCurrentTab(val);
  };

  const handleValuesChange = (allValues: any) => {
    if (allValues) dispatch(setDataGeneral({ ...dataGeneral, ...allValues }));
  };

  const handleCloseSidebar = () => {
    dispatch(setIsShowSettings(false));
    dispatch(setIsNavigator(false));
  };

  return (
    <ConfigProvider theme={{ components: { Dropdown: dropdownSidebarConfig } }}>
      <Wrapper vertical align="center" gap="large" style={{ borderRadius: 8 }}>
        <div className="w-full h-full overflow-auto">
          <ItemsWrapper vertical className="h-full">
            <Flex vertical gap={10}>
              <Flex justify="space-between" align="center">
                <Text level={2} style={{ color: token.colorPrimary }}>
                  {isNavigator ? 'Navigator' : 'Settings'}
                </Text>
                <Button icon={<CloseOutlined />} onClick={handleCloseSidebar} />
              </Flex>
              {isNavigator ? (
                <>
                  <CenterBox>
                    <Empty
                      type="colorful"
                      description="Once you fill your page with content, this window will give you an overview display of all the page elements. This way, you can easily move around any section, column, or widget."
                    />
                  </CenterBox>
                </>
              ) : (
                <>
                  <Flex justify="center">
                    <Segmented
                      size="large"
                      rootClassName="mx-auto"
                      value={currentTab}
                      options={['Content', 'Style']}
                      onChange={(val) => handleChangeTab(val as string)}
                    />
                  </Flex>
                  <StyledForm vertical gap={token.padding}>
                    {currentTab === 'Content' ? (
                      <Form
                        form={form}
                        key="settings-content"
                        fields={getDynamicSettingsMetadata()}
                        onValuesChange={handleValuesChange}
                        hideBtns
                      />
                    ) : (
                      <Form
                        form={form}
                        key="settings-style"
                        fields={getDynamicStyleMetadata()}
                        onValuesChange={handleValuesChange}
                        hideBtns
                      />
                    )}
                  </StyledForm>
                </>
              )}
            </Flex>
          </ItemsWrapper>
        </div>
      </Wrapper>
    </ConfigProvider>
  );
};

export default DynamicSidebarRight;
