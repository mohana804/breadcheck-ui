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
  BellOutlined,
  FolderOutlined,
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  FileProtectOutlined,
  ReloadOutlined,
  DownOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  FileOutlined,
  MessageOutlined,
  HomeOutlined,
  ThunderboltOutlined,
  RocketOutlined,
  CrownOutlined,
  FilterOutlined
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
  Tabs,
  Popover
} from 'antd';
import type { MenuProps } from 'antd';
import axios from 'axios';
import dayjs, { Dayjs } from 'dayjs';
import { isEmpty } from 'lodash';
import { useRouter } from 'next/navigation';

import ContractFormModal from '@/components/clm/contract/modalForm/FormModal';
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

// Filter interface
interface FilterOptions {
  dateFilterType: 'Last' | 'First' | 'Next';
  dateFilterValue: number;
  dateFilterUnit: 'Days' | 'Weeks' | 'Months' | 'Quarter' | 'HalfYear' | 'Year';
  contractType: string;
  status: string;
  owner: string;
}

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

interface ContractWorkspaceProps {
  title?: string;
}

const ContractWorkspace: React.FC<ContractWorkspaceProps> = ({
  title = 'Contract Workspace'
}) => {
  const router = useRouter();

  // Remove activeTab, quoteWidgets, and all quote logic
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');

  // Enhanced filter states
  const [filters, setFilters] = useState<FilterOptions>({
    dateFilterType: 'Last',
    dateFilterValue: 7,
    dateFilterUnit: 'Days',
    contractType: '',
    status: '',
    owner: ''
  });

  const [dateRange, setDateRange] = useState<{ start: Dayjs; end: Dayjs }>({
    start: dayjs().subtract(7, 'days'),
    end: dayjs()
  });

  // State variables
  const [recentlyViewedData, setRecentlyViewedData] = useState<any[]>([]);
  const [draftsData, setDraftsData] = useState<any[]>([]);
  const [expiringData, setExpiringData] = useState<any[]>([]);
  const [myDocuments, setMyDocuments] = useState<any[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any; initialValues?: any; title?: string }>();

  // Widget configuration state
  const [contractWidgets, setContractWidgets] = useState<DashboardWidget[]>([
    {
      id: 'common_actions',
      title: 'Quick Actions',
      description: 'Create or manage contract actions',
      icon: <RocketOutlined />,
      enabled: true,
      order: 1,
      color: 'bg-gradient-to-br from-blue-500 to-indigo-600'
    },
    {
      id: 'draft_contracts',
      title: 'Draft Contracts',
      description: 'Contracts in draft status',
      icon: <FileProtectOutlined />,
      enabled: true,
      order: 2,
      color: 'bg-gradient-to-br from-orange-500 to-red-600'
    },
    {
      id: 'recent_activities',
      title: 'Recent Activities',
      description: 'Latest contract activities and changes',
      icon: <ThunderboltOutlined />,
      enabled: true,
      order: 3,
      color: 'bg-gradient-to-br from-purple-500 to-pink-600'
    },
    {
      id: 'recently_viewed',
      title: 'Recently Viewed',
      description: 'Recently accessed contracts',
      icon: <EyeOutlined />,
      enabled: true,
      order: 4,
      color: 'bg-gradient-to-br from-green-500 to-teal-600'
    },
    {
      id: 'my_documents',
      title: 'My Documents',
      description: 'Contract documents and attachments',
      icon: <FolderOutlined />,
      enabled: true,
      order: 5,
      color: 'bg-gradient-to-br from-cyan-500 to-blue-600'
    },
    {
      id: 'expiring_contracts',
      title: 'Expiring Contracts',
      description: 'Contracts nearing expiration',
      icon: <ExclamationCircleOutlined />,
      enabled: true,
      order: 6,
      color: 'bg-gradient-to-br from-red-500 to-pink-600'
    },
    {
      id: 'alerts',
      title: 'Alerts & Notifications',
      description: 'Important notifications and warnings',
      icon: <BellOutlined />,
      enabled: true,
      order: 7,
      color: 'bg-gradient-to-br from-yellow-500 to-orange-600'
    }
  ]);

  // Only contract widgets
  const currentWidgets = contractWidgets;

  // Widget toggle handler
  const handleWidgetToggle = useCallback((widgetId: string, checked: boolean): void => {
    setContractWidgets((prev) =>
      prev.map((widget) => (widget.id === widgetId ? { ...widget, enabled: checked } : widget))
    );
  }, []);

  //API queries
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  // Fixed filter clauses with proper dependencies
  const {
    filter: recentContractFilterClauses,
    data: recentContractData,
    isLoading: recentContractsLoading
  } = useFilterClm({ type: 'contractactivity' });

  const {
    filter: draftContractFilterClauses,
    data: draftContractData,
    isLoading: draftContractsLoading
  } = useFilterClm({ type: clm_types.contracts });

  const {
    filter: expiringContractFilterClauses,
    data: expiringContractData,
    isLoading: expiringContractsLoading
  } = useFilterClm({ type: clm_types.contracts });

  const {
    filter: myDocsFilterClauses,
    data: myContractDocuments,
    isLoading: myDocumentsLoading
  } = useFilterClm({ type: 'contract-agreements' });

  // Derived state
  const enabledWidgets = useMemo(
    () => currentWidgets.filter((w) => w.enabled).sort((a, b) => a.order - b.order),
    [currentWidgets]
  );

  const TypeOptions = selectOptionsQuery?.data?.[SelectionNames.Clm.Contract.type] || [];
  const StatusOptions = selectOptionsQuery?.data?.[SelectionNames.Clm.Contract.status] || [];
  const isTypeOptionsLoading = selectOptionsQuery.isLoading || selectOptionsQuery.isFetching;

  // Date filter functions
  const updateDateRange = (
    type: typeof filters.dateFilterType,
    value: number,
    unit: typeof filters.dateFilterUnit
  ): void => {
    let start: Dayjs;
    let end: Dayjs;
    const today = dayjs();

    switch (type) {
      case 'Last':
        end = today;
        if (unit === 'Quarter') {
          start = today.subtract(value * 3, 'month');
        } else if (unit === 'HalfYear') {
          start = today.subtract(value * 6, 'month');
        } else if (unit === 'Year') {
          start = today.subtract(value, 'year');
        } else {
          // Handle standard dayjs units
          const dayjsUnit = unit === 'Days' ? 'day' : unit === 'Weeks' ? 'week' : 'month';
          start = today.subtract(value, dayjsUnit);
        }
        break;
      case 'Next':
        start = today;
        if (unit === 'Quarter') {
          end = today.add(value * 3, 'month');
        } else if (unit === 'HalfYear') {
          end = today.add(value * 6, 'month');
        } else if (unit === 'Year') {
          end = today.add(value, 'year');
        } else {
          // Handle standard dayjs units
          const dayjsUnit = unit === 'Days' ? 'day' : unit === 'Weeks' ? 'week' : 'month';
          end = today.add(value, dayjsUnit);
        }
        break;
      case 'First':
        if (unit === 'Quarter') {
          // Get start of current quarter
          const currentQuarter = Math.floor(today.month() / 3);
          start = today.month(currentQuarter * 3).startOf('month');
          end = start.add(value * 3, 'month');
        } else if (unit === 'HalfYear') {
          start = today.startOf('year');
          end = start.add(value * 6, 'month');
        } else if (unit === 'Year') {
          start = today.startOf('year');
          end = start.add(value, 'year');
        } else {
          // Handle standard dayjs units
          const dayjsUnit = unit === 'Days' ? 'day' : unit === 'Weeks' ? 'week' : 'month';
          start = today.startOf(dayjsUnit);
          end = start.add(value, dayjsUnit);
        }
        break;
      default:
        // Default case for backward compatibility
        if (unit === 'Quarter') {
          start = today.subtract(value * 3, 'month');
        } else if (unit === 'HalfYear') {
          start = today.subtract(value * 6, 'month');
        } else if (unit === 'Year') {
          start = today.subtract(value, 'year');
        } else {
          const dayjsUnit = unit === 'Days' ? 'day' : unit === 'Weeks' ? 'week' : 'month';
          start = today.subtract(value, dayjsUnit);
        }
        end = today;
    }

    setDateRange({ start, end });
  };

  const handleFilterChange = (key: keyof FilterOptions, value: any): void => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);

    if (['dateFilterType', 'dateFilterValue', 'dateFilterUnit'].includes(key)) {
      updateDateRange(newFilters.dateFilterType, newFilters.dateFilterValue, newFilters.dateFilterUnit);
    }

    // Manually trigger fetch after state updates
    setTimeout(() => {
      fetchData();
    }, 100);
  };

  // Function to fetch data with proper filter parameters
  const fetchData = () => {
    setIsRefreshing(true);
    const currentUser = getLocalStorage('email');

    // Convert date range to Unix timestamps
    const startDate = mapToUnixDate(dateRange.start);
    const endDate = mapToUnixDate(dateRange.end);

    // Build filter options
    const baseFilterOptions = {
      createdBy: filters.owner || currentUser,
      ...(filters.contractType && { type: filters.contractType }),
      ...(filters.status && { status: filters.status })
    };

    // Recent activities filter
    if (recentContractFilterClauses) {
      recentContractFilterClauses({
        options: {
          ...baseFilterOptions,
          activity: 'View'
        },
        page: 0,
        size: 5
      });
    }

    // Draft contracts filter
    if (draftContractFilterClauses) {
      draftContractFilterClauses({
        options: {
          ...baseFilterOptions,
          isActive: true,
          status: filters.status || 'draft'
        },
        page: 0,
        size: 5
      });
    }

    // Expiring contracts filter
    if (expiringContractFilterClauses) {
      const futureDate = mapToUnixDate(dayjs().add(30, 'days')); // Next 30 days
      expiringContractFilterClauses({
        options: {
          ...baseFilterOptions,
          isActive: true,
          contractEndDate: futureDate
        },
        page: 0,
        size: 5
      });
    }

    // My documents filter
    if (myDocsFilterClauses) {
      myDocsFilterClauses({
        options: {
          ...baseFilterOptions,
          isActive: true
        },
        page: 0,
        size: 5
      });
    }

    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const getRelativeTime = (dateStr: string): string => {
    const date = dayjs(dateStr);
    const now = dayjs();
    const diffHours = now.diff(date, 'hours');
    const diffDays = now.diff(date, 'days');
    const diffWeeks = now.diff(date, 'weeks');

    if (diffHours < 24) {
      return diffHours <= 1 ? 'Viewed 1 hour ago' : `Viewed ${diffHours} hours ago`;
    } else if (diffDays < 7) {
      return diffDays === 1 ? 'Viewed 1 day ago' : `Viewed ${diffDays} days ago`;
    } else if (diffWeeks < 4) {
      return diffWeeks === 1 ? 'Viewed 1 week ago' : `Viewed ${diffWeeks} weeks ago`;
    } else {
      return `Viewed on ${date.format('MM/DD/YYYY')}`;
    }
  };

  const formatDisplayDate = (date: Dayjs): string => {
    return date.format('MM/DD/YYYY');
  };

  // Transform recently viewed data
  const transformedRecentlyViewed = useMemo(() => {
    return recentlyViewedData.map((item, index) => ({
      name: item.name || `Contract ${index + 1}`,
      viewedTime: getRelativeTime(item.createdDate || item.updatedDate),
      avatar: undefined,
      color: undefined
    }));
  }, [recentlyViewedData]);

  // Filter popover content
  const renderFilterPopover = () => (
    <div className="w-80 p-4">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Date Filter</label>
          <div className="flex space-x-2 mb-2">
            <Select
              value={filters.dateFilterType}
              size="small"
              style={{ width: 80 }}
              onChange={(value) => handleFilterChange('dateFilterType', value)}
            >
              <Option value="Last">Last</Option>
              <Option value="Next">Next</Option>
              <Option value="First">First</Option>
            </Select>
            <InputNumber
              value={filters.dateFilterValue}
              size="small"
              style={{ width: 60 }}
              min={1}
              max={365}
              onChange={(value) => handleFilterChange('dateFilterValue', value || 1)}
            />
            <Select
              value={filters.dateFilterUnit}
              size="small"
              style={{ width: 90 }}
              onChange={(value) => handleFilterChange('dateFilterUnit', value)}
            >
              <Option value="Days">Days</Option>
              <Option value="Weeks">Weeks</Option>
              <Option value="Months">Months</Option>
              <Option value="Quarter">Quarter</Option>
              <Option value="HalfYear">Half Year</Option>
              <Option value="Year">Year</Option>
            </Select>
          </div>
          <div className="text-xs text-slate-500 bg-blue-50 p-2 rounded">
            {formatDisplayDate(dateRange.start)} - {formatDisplayDate(dateRange.end)}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Contract Type</label>
          <Select
            value={filters.contractType}
            placeholder="Select type"
            size="small"
            style={{ width: '100%' }}
            allowClear
            onChange={(value) => handleFilterChange('contractType', value)}
            loading={isTypeOptionsLoading}
          >
            {TypeOptions.map((option: any) => (
              <Option key={option.selectValue} value={option.selectValue}>
                {option.displayName}
              </Option>
            ))}
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
          <Select
            value={filters.status}
            placeholder="Select status"
            size="small"
            style={{ width: '100%' }}
            allowClear
            onChange={(value) => handleFilterChange('status', value)}
            loading={isTypeOptionsLoading}
          >
            {StatusOptions.map((option: any) => (
              <Option key={option.selectValue} value={option.selectValue}>
                {option.displayName}
              </Option>
            ))}
          </Select>
        </div>

        {/* <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Owner</label>
          <Input
            value={filters.owner}
            placeholder="Enter owner email"
            size="small"
            onChange={(e) => handleFilterChange('owner', e.target.value)}
          />
        </div> */}

        <div className="flex justify-between pt-2 border-t">
          <Button
            size="small"
            onClick={() => {
              setFilters({
                dateFilterType: 'Last',
                dateFilterValue: 7,
                dateFilterUnit: 'Days',
                contractType: '',
                status: '',
                owner: ''
              });
              updateDateRange('Last', 7, 'Days');
              fetchData();
            }}
          >
            Reset
          </Button>
          <Button type="primary" size="small" onClick={fetchData}>
            Apply Filters
          </Button>
        </div>
      </div>
    </div>
  );

  // Effects
  useEffect(() => {
    updateDateRange(filters.dateFilterType, filters.dateFilterValue, filters.dateFilterUnit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  // Initial data fetch - only run once
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 100); // Small delay to ensure hooks are ready

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array - only run once

  // Update data when API responses change
  useEffect(() => {
    if (!isEmpty(recentContractData?.data)) {
      setRecentlyViewedData(recentContractData.data);
    }
  }, [recentContractData]);

  useEffect(() => {
    if (!isEmpty(expiringContractData?.data)) {
      setExpiringData(expiringContractData.data);
    }
  }, [expiringContractData]);

  useEffect(() => {
    if (!isEmpty(draftContractData?.data)) {
      setDraftsData(draftContractData.data);
    }
  }, [draftContractData]);

  useEffect(() => {
    if (!isEmpty(myContractDocuments?.data)) {
      setMyDocuments(myContractDocuments.data);
    }
  }, [myContractDocuments]);

  const renderWidgetCard = (widget: DashboardWidget, children: React.ReactNode): JSX.Element => {
    const getRecordCount = () => {
      switch (widget.id) {
        case 'recently_viewed':
          return transformedRecentlyViewed.length;
        case 'draft_contracts':
          return draftsData.length;
        case 'expiring_contracts':
          return expiringData.length;
        case 'my_documents':
          return myDocuments.length;
        default:
          return 0;
      }
    };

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
                {['recently_viewed', 'draft_contracts', 'expiring_contracts', 'my_documents'].includes(widget.id) && (
                  <div className="text-xs text-slate-500 font-medium">{getRecordCount()} Records</div>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Space size={4}>
                <Tooltip title="Refresh">
                  <Button
                    type="text"
                    size="small"
                    icon={<ReloadOutlined spin={isRefreshing} />}
                    className="text-slate-400 hover:text-green-600 hover:bg-green-50 transition-all duration-200"
                    onClick={fetchData}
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
                  Configure widgets for your contract workspace dashboard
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
                <span className="text-xl font-bold text-slate-800">Available Contract Widgets</span>
              </div>
            }
            className="shadow-xl border-0"
            headStyle={{
              background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
              borderBottom: '1px solid #e2e8f0'
            }}
          >
            <Text type="secondary" className="block mb-6 text-base">
              Select and configure widgets that will appear on your contract dashboard. Toggle switches to
              enable/disable widgets.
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

  const renderDashboard = (): JSX.Element => {
    const dropdownMenu: MenuProps = {
      items: TypeOptions.map((option: any) => ({
        key: option.selectValue,
        label: option.displayName,
        onClick: () => {
          setModalState({
            mode: Mode.Create,
            initialValues: {
              type: option.selectValue,
              typeDisplayName: option.displayName
            }
          });
        }
      }))
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        {/* Enhanced Header */}
        <div className="bg-white shadow-lg border-b border-slate-200">
          <div className="px-6 py-4">
            {/* Main Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <CrownOutlined className="text-xl text-white" />
                </div>
                <div>
                  <Title level={4} className="!mb-1 !text-slate-800">
                    {title}
                  </Title>
                  <Text className="text-sm text-slate-600">Welcome back! Manage your contracts efficiently</Text>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                {/* Quick Actions moved beside refresh */}
                <Dropdown
                  key="addCrmEntityButton"
                  menu={dropdownMenu}
                  trigger={['hover']}
                  disabled={isTypeOptionsLoading}
                >
                  <Button
                    type="primary"
                    icon={isTypeOptionsLoading ? <Spin size="small" /> : <PlusOutlined />}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 border-0 shadow-md hover:shadow-lg"
                  >
                    Create <DownOutlined />
                  </Button>
                </Dropdown>
                <Button
                  icon={<EditOutlined />}
                  onClick={() => router.replace(`${RouteNames.Template}?source=workspace`)}
                  className="border-orange-300 text-orange-600 hover:bg-orange-50"
                >
                  Templates
                </Button>
                <Button
                  icon={<FileTextOutlined />}
                  onClick={() => router.replace(`${RouteNames.Clm.clause}?source=workspace`)}
                  className="border-green-300 text-green-600 hover:bg-green-50"
                >
                  Clauses
                </Button>

                <Button
                  type="text"
                  icon={<ReloadOutlined spin={isRefreshing} />}
                  onClick={fetchData}
                  className="hover:bg-green-50 hover:text-green-600 transition-colors"
                >
                  Refresh
                </Button>
                <Input.Search placeholder={`Search contracts...`} style={{ width: 280 }} className="rounded-xl" />
              </div>
            </div>

            {/* Enhanced Filter Controls */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Popover
                  content={renderFilterPopover()}
                  title="Advanced Filters"
                  trigger="click"
                  placement="bottomLeft"
                >
                  <Button
                    icon={<FilterOutlined />}
                    className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 border-slate-300"
                  >
                    <CalendarOutlined />
                    <span>Filters</span>
                    {(filters.contractType || filters.status || filters.owner) && (
                      <span className="ml-1 w-2 h-2 bg-blue-500 rounded-full"></span>
                    )}
                  </Button>
                </Popover>

                <div className="bg-blue-100 text-blue-700 px-4 py-2 rounded-xl font-medium text-sm">
                  {formatDisplayDate(dateRange.start)} - {formatDisplayDate(dateRange.end)}
                </div>

                {/* Active Filter Tags */}
                {filters.contractType && (
                  <Tag closable onClose={() => handleFilterChange('contractType', '')} color="blue">
                    Type: {TypeOptions.find((opt) => opt.selectValue === filters.contractType)?.displayName}
                  </Tag>
                )}
                {filters.status && (
                  <Tag closable onClose={() => handleFilterChange('status', '')} color="green">
                    Status: {StatusOptions.find((opt) => opt.selectValue === filters.status)?.displayName}
                  </Tag>
                )}
                {filters.owner && (
                  <Tag closable onClose={() => handleFilterChange('owner', '')} color="purple">
                    Owner: {filters.owner}
                  </Tag>
                )}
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
            {enabledWidgets
              .filter((widget) => widget.id !== 'common_actions')
              .map((widget) => (
                <Col key={widget.id} span={12}>
                  {widget.id === 'recent_activities' &&
                    renderWidgetCard(
                      widget,
                      <Table
                        loading={recentContractsLoading}
                        table={{
                          columnDefs: mapTableColumns({
                            fields: activityColumns,
                            onView: (id: string) => router.replace(`clm/contract/${id}?source=workspace`)
                          }),
                          rowData: recentlyViewedData
                        }}
                      />
                    )}
                  {widget.id === 'recently_viewed' &&
                    renderWidgetCard(
                      widget,
                      <div
                        style={{ height: '320px', overflowY: 'auto' }}
                        className="bg-gradient-to-b from-white to-slate-50"
                      >
                        {recentContractsLoading ? (
                          <div className="flex items-center justify-center h-full">
                            <Spin size="large" />
                          </div>
                        ) : transformedRecentlyViewed.length > 0 ? (
                          transformedRecentlyViewed.map((item, index) => <RecentlyViewedItem key={index} item={item} />)
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full text-slate-500">
                            <EyeOutlined className="text-6xl mb-4 text-slate-300" />
                            <span className="text-lg font-medium">No recently viewed contracts</span>
                            <span className="text-sm">Start exploring to see your activity here</span>
                          </div>
                        )}
                      </div>
                    )}
                  {widget.id === 'draft_contracts' &&
                    renderWidgetCard(
                      widget,
                      <Table
                        loading={draftContractsLoading}
                        table={{
                          columnDefs: mapTableColumns({
                            fields: getContractMetadata({}),
                            onView: (id: string) => router.replace(`clm/contract/${id}?source=workspace`)
                          }),
                          rowData: draftsData
                        }}
                      />
                    )}
                  {widget.id === 'expiring_contracts' &&
                    renderWidgetCard(
                      widget,
                      <Table
                        loading={expiringContractsLoading}
                        table={{
                          columnDefs: mapTableColumns({
                            fields: getContractMetadata({}),
                            onView: (id: string) => router.replace(`clm/contract/${id}?source=workspace`)
                          }),
                          rowData: expiringData
                        }}
                      />
                    )}
                  {widget.id === 'my_documents' &&
                    renderWidgetCard(
                      widget,
                      <div
                        style={{ height: '320px', overflowY: 'auto' }}
                        className="bg-gradient-to-b from-white to-slate-50"
                      >
                        {myDocumentsLoading ? (
                          <div className="flex items-center justify-center h-full">
                            <Spin size="large" />
                          </div>
                        ) : myDocuments.length > 0 ? (
                          <div className="divide-y divide-slate-100">
                            {myDocuments.map((doc) => (
                              <DocumentItem key={doc.id} doc={doc} />
                            ))}
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full text-slate-500">
                            <FolderOutlined className="text-6xl mb-4 text-slate-300" />
                            <span className="text-lg font-medium mb-2">No documents found</span>
                            <span className="text-sm mb-4">Upload your first document to get started</span>
                            <Button
                              type="primary"
                              icon={<PlusOutlined />}
                              className="bg-gradient-to-r from-blue-500 to-indigo-600 border-0 shadow-lg hover:shadow-xl"
                            >
                              Upload Document
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  {widget.id === 'alerts' &&
                    renderWidgetCard(
                      widget,
                      <div className="p-6 bg-gradient-to-b from-white to-amber-50">
                        <Alert
                          message={<span className="font-semibold">Contract approval pending</span>}
                          description="C-2025-002 requires your approval"
                          type="warning"
                          showIcon
                          action={
                            <Button
                              size="small"
                              type="primary"
                              onClick={() => router.replace(`${RouteNames.Clm.contract}?source=workspace`)}
                              className="bg-orange-500 border-0 hover:bg-orange-600"
                            >
                              Review Now
                            </Button>
                          }
                          className="mb-4 border-orange-200 bg-orange-50"
                        />
                        <Alert
                          message={<span className="font-semibold">Contract expiring soon</span>}
                          description="3 contracts expire within next 30 days"
                          type="info"
                          showIcon
                          action={
                            <Button
                              size="small"
                              type="primary"
                              onClick={() => router.replace(`${RouteNames.Clm.contract}?source=workspace`)}
                              className="bg-blue-500 border-0 hover:bg-blue-600"
                            >
                              View All
                            </Button>
                          }
                          className="border-blue-200 bg-blue-50"
                        />
                      </div>
                    )}
                </Col>
              ))}
          </Row>
        </div>
      </div>
    );
  };

  // Render the appropriate view
  if (viewMode === 'setup') {
    return (
      <>
        {renderSetupScreen()}
        <ContractFormModal
          key={'Modal-contract'}
          open={!!modalState}
          mode={Mode.Create}
          contractType={modalState?.initialValues?.type}
          onRefetchData={fetchData}
          editedData={null}
          onClose={() => setModalState(undefined)}
          typeDisplayName={modalState?.initialValues?.typeDisplayName}
        />
      </>
    );
  }

  return (
    <>
      {renderDashboard()}
      <ContractFormModal
        key={'Modal-contract'}
        open={!!modalState}
        mode={Mode.Create}
        contractType={modalState?.initialValues?.type}
        onRefetchData={fetchData}
        editedData={null}
        onClose={() => setModalState(undefined)}
        typeDisplayName={modalState?.initialValues?.typeDisplayName}
      />
    </>
  );
};

export default ContractWorkspace;
