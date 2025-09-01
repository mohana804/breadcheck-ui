/* eslint-disable no-unused-vars */
'use client';
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import type { JSX } from 'react';

import {
  PlusOutlined,
  EditOutlined,
  SettingOutlined,
  FileTextOutlined,
  CalendarOutlined,
  UserOutlined,
  DownloadOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  FileOutlined,
  MessageOutlined,
  HomeOutlined,
  ThunderboltOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
  CalculatorOutlined,
  TrophyOutlined
} from '@ant-design/icons';
import type { ColDef } from 'ag-grid-community';
import {
  Card,
  Button,
  Space,
  Input,
  Select,
  InputNumber,
  Tag,
  Dropdown,
  Switch,
  Tooltip,
  Row,
  Col,
  Avatar,
  Typography,
  Alert,
  Pagination,
  Spin,
  Breadcrumb,
  Tabs
} from 'antd';
import type { MenuProps } from 'antd';
import axios from 'axios';
import dayjs, { Dayjs } from 'dayjs';
import { isEmpty } from 'lodash';
import { useRouter } from 'next/navigation';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import { getContractMetadata } from '@/components/common/workshop/contract';
import Table from '@/components/custom/Table';
import { FieldDataTypes } from '@/constants/app';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import useFilterClm from '@/hooks/useFilterClm';
import { docGen_uri, useGetSelectOptionsQuery } from '@/redux/actions';
import { clm_types } from '@/types/api';
import { Mode } from '@/types/modal';
import { mapToUnixDate } from '@/utils/dateUtils';
import { getLocalStorage } from '@/utils/localStorage';

const { Option } = Select;
const { Title, Text } = Typography;
const { TabPane } = Tabs;

// TypeScript interfaces
interface DashboardWidget {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
  order: number;
  color?: string;
}

type WorkspaceTab = 'quotes' | 'contracts';
type ViewMode = 'setup' | 'dashboard';

// Recently Viewed List Component
interface RecentlyViewedItemProps {
  item: {
    name: string;
    viewedTime: string;
    avatar?: string;
    color?: string;
  };
}

const RecentlyViewedItem: React.FC<RecentlyViewedItemProps> = ({ item }) => {
  const getColorByIndex = (name: string) => {
    const colors = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444'];
    const index = name.length % colors.length;
    return colors[index];
  };

  const color = item.color || getColorByIndex(item.name);

  return (
    <div className="flex items-center justify-between p-4 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 border-b border-slate-100 last:border-b-0 transition-all duration-200 group">
      <div className="flex items-start space-x-4 flex-1">
        <div className="w-1 h-16 rounded-full flex-shrink-0 shadow-sm" style={{ backgroundColor: color }} />
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-slate-800 mb-1 group-hover:text-blue-600 transition-colors">
            {item.name}
          </h4>
          <p className="text-xs text-slate-500">{item.viewedTime}</p>
        </div>
      </div>
      <Avatar
        size={36}
        src={item.avatar}
        className="flex-shrink-0 shadow-md ring-2 ring-white"
        style={{ backgroundColor: color }}
      >
        {!item.avatar && item.name.charAt(0).toUpperCase()}
      </Avatar>
    </div>
  );
};

// Document Item Component
interface DocumentItemProps {
  doc: any;
}

const DocumentItem: React.FC<DocumentItemProps> = ({ doc }) => {
  const getFileIcon = (fileType: string) => {
    switch (fileType?.toLowerCase()) {
      case 'pdf':
        return <FilePdfOutlined className="text-red-500 text-lg" />;
      case 'docx':
      case 'doc':
        return <FileWordOutlined className="text-blue-500 text-lg" />;
      case 'xlsx':
      case 'xls':
        return <FileExcelOutlined className="text-green-500 text-lg" />;
      case 'pptx':
      case 'ppt':
        return <FilePptOutlined className="text-orange-500 text-lg" />;
      default:
        return <FileOutlined className="text-slate-500 text-lg" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending review':
        return 'orange';
      case 'approved':
        return 'green';
      case 'rejected':
        return 'red';
      case 'draft':
        return 'blue';
      default:
        return 'default';
    }
  };

  const formatDate = (timestamp: number) => {
    return dayjs(timestamp).format('MMM DD, YYYY');
  };

  const handleDownload = async (rowData: any) => {
    const token = getLocalStorage('accessToken');
    axios({
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'GET',
      responseType: 'blob',
      url: `${docGen_uri}/download-agreement/${rowData?.id}`
    }).then((response: any) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${rowData?.name}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    });
  };

  return (
    <div className="flex items-start p-4 hover:bg-gradient-to-r hover:from-slate-50 hover:to-blue-50 border-b border-slate-100 last:border-b-0 transition-all duration-200 group">
      <div className="flex-shrink-0 mr-4">
        <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 rounded-xl shadow-sm group-hover:shadow-md transition-shadow">
          {getFileIcon(doc.fileType)}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-slate-800 truncate mb-2 group-hover:text-blue-600 transition-colors">
              {doc.displayName || doc.name}
            </h4>
            <div className="flex items-center space-x-3 mb-2">
              <Tag color={getStatusColor(doc.status)} className="font-medium">
                {doc.status}
              </Tag>
              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">v{doc.version}</span>
              {doc.templateName && (
                <span className="text-xs text-slate-500 bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
                  {doc.templateName}
                </span>
              )}
            </div>
            <div className="flex items-center space-x-4 text-xs text-slate-500">
              <span className="flex items-center">
                <UserOutlined className="mr-1" />
                {doc.createdBy?.split('@')[0] || 'Unknown'}
              </span>
              <span className="flex items-center">
                <CalendarOutlined className="mr-1" />
                {formatDate(doc.createdDate)}
              </span>
              <span className="flex items-center">
                <FileOutlined className="mr-1" />
                {doc.fileType?.toUpperCase()}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-1 ml-4">
            <Tooltip title="View Document">
              <Button
                type="text"
                size="small"
                icon={<EyeOutlined />}
                onClick={() => handleDownload(doc)}
                className="hover:bg-blue-100 hover:text-blue-600 transition-colors"
              />
            </Tooltip>
            <Tooltip title="Download">
              <Button
                type="text"
                size="small"
                icon={<DownloadOutlined />}
                onClick={() => handleDownload(doc)}
                className="hover:bg-green-100 hover:text-green-600 transition-colors"
              />
            </Tooltip>
          </div>
        </div>

        {doc.description && (
          <p className="text-xs text-slate-600 mt-2 line-clamp-2 bg-slate-50 p-2 rounded-lg">{doc.description}</p>
        )}

        {doc.comment && (
          <div className="flex items-start mt-3 p-3 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-lg border-l-4 border-amber-400">
            <MessageOutlined className="text-amber-600 mr-2 mt-0.5" style={{ fontSize: '12px' }} />
            <span className="text-xs text-amber-800 font-medium">{doc.comment}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const activityColumns: any[] = [
  {
    cellClass: 'name-cell',
    name: 'name',
    type: FieldDataTypes.input,
    hide: false,
    canFilter: true,
    isEditable: false,
    rules: [{ required: true }],
    isViewable: true,
    label: 'Name',
    minWidth: 300,
    span: 12
  },
  {
    cellClass: 'name-cell',
    name: 'objectName',
    type: FieldDataTypes.input,
    hide: false,
    canFilter: true,
    isEditable: false,
    rules: [{ required: true }],
    isViewable: true,
    label: 'Object',
    minWidth: 300,
    span: 12
  },
  {
    cellClass: 'name-cell',
    name: 'activity',
    type: FieldDataTypes.input,
    hide: false,
    canFilter: true,
    isEditable: false,
    rules: [{ required: true }],
    isViewable: true,
    label: 'Activity',
    minWidth: 300,
    span: 12
  }
];

const QuoteWorkspace: React.FC = () => {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');

  // Date filter states
  const [dateFilterType, setDateFilterType] = useState<'Last' | 'First' | 'Next'>('Last');
  const [dateFilterValue, setDateFilterValue] = useState<number>(7);
  const [dateFilterUnit, setDateFilterUnit] = useState<'Days' | 'Weeks' | 'Months'>('Days');
  const [dateRange, setDateRange] = useState<{ start: Dayjs; end: Dayjs }>({
    start: dayjs().subtract(7, 'days'),
    end: dayjs()
  });

  // Widget configuration state
  const [quoteWidgets, setQuoteWidgets] = useState<DashboardWidget[]>([
    {
      id: 'quote_actions',
      title: 'Quote Actions',
      description: 'Create and manage quotes',
      icon: <CalculatorOutlined />,
      enabled: true,
      order: 1,
      color: 'bg-gradient-to-br from-emerald-500 to-teal-600'
    },
    {
      id: 'draft_quotes',
      title: 'Draft Quotes',
      description: 'Quotes in draft status',
      icon: <FileTextOutlined />,
      enabled: true,
      order: 2,
      color: 'bg-gradient-to-br from-blue-500 to-cyan-600'
    },
    {
      id: 'recent_quotes',
      title: 'Recent Quotes',
      description: 'Recently created or modified quotes',
      icon: <ThunderboltOutlined />,
      enabled: true,
      order: 3,
      color: 'bg-gradient-to-br from-violet-500 to-purple-600'
    },
    {
      id: 'pending_approval',
      title: 'Pending Approval',
      description: 'Quotes awaiting approval',
      icon: <CheckCircleOutlined />,
      enabled: true,
      order: 4,
      color: 'bg-gradient-to-br from-amber-500 to-orange-600'
    },
    {
      id: 'won_quotes',
      title: 'Won Quotes',
      description: 'Successfully closed quotes',
      icon: <TrophyOutlined />,
      enabled: true,
      order: 5,
      color: 'bg-gradient-to-br from-green-500 to-emerald-600'
    },
    {
      id: 'quote_analytics',
      title: 'Quote Analytics',
      description: 'Performance metrics and insights',
      icon: <DollarOutlined />,
      enabled: true,
      order: 6,
      color: 'bg-gradient-to-br from-pink-500 to-rose-600'
    }
  ]);

  // Only quote widgets
  const currentWidgets = quoteWidgets;

  // Widget toggle handler
  const handleWidgetToggle = useCallback((widgetId: string, checked: boolean): void => {
    setQuoteWidgets((prev) =>
      prev.map((widget) => (widget.id === widgetId ? { ...widget, enabled: checked } : widget))
    );
  }, []);

  //API queries (remove contract-specific queries, keep only those needed for quote widgets if any)
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  // Derived state
  const enabledWidgets = useMemo(
    () => currentWidgets.filter((w) => w.enabled).sort((a, b) => a.order - b.order),
    [currentWidgets]
  );

  const TypeOptions = selectOptionsQuery?.data?.[SelectionNames.Clm.Contract.type] || [];
  const isTypeOptionsLoading = selectOptionsQuery.isLoading || selectOptionsQuery.isFetching;

  // Function to fetch data
  const fetchData = useCallback(() => {
    // setIsRefreshing(true);
    const currentUser = getLocalStorage('email');

    // recentContractFilterClauses({
    //     options: {
    //         createdBy: currentUser,
    //         activity: 'View'
    //     },
    //     page: 0,
    //     size: 5
    // });

    // draftContractFilterClauses({
    //     options: {
    //         isActive: true,
    //         createdBy: currentUser,
    //         status: 'draft'
    //     },
    //     page: 0,
    //     size: 5
    // });

    // expiringContractFilterClauses({
    //     options: {
    //         isActive: true,
    //         createdBy: currentUser
    //     },
    //     page: 0,
    //     size: 5
    // });

    // myDocsFilterClauses({
    //     options: {
    //         isActive: true,
    //         createdBy: currentUser
    //     },
    //     page: 0,
    //     size: 5
    // });

    // setTimeout(() => setIsRefreshing(false), 1000);
  }, []);

  // Date filter functions
  const updateDateRange = (type: typeof dateFilterType, value: number, unit: typeof dateFilterUnit): void => {
    let start: Dayjs;
    let end: Dayjs;
    const today = dayjs();

    switch (type) {
      case 'Last':
        end = today;
        start = today.subtract(value, unit.toLowerCase() as any);
        break;
      case 'Next':
        start = today;
        end = today.add(value, unit.toLowerCase() as any);
        break;
      case 'First':
        start = today.startOf(unit.toLowerCase() as any);
        end = start.add(value, unit.toLowerCase() as any);
        break;
      default:
        start = today.subtract(value, unit.toLowerCase() as any);
        end = today;
    }

    setDateRange({ start, end });
  };

  const handleDateFilterChange = (type?: typeof dateFilterType, value?: number, unit?: typeof dateFilterUnit): void => {
    const newType = type || dateFilterType;
    const newValue = value || dateFilterValue;
    const newUnit = unit || dateFilterUnit;

    if (type) setDateFilterType(newType);
    if (value !== undefined) setDateFilterValue(newValue);
    if (unit) setDateFilterUnit(newUnit);

    updateDateRange(newType, newValue, newUnit);
  };

  const formatDisplayDate = (date: Dayjs): string => {
    return date.format('MM/DD/YYYY');
  };

  // Effects
  useEffect(() => {
    updateDateRange(dateFilterType, dateFilterValue, dateFilterUnit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderWidgetCard = (widget: DashboardWidget, children: React.ReactNode): JSX.Element => {
    return (
      <Card
        title={
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div
                className={`w-10 h-10 rounded-lg ${widget.color} flex items-center justify-center text-white shadow-lg`}
              >
                {widget.icon}
              </div>
              <div>
                <span className="text-lg font-bold text-slate-800">{widget.title}</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Space size={4}>
                <Tooltip title="Refresh">
                  <Button
                    type="text"
                    size="small"
                    icon={<ReloadOutlined />}
                    className="text-slate-400 hover:text-green-600 hover:bg-green-50 transition-all duration-200"
                    onClick={() => {}}
                  />
                </Tooltip>
              </Space>
            </div>
          </div>
        }
        size="small"
        className="h-full shadow-lg hover:shadow-xl transition-shadow duration-300 border-0"
        bodyStyle={{ padding: '0' }}
        headStyle={{
          minHeight: '60px',
          padding: '16px 20px',
          borderBottom: '1px solid #e2e8f0',
          background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
        }}
      >
        {children}
      </Card>
    );
  };

  const renderSetupScreen = (): JSX.Element => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <Breadcrumb className="mb-4">
              <Breadcrumb.Item>
                <HomeOutlined />
              </Breadcrumb.Item>
              <Breadcrumb.Item>Workspace</Breadcrumb.Item>
              <Breadcrumb.Item className="text-blue-600 font-medium">Dashboard Configuration</Breadcrumb.Item>
            </Breadcrumb>

            <div className="flex justify-between items-center">
              <div>
                <Title level={2} className="!mb-2 !text-slate-800">
                  <SettingOutlined className="mr-3 text-blue-600" />
                  Dashboard Configuration
                </Title>
                <Text type="secondary" className="text-lg">
                  Configure widgets for your quote workspace dashboard
                </Text>
              </div>
              <Space size="large">
                <Button
                  size="large"
                  onClick={() => setViewMode('dashboard')}
                  className="border-blue-300 text-blue-600 hover:bg-blue-50"
                >
                  <EyeOutlined /> Preview Dashboard
                </Button>
                <Button
                  type="primary"
                  size="large"
                  icon={<CheckCircleOutlined />}
                  onClick={() => setViewMode('dashboard')}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 border-0 shadow-lg hover:shadow-xl"
                >
                  Save Configuration
                </Button>
              </Space>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto p-6">
          <Card
            title={
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <SettingOutlined className="text-white" />
                </div>
                <span className="text-xl font-bold text-slate-800">Available Quote Widgets</span>
              </div>
            }
            className="shadow-xl border-0"
            headStyle={{
              background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
              borderBottom: '1px solid #e2e8f0'
            }}
          >
            <Text type="secondary" className="block mb-6 text-base">
              Select and configure widgets that will appear on your quote dashboard. Toggle switches to enable/disable
              widgets.
            </Text>

            <Row gutter={[20, 20]}>
              {currentWidgets.map((widget) => (
                <Col span={12} key={widget.id}>
                  <Card
                    size="small"
                    className={`cursor-pointer transition-all duration-300 transform hover:scale-105 ${
                      widget.enabled
                        ? 'border-blue-400 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg'
                        : 'border-slate-200 bg-white hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        <div
                          className={`w-12 h-12 rounded-xl ${widget.color} flex items-center justify-center text-white shadow-lg`}
                        >
                          {widget.icon}
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-slate-800 text-lg mb-1">{widget.title}</div>
                          <div className="text-sm text-slate-600">{widget.description}</div>
                        </div>
                      </div>
                      <Switch
                        checked={widget.enabled}
                        onChange={(checked) => handleWidgetToggle(widget.id, checked)}
                        className="flex-shrink-0"
                      />
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </div>
      </div>
    );
  };

  /**
   * Renders the main dashboard view for the Workspace.
   */
  const renderDashboard = (): JSX.Element => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        {/* Enhanced Header */}
        <div className="bg-white shadow-lg border-b border-slate-200">
          <div className="px-6 py-4">
            {/* Breadcrumb */}
            <Breadcrumb className="mb-4">
              <Breadcrumb.Item>
                <HomeOutlined />
              </Breadcrumb.Item>
              <Breadcrumb.Item className="text-blue-600 font-medium">Workspace</Breadcrumb.Item>
            </Breadcrumb>

            {/* Main Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <ShoppingCartOutlined className="text-3xl text-white" />
                </div>
                <div>
                  <Title level={2} className="!mb-1 !text-slate-800">
                    Quote Workspace
                  </Title>
                  <Text className="text-lg text-slate-600">Welcome back! Manage your quotes efficiently</Text>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <Button
                  type="text"
                  icon={<ReloadOutlined />}
                  size="large"
                  onClick={() => {}}
                  className="hover:bg-green-50 hover:text-green-600 transition-colors"
                >
                  Refresh
                </Button>
                <Input.Search
                  placeholder={`Search quotes...`}
                  size="large"
                  style={{ width: 280 }}
                  className="rounded-xl"
                />
              </div>
            </div>

            {/* Date Filter Controls */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-slate-100 p-3 rounded-xl">
                  <CalendarOutlined className="text-slate-600" />
                  <Select
                    value={dateFilterType}
                    size="large"
                    style={{ width: 100 }}
                    onChange={(value) => handleDateFilterChange(value)}
                    className="border-0"
                  >
                    <Option value="Last">Last</Option>
                    <Option value="Next">Next</Option>
                    <Option value="First">First</Option>
                  </Select>
                  <InputNumber
                    value={dateFilterValue}
                    size="large"
                    style={{ width: 80 }}
                    min={1}
                    max={365}
                    onChange={(value) => handleDateFilterChange(undefined, value || 1)}
                    className="border-0"
                  />
                  <Select
                    value={dateFilterUnit}
                    size="large"
                    style={{ width: 100 }}
                    onChange={(value) => handleDateFilterChange(undefined, undefined, value)}
                    className="border-0"
                  >
                    <Option value="Days">Days</Option>
                    <Option value="Weeks">Weeks</Option>
                    <Option value="Months">Months</Option>
                  </Select>
                </div>
                <div className="bg-blue-100 text-blue-700 px-4 py-3 rounded-xl font-medium">
                  {formatDisplayDate(dateRange.start)} - {formatDisplayDate(dateRange.end)}
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="text-sm text-slate-500">Last updated: {dayjs().format('HH:mm:ss')}</div>
                <Button
                  type="primary"
                  icon={<SettingOutlined />}
                  onClick={() => setViewMode('setup')}
                  className="bg-gradient-to-r from-purple-500 to-indigo-600 border-0 shadow-lg hover:shadow-xl"
                >
                  Configure
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-6">
          <Row gutter={[24, 24]}>
            {enabledWidgets.map((widget) => (
              <Col key={widget.id} span={widget.id === 'quote_actions' ? 24 : 12}>
                {/* Quote widgets only */}
                {widget.id === 'quote_actions' &&
                  renderWidgetCard(
                    widget,
                    <div className="p-6 bg-gradient-to-br from-slate-50 to-emerald-50">
                      <Row gutter={[16, 16]}>
                        <Col span={6}>
                          <Button
                            size="large"
                            type="primary"
                            block
                            icon={<PlusOutlined />}
                            disabled
                            className="h-16 bg-gradient-to-r from-emerald-500 to-teal-600 border-0 text-lg font-semibold shadow-lg"
                          >
                            Create Quote
                          </Button>
                        </Col>
                        <Col span={6}>
                          <Button
                            block
                            icon={<EditOutlined />}
                            size="large"
                            disabled
                            className="h-16 border-2 border-emerald-300 text-emerald-600 text-lg font-semibold"
                          >
                            Quote Templates
                          </Button>
                        </Col>
                        <Col span={6}>
                          <Button
                            block
                            icon={<CalculatorOutlined />}
                            size="large"
                            disabled
                            className="h-16 border-2 border-teal-300 text-teal-600 text-lg font-semibold"
                          >
                            Price Calculator
                          </Button>
                        </Col>
                        <Col span={6}>
                          <Button
                            block
                            icon={<DollarOutlined />}
                            size="large"
                            disabled
                            className="h-16 border-2 border-cyan-300 text-cyan-600 text-lg font-semibold"
                          >
                            Pricing Rules
                          </Button>
                        </Col>
                      </Row>
                    </div>
                  )}
                {/* Add more quote widgets here as needed */}
              </Col>
            ))}
          </Row>
        </div>
      </div>
    );
  };

  // Render the appropriate view
  if (viewMode === 'setup') {
    return renderSetupScreen();
  }
  return renderDashboard();
};

export default QuoteWorkspace;
