import React, { ReactNode, useState } from 'react';

import {
  DownOutlined,
  EllipsisOutlined,
  ExportOutlined,
  FilterOutlined,
  ImportOutlined,
  LayoutOutlined,
  ReloadOutlined
} from '@ant-design/icons';
import { Button, Dropdown, Flex, MenuProps, Popover, Space, theme, Upload } from 'antd';
import axios from 'axios';
import { debounce } from 'lodash';
import styled from 'styled-components';

import CustomButton from '@/components/custom/Button';
import { SearchBox } from '@/components/custom/Input';
import { Text } from '@/components/custom/Typography';
import { EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useUploadFileMutation } from '@/redux/actions';
import { getLocalStorage } from '@/utils/localStorage';

import FilterForm from '../form/FilterForm';
import ModalConfirm from '../modal/ModalConfirm';

/* eslint-disable */
export type TableActionsProps = {
  // just add action corespond to each below props:
  title?: string;
  description?: string;
  leftActions?: React.ReactNode;
  rightActions?: React.ReactNode;
  moreActions?: MenuProps;
  numBulkItems?: number;
  objectName?: string;
  onSearch?: (filterValues: any) => void; // This is already defined
  hiddenDropdown?: boolean;
  dropdownOptions?: MenuProps['items'];
  defaultFilterValue?: any;
  isNLPSearch?: boolean;
  options?: Array<{ value: string; label: ReactNode }>;
  loading?: boolean;

  onReload?: () => any;
  onFilter?: (options: any) => any;
  onClickFilter?: () => any;
  onExecuteBulkActions?: (action: string) => any;
  onSearchValueChange?: (val: string) => any;
  onCreate?: () => any;
};
/* eslint-enable */

export const TableActionButtonStyled = styled(Button)`
  width: 32px !important;
  height: 32px !important;
  padding: 4px 8px !important;
  border-radius: 6px;
  border: ${(props) => props.theme.antd.colorBorderBotChat};
  background: ${(props) => (props.type !== 'primary' ? props.theme.antd.colorBackgroundBotChat : null)};
  color: ${(props) => (props.type !== 'primary' ? props.theme.antd.colorTextBase : null)};
  padding-inline: revert !important;
`;

const TableActions: React.FC<TableActionsProps> = ({ ...props }) => {
  const { token: themeToken } = theme.useToken();
  const {
    title,
    description,
    numBulkItems,
    objectName = EntityNames.Setup.product,
    defaultFilterValue,
    hiddenDropdown,
    onExecuteBulkActions,
    onReload,
    onSearchValueChange,
    onFilter,
    onSearch, // Add this to destructuring
    onClickFilter,
    onCreate,
    leftActions,
    rightActions,
    dropdownOptions,
    isNLPSearch = false,
    options,
    loading = false
  } = props;

  const [defaultFileList, setDefaultFileList] = useState([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [modalDeleteOpen, setModalDeleteOpen] = useState(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debounceSearchText = debounce((value) => onSearchValueChange?.(value), 500);

  const [uploadFile] = useUploadFileMutation();

  const uploadFileHandler = async (options: any) => {
    const { onSuccess, onError, file } = options;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('sheetName', objectName);
    try {
      const response: any = await uploadFile(formData);
      dispatchResponseMessage({
        response: '',
        entity: 'Upload',
        messageType: 'info',
        name: '',
        infoMessage: <>{response?.data?.message}</>
      });
      onSuccess('Ok');
    } catch (err) {
      const error = new Error('Some error');
      onError({ err: error });
    }
  };

  const handleOnChange = ({ fileList }: any) => {
    setDefaultFileList(fileList);
  };

  const onDownloadTemplateClick = () => {
    const token = getLocalStorage('accessToken');
    axios({
      data: [objectName],
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'POST',
      responseType: 'blob',
      url: `${process.env.NEXT_PUBLIC_METABENCH_URI}/download-template`
    }).then((response) => {
      // For Xlsx
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${objectName}.xlsx`);
      document.body.appendChild(link);
      link.click();
    });
  };

  const onExportClick = () => {
    const token = getLocalStorage('accessToken');
    axios({
      data: { apiName: objectName, filters: {} },
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'POST',
      responseType: 'blob',
      url: `${process.env.NEXT_PUBLIC_METABENCH_URI}/files/export/standard`
    }).then((response) => {
      // For Xlsx
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${objectName}.xlsx`);
      document.body.appendChild(link);
      link.click();
    });
  };

  const defaultOptions: MenuProps['items'] = [
    {
      key: '1',
      label: (
        <Upload
          accept=".csv, .xls, .xlsx"
          customRequest={uploadFileHandler}
          onChange={handleOnChange}
          //listType="none"
          defaultFileList={defaultFileList}
          className="image-upload-grid"
          showUploadList={false}
        >
          <Text style={{ fontSize: 14, fontWeight: 400 }}>Import</Text>
        </Upload>
      ),
      icon: <ImportOutlined className="text-sm mr-2" />
    },
    {
      key: '2',
      label: <Text style={{ fontSize: 14, fontWeight: 400 }}>Export</Text>,
      icon: <ExportOutlined className="text-sm mr-2" />,
      onClick: onExportClick
    },
    {
      key: '3',
      label: <Text style={{ fontSize: 14, fontWeight: 400 }}>Template</Text>,
      icon: <LayoutOutlined className="text-sm mr-2" />,
      onClick: onDownloadTemplateClick
    }
  ];

  const handleClickBulkAction: MenuProps['onClick'] = (e) => {
    if (e.key === 'delete') {
      setModalDeleteOpen(true);
    }
  };

  const handleReload = () => {
    // Call the onReload function passed as a prop
    if (onReload) {
      onReload();
    }
  };

  // Updated handleFilter function to use onSearch if available, fallback to onFilter
  const handleFilter = (ops: any) => {
    if (onSearch) {
      onSearch(ops); // Use onSearch for new filter functionality
    } else if (onFilter) {
      onFilter(ops); // Fallback to existing onFilter for backward compatibility
    }
    setFilterOpen(false);
  };

  const handleConfirmDelete = () => {
    if (onExecuteBulkActions) {
      onExecuteBulkActions('delete');
      setModalDeleteOpen(false);
    }
  };

  return (
    <>
      <ModalConfirm
        bulk
        type="delete"
        entity={objectName}
        open={modalDeleteOpen}
        onCancel={() => setModalDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
      <Flex align="center" justify="space-between" className="mb-4">
        {title && (
          <Flex vertical>
            <Text level={3}>{title}</Text>
            <Text level={2} style={{ color: themeToken.colorTextDescription }}>
              {description}
            </Text>
          </Flex>
        )}
        <div>
          {numBulkItems !== undefined && numBulkItems > 0 && (
            <Flex gap={8} align="center">
              <Text style={{ color: themeToken.colorTextDescription }}>{numBulkItems} selected</Text>
              <Dropdown menu={{ items: [{ label: 'Delete', key: 'delete' }], onClick: handleClickBulkAction }}>
                <Button>
                  <Space>
                    Actions
                    <DownOutlined />
                  </Space>
                </Button>
              </Dropdown>
            </Flex>
          )}
          {leftActions}
        </div>

        <Flex gap="small" align="center">
          {rightActions}
          {(onFilter || onSearch || onClickFilter) && (
            <Popover
              open={filterOpen && !onClickFilter}
              arrow={false}
              onOpenChange={(o) => setFilterOpen(o)}
              content={<FilterForm objectName={objectName} onSearch={handleFilter} defaultValue={defaultFilterValue} />}
              trigger="click"
              placement="bottomRight"
            >
              <TableActionButtonStyled
                type="text"
                style={{ width: 'unset !important' }}
                size="small"
                icon={<FilterOutlined />}
                onClick={onClickFilter}
              >
                Filter
              </TableActionButtonStyled>
            </Popover>
          )}
          {onReload && (
            <TableActionButtonStyled
              size="small"
              icon={<ReloadOutlined />}
              onClick={handleReload}
              style={{ cursor: 'pointer' }}
              title="Reload data"
            />
          )}
          {onSearchValueChange && (
            <SearchBox
              placeholder="Search something"
              onChange={(e) => {
                debounceSearchText(e.target.value);
              }}
              isNLPSearch={isNLPSearch}
              options={options}
              loading={loading}
            />
          )}
          {!hiddenDropdown && (
            <Dropdown menu={{ items: [...defaultOptions, ...(dropdownOptions || [])] }} trigger={['click']}>
              <TableActionButtonStyled size="small" icon={<EllipsisOutlined />} />
            </Dropdown>
          )}
          {onCreate && (
            <CustomButton shape="default" size="middle" onClick={onCreate}>
              Create
            </CustomButton>
          )}
        </Flex>
      </Flex>
    </>
  );
};

export default TableActions;
