'use client';
import React, { useEffect, useCallback, useState } from 'react';

import { FolderOutlined, MoreOutlined, DashboardOutlined, FullscreenOutlined } from '@ant-design/icons';
import { Button, Card, Dropdown, Flex, Form, Modal } from 'antd';
import { MenuProps } from 'antd/lib';
import dayjs from 'dayjs';
import { each, has } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';
import { styled } from 'styled-components';
import { v4 as uuidv4 } from 'uuid';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import Loading from '@/components/common/loading/Loading';
import {
  getAutomationRuleMetadata,
  getFieldMapperMetadata,
  getTabConfigMetadata,
  getWorkspaceMetadata
} from '@/components/common/metadata/settings/workSpace';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import Empty from '@/components/custom/Empty';
import { useGetDynamicLayoutByIdQuery, useUpsertDynamicLayoutMutation } from '@/redux/actions/dynamicAPI';
import { THEME } from '@/theme';
import { IMetadata } from '@/types/common';

const StyledCard = styled(Card)`
  background-color: ${(props) => props.theme.antd.colorBackground} !important;
  box-shadow: ${(props) =>
    props.theme.mode === THEME.DARK ? '0px 10px 20px 0px #FFFFFF0F' : '0px 10px 20px 0px #0000000F'};
`;

const DropdownIcon = styled.div<{ $active: boolean }>`
  border-radius: 8px;
  cursor: pointer;
  padding: 4px;
  width: 32px;
  height: 32px;
  display: flex;
  justify-content: center;
  color: ${(props) => (props.$active ? props.theme.antd.colorTextBtn : props.theme.antd.colorTextBg)};
  background: ${(props) => (props.$active ? props.theme.antd.colorPrimary : 'transparent')};
  transition: background 0.2s color 0.2s;
`;

type Props = { params: Params };

const disableFields: string[] = ['createdBy', 'createdDate', 'lastModifiedBy', 'lastModifiedDate'];
const dateFields: string[] = ['createdDate', 'lastModifiedDate'];

const CreateWorkspacePage: React.FC<Props> = ({ params }) => {
  const { workspaceId } = params;
  const router = useRouter();
  const [form] = Form.useForm();
  const [showTabForm, setShowTabForm] = useState(false);
  const [showFieldForm, setShowFieldForm] = useState(false);
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(false);
  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [tabForm] = Form.useForm();
  const [fieldForm] = Form.useForm();
  const [ruleForm] = Form.useForm();

  const {
    data: dynamicData,
    isLoading: isLoadingDynamicLayout,
    refetch
  } = useGetDynamicLayoutByIdQuery({ id: workspaceId }, { skip: !workspaceId });
  const [upsertDynamicLayout, { isLoading: upsertingDynamicLayout }] = useUpsertDynamicLayoutMutation();

  const handleSetFieldsValue = useCallback(
    (data: any) => {
      form.setFieldsValue(data);
      each(dateFields, (field: string) => {
        if (has(data, field)) {
          form.setFieldValue(field, data?.[field] ? dayjs(data?.[field]) : dayjs());
        }
      });
    },
    [form]
  );

  useEffect(() => {
    if (dynamicData) handleSetFieldsValue(dynamicData);
  }, [dynamicData, handleSetFieldsValue]);

  useEffect(() => {
    const metadata = getWorkspaceMetadata({});
    const updatedMetadata = [...metadata];
    each(disableFields, (field: string) => {
      const fieldIndex = updatedMetadata.findIndex((item: any) => item.name === field);
      if (fieldIndex !== -1) {
        updatedMetadata[fieldIndex] = { ...updatedMetadata[fieldIndex], isDisabled: true };
      }
    });
    setFormItems(updatedMetadata);
  }, []);

  const upsertLayoutItem = (layout: any[], type: string, data: any) => {
    const idx = layout.findIndex((item: any) => item.type === type);
    const id = layout.find((item: any) => item.type === type)?.id || uuidv4();
    const layoutObj = { id, data, type };
    if (idx >= 0) layout[idx] = layoutObj;
    else layout.push(layoutObj);
    return layout;
  };

  const handleWorkspaceSubmit = useCallback(async () => {
    const payload = { ...dynamicData, ...form.getFieldsValue() };
    let layout = dynamicData?.layout ? [...dynamicData.layout] : [];
    layout = upsertLayoutItem(layout, 'tabConfiguration', tabForm.getFieldsValue());
    layout = upsertLayoutItem(layout, 'fieldMapper', fieldForm.getFieldsValue());
    layout = upsertLayoutItem(layout, 'automationRulesBuilder', ruleForm.getFieldsValue());
    payload.layout = layout;
    each(dateFields, (field: string) => {
      if (has(dynamicData, field)) payload[field] = dynamicData?.[field];
    });
    await upsertDynamicLayout(payload);
    refetch();
  }, [dynamicData, form, upsertDynamicLayout, refetch, tabForm, fieldForm, ruleForm]);

  const items: MenuProps['items'] = [
    { icon: <FolderOutlined style={{ fontSize: 16 }} />, label: 'Save as Template', key: 'saveTemplate' },
    { icon: <DashboardOutlined style={{ fontSize: 16 }} />, label: 'Configure Dashboard', key: 'configureDashboard' }
  ];

  const handleMenuClick: NonNullable<MenuProps['onClick']> = useCallback(
    (e) => {
      if (e.key === 'configureDashboard') {
        router.push(`/dashboard/settings/workspaceConfiguration/${workspaceId}/configureDashboard`);
      }
      setActiveDropdown(false);
    },
    [router, workspaceId]
  );

  const menuProps = { items, onClick: handleMenuClick };

  const handleDeleteLayout = useCallback(
    async (layoutId: string) => {
      Modal.confirm({
        title: 'Delete Layout',
        content: 'Are you sure you want to delete this layout? This action cannot be undone.',
        okText: 'Delete',
        okType: 'danger',
        cancelText: 'Cancel',
        onOk: async () => {
          if (!dynamicData) return;
          const payload = { ...dynamicData, layout: dynamicData.layout ? [...dynamicData.layout] : [] };
          payload.layout = payload.layout.filter(
            (item: any) => !(item.type === 'layoutBuilder' && item.id === layoutId)
          );
          each(['createdDate', 'lastModifiedDate'], (field: string) => {
            if (has(dynamicData, field)) payload[field] = dynamicData?.[field];
          });
          await upsertDynamicLayout(payload);
          refetch();
        }
      });
    },
    [dynamicData, upsertDynamicLayout, refetch]
  );

  const renderExtra = useCallback(
    () => (
      <Flex gap={16} className="cursor-pointer">
        <FullscreenOutlined />
        <MoreOutlined />
      </Flex>
    ),
    []
  );

  const renderAddLink = useCallback(
    (onClick: () => void, label = '+ Add Tab') => (
      <a onClick={onClick} style={{ color: '#635bff' }}>
        {label}
      </a>
    ),
    []
  );

  const renderEmptyCard = useCallback(
    (description: string, onClick: () => void, label = '+ Add Tab') => (
      <>
        <Empty description={description} />
        {renderAddLink(onClick, label)}
      </>
    ),
    [renderAddLink]
  );

  const isDataFilled = (data: any) => {
    if (!data || typeof data !== 'object') return false;
    return Object.values(data).some(
      (v) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0)
    );
  };

  const renderFormCard = useCallback(
    (
      title: string,
      showForm: boolean,
      setShowForm: (v: boolean) => void, // eslint-disable-line no-unused-vars
      formInstance: any,
      getFields: () => IMetadata[],
      type: 'tabConfiguration' | 'fieldMapper' | 'automationRulesBuilder',
      label = '+ Add Tab'
    ) => {
      const layoutData = dynamicData?.layout?.find((item: any) => item.type === type);
      if (layoutData && !showForm) {
        formInstance.setFieldsValue(layoutData.data);
      }
      const hasData = layoutData && isDataFilled(layoutData.data);
      return (
        <StyledCard title={title} extra={renderExtra()}>
          {hasData && !showForm ? (
            <Form form={formInstance} layout="vertical">
              <FormItemsRenderer fields={getFields()} form={formInstance} />
            </Form>
          ) : showForm ? (
            <Form form={formInstance} layout="vertical">
              <FormItemsRenderer fields={getFields()} />
              {!hasData && (
                <Flex gap={8} style={{ marginTop: 16 }}>
                  <Button onClick={() => setShowForm(false)} style={{ minWidth: 80 }}>
                    Cancel
                  </Button>
                </Flex>
              )}
            </Form>
          ) : (
            renderEmptyCard(`No configured ${title.toLowerCase()}`, () => setShowForm(true), label)
          )}
        </StyledCard>
      );
    },
    [renderExtra, renderEmptyCard, dynamicData]
  );

  const renderLayoutBuilder = useCallback(
    () => (
      <StyledCard title="Layout Builder" extra={renderExtra()}>
        {dynamicData?.layout?.filter((item: any) => item.type === 'layoutBuilder').length > 0 ? (
          <div>
            {dynamicData.layout
              .filter((item: any) => item.type === 'layoutBuilder')
              .map((layout: any, index: number) => (
                <div
                  key={layout.id || index}
                  style={{
                    padding: '12px',
                    border: '1px solid #d9d9d9',
                    borderRadius: '6px',
                    marginBottom: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div
                    className="cursor-pointer"
                    style={{ flex: 1 }}
                    onClick={() =>
                      router.push(
                        `/dashboard/settings/workspaceConfiguration/${workspaceId}/layoutBuilder?layoutId=${layout.id}`
                      )
                    }
                  >
                    <div style={{ fontWeight: 500, marginBottom: '4px' }}>Layout {index + 1}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{layout.data?.length || 0} widgets</div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <div
                      style={{ color: '#1890ff', cursor: 'pointer' }}
                      onClick={() =>
                        router.push(
                          `/dashboard/settings/workspaceConfiguration/${workspaceId}/layoutBuilder?layoutId=${layout.id}`
                        )
                      }
                    >
                      Edit
                    </div>
                    <div style={{ color: '#ff4d4f', cursor: 'pointer' }} onClick={() => handleDeleteLayout(layout.id)}>
                      Delete
                    </div>
                  </div>
                </div>
              ))}
            <a
              onClick={() =>
                router.push(`/dashboard/settings/workspaceConfiguration/${workspaceId}/layoutBuilder?create=true`)
              }
              style={{ color: '#635bff', cursor: 'pointer', display: 'block', marginTop: '12px' }}
            >
              + Add Layout Builder
            </a>
          </div>
        ) : (
          <div
            className="cursor-pointer"
            onClick={() =>
              router.push(`/dashboard/settings/workspaceConfiguration/${workspaceId}/layoutBuilder?create=true`)
            }
          >
            <Empty description="Click to add widget for workspace" type="illustration" />
          </div>
        )}
      </StyledCard>
    ),
    [dynamicData, handleDeleteLayout, renderExtra, router, workspaceId]
  );

  return (
    <>
      {(isLoadingDynamicLayout || upsertingDynamicLayout) && <Loading />}
      <CommonPageLayout
        headingProps={{
          title: 'Create Workspace',
          breadcrumb: [
            { title: 'Settings', href: '/dashboard/settings/workspaceConfiguration' },
            { title: 'Create Workspace' }
          ],
          onBack: () => router.push('/dashboard/settings/workspaceConfiguration'),
          buttons: [
            <span
              key="preview"
              style={{
                color: '#635bff',
                fontWeight: 500,
                fontSize: 14,
                alignSelf: 'center',
                marginRight: 4,
                cursor: 'pointer'
              }}
            >
              Preview
            </span>,
            <Button
              key="save"
              onClick={handleWorkspaceSubmit}
              style={{ marginRight: 4, height: 32, padding: '0 16px' }}
            >
              Save
            </Button>,
            <Button
              key="publish"
              onClick={handleWorkspaceSubmit}
              type="primary"
              style={{ height: 32, padding: '0 16px' }}
            >
              Publish
            </Button>,
            <Dropdown
              key="dropdown"
              menu={menuProps}
              trigger={['click']}
              placement="bottomRight"
              onVisibleChange={(visible) => setActiveDropdown(visible)}
            >
              <DropdownIcon $active={activeDropdown}>
                <MoreOutlined />
              </DropdownIcon>
            </Dropdown>
          ]
        }}
      >
        <Flex gap={16} align="start">
          <Flex vertical gap={16} style={{ flex: 1 }}>
            <StyledCard title="Details" extra={renderExtra()}>
              <Form form={form} layout="vertical">
                <FormItemsRenderer fields={formItems} form={form} />
              </Form>
            </StyledCard>
            {renderLayoutBuilder()}
          </Flex>
          <Flex vertical gap={16} style={{ flex: 1 }}>
            {renderFormCard(
              'Tab Configuration',
              showTabForm,
              setShowTabForm,
              tabForm,
              getTabConfigMetadata,
              'tabConfiguration'
            )}
            {renderFormCard(
              'Field Mapper',
              showFieldForm,
              setShowFieldForm,
              fieldForm,
              getFieldMapperMetadata,
              'fieldMapper'
            )}
            {renderFormCard(
              'Automation Rules Builder',
              showRuleForm,
              setShowRuleForm,
              ruleForm,
              getAutomationRuleMetadata,
              'automationRulesBuilder'
            )}
          </Flex>
        </Flex>
      </CommonPageLayout>
    </>
  );
};

export default CreateWorkspacePage;
