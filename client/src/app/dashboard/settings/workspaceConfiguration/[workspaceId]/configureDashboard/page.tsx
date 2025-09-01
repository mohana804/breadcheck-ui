'use client';
import React, { useState, useMemo, useEffect, useCallback } from 'react';

import { Flex, Tag } from 'antd';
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

type CategorizedWidgetList = { name: string; list: Widget[] };

const dashboardReportWidgetList: Widget[] = [
  { key: 'barChart', name: 'Bar Chart', description: 'Description', icon: '/workspace/widgets/bar-chart.svg' },
  { key: 'pieChart', name: 'Pie Chart', description: 'Description', icon: '/workspace/widgets/pie-chart.svg' },
  {
    key: 'timeSeriesChart',
    name: 'Time Series Chart',
    description: 'Description',
    icon: '/workspace/widgets/time-series-chart.svg'
  },
  { key: 'tableGrid', name: 'Table/Grid', description: 'Description', icon: '/workspace/widgets/table-grid.svg' },
  {
    key: 'aiInsightsBox',
    name: 'AI Insights Box',
    description: 'Description',
    icon: '/workspace/widgets/ai-insights-box.svg'
  },
  {
    key: 'timelineFeed',
    name: 'Timeline Feed',
    description: 'Description',
    icon: '/workspace/widgets/time-line-feed.svg'
  },
  { key: 'toDoKanban', name: 'To-Do Kanban', description: 'Description', icon: '/workspace/widgets/to-do-kanban.svg' }
];

const dashboardInsightWidgetList: Widget[] = [
  { key: 'banner', name: 'Banner', description: 'Description', icon: '/workspace/widgets/banner.svg' },
  { key: 'text', name: 'Text', description: 'Description', icon: '/workspace/widgets/text.svg' },
  { key: 'filter', name: 'Filter', description: 'Description', icon: '/workspace/widgets/filter.svg' },
  {
    key: 'filterResults',
    name: 'Filter results',
    description: 'Description',
    icon: '/workspace/widgets/filter-results.svg'
  },
  { key: 'activity', name: 'Activity', description: 'Description', icon: '/workspace/widgets/activity.svg' }
];

const allWidgetCategories: CategorizedWidgetList[] = [
  { name: 'Report', list: dashboardReportWidgetList },
  { name: 'Insight', list: dashboardInsightWidgetList }
];

const dashboardPanelOptions = [
  { label: 'Dashboard', value: 'dashboard' },
  { label: 'Overview', value: 'overview' },
  { label: 'Analytics', value: 'analytics' },
  { label: 'Reports', value: 'reports' },
  { label: 'Settings', value: 'settings' }
];

type Props = { params: Params };

const ConfigureDashboardPage: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { workspaceId } = params;

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [canvasWidgets, setCanvasWidgets] = useState<any[]>([]);
  const [currentLayoutId, setCurrentLayoutId] = useState<string>('');

  const {
    data: dynamicData,
    isLoading: isLoadingDynamicLayout,
    refetch
  } = useGetDynamicLayoutByIdQuery({ id: workspaceId }, { skip: !workspaceId });
  const [upsertDynamicLayout, { isLoading: upsertingDynamicLayout }] = useUpsertDynamicLayoutMutation();

  useEffect(() => {
    if (!dynamicData?.layout) return setCurrentLayoutId(uuidv4());
    const configureDashboardLayout = dynamicData.layout.find((item: any) => item.type === 'configureDashboard');
    if (configureDashboardLayout?.data) {
      setCanvasWidgets(configureDashboardLayout.data);
      setCurrentLayoutId(configureDashboardLayout.id || uuidv4());
    } else {
      setCurrentLayoutId(uuidv4());
    }
  }, [dynamicData]);

  const handleWidgetPanelChange = useCallback((value: string) => {
    console.log('Widget panel changed:', value);
  }, []);

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchKeyword(e.target.value);
  }, []);

  const handlePreviewClick = useCallback(() => {
    setIsPreviewMode((prev) => !prev);
  }, []);

  const handleWidgetsChange = useCallback((widgets: any[]) => {
    setCanvasWidgets(widgets);
  }, []);

  const handleSaveDashboard = useCallback(async () => {
    const payload = { ...dynamicData, layout: dynamicData?.layout ? [...dynamicData.layout] : [] };
    const idx = payload.layout.findIndex((item: any) => item.type === 'configureDashboard');
    const layoutObj = { id: currentLayoutId, data: canvasWidgets, type: 'configureDashboard' };
    if (idx >= 0) payload.layout[idx] = layoutObj;
    else payload.layout.push(layoutObj);
    each(['createdDate', 'lastModifiedDate'], (field: string) => {
      if (has(dynamicData, field)) {
        payload[field] = dynamicData?.[field];
      }
    });
    await upsertDynamicLayout(payload);
    refetch();
  }, [dynamicData, currentLayoutId, canvasWidgets, upsertDynamicLayout, refetch]);

  const getFilteredWidgets = useMemo(() => {
    let filteredWidgets =
      activeCategory === 'All'
        ? allWidgetCategories.reduce(
            (acc: Widget[], category) => [
              ...acc,
              ...category.list.map((widget) => ({ ...widget, category: category.name }))
            ],
            []
          )
        : allWidgetCategories
            .find((category) => category.name === activeCategory)
            ?.list.map((widget) => ({ ...widget, category: activeCategory })) || [];
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      filteredWidgets = filteredWidgets.filter(
        (widget) => widget.name.toLowerCase().includes(keyword) || widget.description?.toLowerCase().includes(keyword)
      );
    }
    return filteredWidgets;
  }, [activeCategory, searchKeyword]);

  const renderWidgetFilters = useCallback(
    () => (
      <Flex vertical gap={16}>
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
        <Flex>
          <Tag.CheckableTag
            checked={activeCategory === 'All'}
            onClick={() => setActiveCategory('All')}
            className="cursor-pointer"
          >
            All ({allWidgetCategories.reduce((sum, category) => sum + category.list.length, 0)})
          </Tag.CheckableTag>
          {allWidgetCategories.map((category) => (
            <Tag.CheckableTag
              checked={activeCategory === category.name}
              key={category.name}
              onClick={() => setActiveCategory(category.name)}
              className="cursor-pointer"
            >
              {category.name} ({category.list.length})
            </Tag.CheckableTag>
          ))}
        </Flex>
      </Flex>
    ),
    [activeCategory, handleSearchChange]
  );

  return (
    <>
      {(isLoadingDynamicLayout || upsertingDynamicLayout) && <Loading />}
      <CommonPageLayout
        headingProps={{
          title: 'Configure Dashboard',
          breadcrumb: [
            { title: 'Settings', href: '/dashboard/settings' },
            { title: 'Create Workspace', href: `/dashboard/settings/workspaceConfiguration/${workspaceId}` },
            { title: 'Configure Dashboard' }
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
            <Button key="save" onClick={handleSaveDashboard} style={{ marginRight: 4, height: 32, padding: '0 16px' }}>
              Save
            </Button>,
            <Button
              key="publish"
              onClick={handleSaveDashboard}
              type="primary"
              style={{ height: 32, padding: '0 16px' }}
            >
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

export default ConfigureDashboardPage;
