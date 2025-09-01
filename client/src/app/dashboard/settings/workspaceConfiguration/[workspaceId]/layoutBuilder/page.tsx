'use client';
import React, { useState, useMemo, useEffect, useCallback } from 'react';

import { each, has } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';

import { DynamicWidgets, Widget } from '@/components/common/DynamicWidgets/DynamicWidgets';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import Button from '@/components/custom/Button';
import { FieldDataTypes } from '@/constants/app';
import { useGetDynamicLayoutByIdQuery, useUpsertDynamicLayoutMutation } from '@/redux/actions/dynamicAPI';

import Loading from '../loading';

const widgetList: Widget[] = [
  { key: 'last7Days', name: 'Last 7 Days', description: 'Description', icon: '/workspace/widgets/info-card.svg' },
  {
    key: 'filteredTableWidget',
    name: 'Filtered Table Widget',
    description: 'Description',
    icon: '/workspace/widgets/filtered.svg'
  }
];

const dashboardPanelOptions = [
  { label: 'Overview', value: 'overview' },
  { label: 'Analytics', value: 'analytics' },
  { label: 'Reports', value: 'reports' },
  { label: 'Settings', value: 'settings' }
];

type Props = { params: Params };

const LayoutBuilderPage: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { workspaceId } = params;
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [canvasWidgets, setCanvasWidgets] = useState<any[]>([]);
  const [currentLayoutId, setCurrentLayoutId] = useState('');

  const {
    data: dynamicData,
    isLoading: isLoadingDynamicLayout,
    refetch
  } = useGetDynamicLayoutByIdQuery({ id: workspaceId }, { skip: !workspaceId });
  const [upsertDynamicLayout, { isLoading: upsertingDynamicLayout }] = useUpsertDynamicLayoutMutation();

  useEffect(() => {
    if (!dynamicData?.layout) return setCurrentLayoutId(uuidv4());
    const layoutBuilderLayouts = dynamicData.layout.filter((item: any) => item.type === 'layoutBuilder');
    const urlParams = new URLSearchParams(window.location.search);
    const layoutIdFromUrl = urlParams.get('layoutId');
    const isCreateMode = urlParams.get('create') === 'true';
    if (layoutIdFromUrl) {
      const specificLayout = layoutBuilderLayouts.find((layout: any) => layout.id === layoutIdFromUrl);
      if (specificLayout) {
        setCanvasWidgets(specificLayout.data || []);
        setCurrentLayoutId(specificLayout.id);
      } else {
        setCanvasWidgets([]);
        setCurrentLayoutId(uuidv4());
      }
    } else if (isCreateMode) {
      setCanvasWidgets([]);
      setCurrentLayoutId(uuidv4());
    } else if (layoutBuilderLayouts.length > 0) {
      setCanvasWidgets(layoutBuilderLayouts[0].data || []);
      setCurrentLayoutId(layoutBuilderLayouts[0].id);
    } else {
      setCanvasWidgets([]);
      setCurrentLayoutId(uuidv4());
    }
  }, [dynamicData]);

  // eslint-disable-next-line
  const handleWidgetPanelChange = useCallback(() => {}, []);
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setSearchKeyword(e.target.value),
    []
  );
  const handlePreviewClick = useCallback(() => setIsPreviewMode((prev) => !prev), []);
  const handleWidgetsChange = useCallback((widgets: any[]) => setCanvasWidgets(widgets), []);

  const handleSaveLayout = useCallback(async () => {
    const payload = { ...dynamicData, layout: dynamicData?.layout ? [...dynamicData.layout] : [] };
    const idx = payload.layout.findIndex((item: any) => item.id === currentLayoutId);
    const layoutObj = { id: currentLayoutId, data: canvasWidgets, type: 'layoutBuilder' };
    if (idx >= 0) payload.layout[idx] = layoutObj;
    else payload.layout.push(layoutObj);
    each(['createdDate', 'lastModifiedDate'], (field: string) => {
      if (has(dynamicData, field)) payload[field] = dynamicData?.[field];
    });
    await upsertDynamicLayout(payload);
    await refetch();
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('create') === 'true') {
      router.replace(
        `/dashboard/settings/workspaceConfiguration/${workspaceId}/layoutBuilder?layoutId=${currentLayoutId}`
      );
    }
  }, [dynamicData, currentLayoutId, canvasWidgets, upsertDynamicLayout, refetch, router, workspaceId]);

  const getFilteredWidgets = useMemo(() => {
    if (!searchKeyword) return widgetList;
    const keyword = searchKeyword.toLowerCase();
    return widgetList.filter(
      (w) => w.name.toLowerCase().includes(keyword) || w.description?.toLowerCase().includes(keyword)
    );
  }, [searchKeyword]);

  const renderWidgetFilters = useCallback(
    () => (
      <GenericFormItem
        field={{
          name: 'search',
          type: FieldDataTypes.input,
          hide: false,
          isEditable: true,
          isViewable: true,
          placeholder: 'Search widgets...',
          onChange: handleSearchChange,
          span: 24
        }}
        hideLabel
      />
    ),
    [handleSearchChange]
  );

  return (
    <>
      {(isLoadingDynamicLayout || upsertingDynamicLayout) && <Loading />}
      <CommonPageLayout
        headingProps={{
          title: 'Layout Builder',
          breadcrumb: [
            { title: 'Settings', href: '/dashboard/settings' },
            { title: 'Create Workspace', href: `/dashboard/settings/workspaceConfiguration/${workspaceId}` },
            { title: 'Layout Builder' }
          ],
          onBack: () => router.push(`/dashboard/settings/workspaceConfiguration/${workspaceId}`),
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
              onClick={handlePreviewClick}
            >
              {isPreviewMode ? 'Edit' : 'Preview'}
            </span>,
            <Button key="save" onClick={handleSaveLayout} style={{ marginRight: 4, height: 32, padding: '0 16px' }}>
              Save
            </Button>,
            <Button key="publish" onClick={handleSaveLayout} type="primary" style={{ height: 32, padding: '0 16px' }}>
              Publish
            </Button>
          ]
        }}
      >
        <DynamicWidgets
          widgetList={getFilteredWidgets}
          widgetPanelOptions={dashboardPanelOptions}
          defaultWidgetPanelValue="overview"
          renderWidgetFilters={renderWidgetFilters}
          onWidgetPanelChange={handleWidgetPanelChange}
          isPreviewMode={isPreviewMode}
          onWidgetsChange={handleWidgetsChange}
          initialWidgets={canvasWidgets}
        />
      </CommonPageLayout>
    </>
  );
};

export default LayoutBuilderPage;
