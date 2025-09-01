'use client';

import React from 'react';

import {
  LeftOutlined,
  DeleteOutlined,
  EditOutlined,
  PartitionOutlined,
  EllipsisOutlined,
  ReloadOutlined,
  HistoryOutlined,
  DownloadOutlined,
  FileDoneOutlined
} from '@ant-design/icons';
import { Breadcrumb, Button, Flex, Tooltip, Upload, UploadFile, theme, Dropdown, MenuProps, Popconfirm } from 'antd';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { map } from 'lodash';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import usePermissions from '@/hooks/usePermissions';
import { PermissionType } from '@/types/permissions';

import { Text } from '../../custom/Typography';

export type AdditionalPageHeaderBtn = {
  icon?: React.FC;
  onClick?: () => any;
  disable?: boolean;
  tooltip?: string;
  custom?: React.ReactNode;
};

type IHeadingButton = {
  icon?: React.ReactNode;
  name: React.ReactNode;
  disable?: boolean;
  isUploadFile?: boolean;
  onUpload?: (files: UploadFile[]) => any; // eslint-disable-line no-unused-vars
};

export type PageHeadingProps = {
  title: string;
  desc?: any;
  breadcrumb?: ItemType[];
  entityName?: string;
  additionalBtns?: AdditionalPageHeaderBtn[];
  isDisableDownload?: boolean;

  /* eslint-disable */
  primaryButton?: IHeadingButton;
  outlineButton?: IHeadingButton;
  resetButton?: IHeadingButton;
  customButtons?: React.ReactNode;
  /* eslint-enable */

  onClickApprovalWorkflow?: () => any;
  onClickPrimary?: () => any;
  onClickOutline?: () => any;
  onClickReset?: () => any;
  onClickEdit?: () => any;
  onClickDelete?: () => any;
  onClickHierarchy?: () => any;
  onHistoryModal?: () => any;
  onRefresh?: () => any;
  onDownload?: () => any;
  onBack?: () => any;
};

const PageHeading: React.FC<PageHeadingProps> = ({
  title,
  desc,
  entityName,
  breadcrumb,
  primaryButton,
  outlineButton,
  resetButton,
  customButtons,
  additionalBtns,
  isDisableDownload = true,
  onClickApprovalWorkflow,
  onClickPrimary,
  onClickOutline,
  onClickReset,
  onClickEdit,
  onClickDelete,
  onClickHierarchy,
  onHistoryModal,
  onRefresh,
  onDownload,
  onBack
}) => {
  const { token } = theme.useToken();
  const pathname = usePathname();
  const { entityPermission } = usePermissions(entityName);

  const defaultOptions: MenuProps['items'] = [
    {
      key: '1',
      label: <Text style={{ fontSize: 14, fontWeight: 400 }}>Refresh</Text>,
      icon: <ReloadOutlined className="text-sm mr-2" />,
      onClick: onRefresh,
      className: !onRefresh ? 'hidden' : ''
    },
    {
      key: '2',
      label: <Text style={{ fontSize: 14, fontWeight: 400 }}>View History</Text>,
      icon: <HistoryOutlined className="text-sm mr-2" />,
      onClick: onHistoryModal,
      className: !onHistoryModal ? 'hidden' : ''
    }
  ];

  const itemRender = (currentRoute: ItemType) => {
    // console.log(currentRoute?.href);

    return (
      <Link
        href={currentRoute?.href || pathname}
        style={{
          color: currentRoute?.href ? token.colorPrimary : token.colorText,
          fontSize: '14px',
          fontWeight: '400'
        }}
        onClick={currentRoute?.onClick}
      >
        {currentRoute.title}
      </Link>
    );
  };

  return (
    <Flex gap={token.paddingLG} className="mb-4 items-start">
      <Flex flex={1} justify="space-between" align="flex-start" gap={12}>
        <div>
          {breadcrumb && (
            <Breadcrumb
              items={breadcrumb}
              itemRender={itemRender}
              className="h-[35px] inline-flex items-center text-sm"
            />
          )}
          <Flex gap={8} align="center">
            {onBack && (
              <Button onClick={onBack} style={{ borderColor: token.colorBorder, color: token.colorTextLabel }}>
                <LeftOutlined />
              </Button>
            )}
            <Text style={{ fontSize: 24, fontWeight: 400 }}>{title}</Text>
            {desc && <Text style={{ color: token?.colorTextPlaceholder }}>{desc}</Text>}
          </Flex>
        </div>
        {customButtons && <>{customButtons}</>}
      </Flex>
      <>
        {onClickEdit || onClickDelete || onClickHierarchy || onHistoryModal || onDownload ? (
          <Flex
            className="h-[35px] items-center rounded-lg gap-1"
            style={{ border: `1px solid ${token.colorBorderSecondary}` }}
          >
            {map(
              additionalBtns,
              (btn) =>
                btn.custom || (
                  <Tooltip title={btn.tooltip}>
                    <Button
                      type="text"
                      shape="circle"
                      icon={btn?.icon && <btn.icon />}
                      onClick={btn.onClick}
                      disabled={btn.disable}
                    />
                  </Tooltip>
                )
            )}
            {onClickApprovalWorkflow && (
              <Tooltip title="Approval Workflow">
                <Button type="text" shape="circle" style={{ color: token.green }} icon={<FileDoneOutlined />} />
              </Tooltip>
            )}
            {onDownload && (
              <Tooltip title={isDisableDownload ? 'No Document' : 'Download'}>
                <Button
                  type="text"
                  shape="circle"
                  style={{ color: token.colorPrimary }}
                  icon={<DownloadOutlined />}
                  disabled={isDisableDownload}
                  onClick={onDownload}
                />
              </Tooltip>
            )}
            {onClickEdit && (
              <Tooltip title="Edit">
                <Button
                  type="text"
                  shape="circle"
                  style={{ color: token.orange }}
                  icon={<EditOutlined />}
                  disabled={!entityPermission || !entityPermission.permissionTypes?.includes(PermissionType.UPDATE)}
                  onClick={onClickEdit}
                />
              </Tooltip>
            )}
            {onClickHierarchy && (
              <Tooltip title="Hierarchy">
                <Button
                  type="text"
                  shape="circle"
                  style={{ color: token.colorInfo }}
                  icon={<PartitionOutlined />}
                  onClick={onClickHierarchy}
                />
              </Tooltip>
            )}
            {onClickDelete && (
              <Tooltip title="Delete">
                <Button
                  type="text"
                  shape="circle"
                  style={{ color: token.colorError }}
                  icon={<DeleteOutlined />}
                  disabled={!entityPermission || !entityPermission.permissionTypes?.includes(PermissionType.DELETE)}
                  onClick={onClickDelete}
                />
              </Tooltip>
            )}
            {(onRefresh || onHistoryModal) && (
              <Dropdown menu={{ items: defaultOptions }} trigger={['click']}>
                <Button type="text" shape="circle" icon={<EllipsisOutlined />} />
              </Dropdown>
            )}
          </Flex>
        ) : (
          <Flex gap={12}>
            {resetButton && (
              <Popconfirm
                title="Reset price profile"
                description="Are you sure to reset this Price Profile?"
                okText="Yes"
                cancelText="No"
                onConfirm={onClickReset}
              >
                <Button size="large" disabled={resetButton.disable} type="default" icon={resetButton.icon}>
                  {resetButton.name}
                </Button>
              </Popconfirm>
            )}
            {outlineButton && (
              <>
                {outlineButton?.onUpload ? (
                  <Upload
                    multiple
                    fileList={[]}
                    onChange={(e) => outlineButton.onUpload?.(e.fileList)}
                    showUploadList={false}
                  >
                    <Button
                      size="large"
                      disabled={outlineButton.disable}
                      onClick={onClickOutline}
                      type="default"
                      icon={outlineButton.icon}
                      loading={outlineButton.isUploadFile}
                    >
                      {outlineButton.name}
                    </Button>
                  </Upload>
                ) : (
                  <Button
                    size="large"
                    disabled={outlineButton.disable}
                    onClick={onClickOutline}
                    type="default"
                    icon={outlineButton.icon}
                  >
                    {outlineButton.name}
                  </Button>
                )}
              </>
            )}
            {primaryButton && (
              <>
                {primaryButton?.onUpload ? (
                  <Upload
                    multiple
                    fileList={[]}
                    onChange={(e) => primaryButton.onUpload?.(e.fileList)}
                    showUploadList={false}
                  >
                    <Button
                      size="large"
                      disabled={primaryButton.disable}
                      onClick={onClickPrimary}
                      type="primary"
                      icon={primaryButton.icon}
                    >
                      {primaryButton.name}
                    </Button>
                  </Upload>
                ) : (
                  <Button
                    size="large"
                    disabled={primaryButton.disable}
                    onClick={onClickPrimary}
                    type="primary"
                    icon={primaryButton.icon}
                  >
                    {primaryButton.name}
                  </Button>
                )}
              </>
            )}
          </Flex>
        )}
      </>
    </Flex>
  );
};

export default PageHeading;
