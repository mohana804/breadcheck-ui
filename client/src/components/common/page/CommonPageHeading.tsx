'use client';

import React from 'react';

import {
  BarChartOutlined,
  DeleteOutlined,
  EditOutlined,
  EllipsisOutlined,
  LeftOutlined,
  PartitionOutlined
} from '@ant-design/icons';
import {
  Breadcrumb,
  Button,
  ButtonProps,
  Flex,
  theme,
  Tooltip,
  TooltipProps,
  Dropdown,
  GlobalToken,
  DropdownProps
} from 'antd';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import usePermissions from '@/hooks/usePermissions';
import { PermissionType } from '@/types/permissions';

import { Text } from '../../custom/Typography';

import './page-heading.scss';

const iconButtonColors: (keyof GlobalToken)[] = [
  'colorPrimary',
  'colorError',
  'green',
  'purple',
  'orange',
  'colorInfo'
];

export type IconButton = {
  buttonProps?: ButtonProps;
  tooltipProps?: TooltipProps;
  buttonRenderer?: React.ReactNode;
};

export type CommonPageHeadingProps = {
  desc?: string;
  title: React.ReactNode;
  buttons?: React.ReactNode[];
  entityName?: string;
  breadcrumb?: ItemType[];
  isSeparate?: boolean;
  disablePermissions?: boolean;
  dropDownProps?: DropdownProps;
  onBack?: () => any;
  iconButtons?: (
    // eslint-disable-next-line no-unused-vars
    commonButtons: Record<'onEdit' | 'onDelete' | 'onGraph' | 'onReport', (cb: () => any) => IconButton>
  ) => IconButton[];
};

const CommonPageHeading: React.FC<CommonPageHeadingProps> = ({
  desc,
  title,
  buttons,
  isSeparate,
  entityName,
  breadcrumb,
  dropDownProps,
  disablePermissions,
  iconButtons,
  onBack
}) => {
  const { token } = theme.useToken();
  const pathname = usePathname();
  const { entityPermission } = usePermissions(entityName);

  const breadcrumbItemRender = (currentRoute: ItemType) => {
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

  const isActionDisable = (type: PermissionType) =>
    !disablePermissions && !!entityName && (!entityPermission || !entityPermission.permissionTypes?.includes(type));

  // eslint-disable-next-line no-unused-vars
  const commonButtons: Record<'onEdit' | 'onDelete' | 'onGraph' | 'onReport', (cb: () => any) => IconButton> = {
    onEdit: (callback) => ({
      buttonProps: {
        icon: <EditOutlined />,
        onClick: callback || (() => alert('Default Edit action')),
        disabled: isActionDisable(PermissionType.UPDATE)
      },
      tooltipProps: { title: 'Edit' }
    }),
    onDelete: (callback) => ({
      buttonProps: {
        icon: <DeleteOutlined />,
        onClick: callback || (() => alert('Default Delete action')),
        disabled: isActionDisable(PermissionType.DELETE)
      },
      tooltipProps: { title: 'Delete' }
    }),
    onGraph: (callback) => ({
      buttonProps: {
        icon: <PartitionOutlined />,
        onClick: callback || (() => alert('Default Delete action'))
      },
      tooltipProps: { title: 'Hierarchy' }
    }),
    onReport: (callback) => ({
      buttonProps: {
        icon: <BarChartOutlined />,
        onClick: callback || (() => alert('Default Delete action'))
      },
      tooltipProps: { title: 'Report' }
    })
  };

  return (
    <Flex
      className={`p-4 items-start justify-between rounded-lg ${!isSeparate ? 'rounded-bl-none rounded-br-none' : ''}`}
      style={{ background: token.colorBgBase }}
    >
      <Flex flex={1} justify="space-between" align="flex-start" gap={12} className="page-heading-title">
        <div className="w-full">
          {breadcrumb && (
            <Breadcrumb
              items={breadcrumb}
              itemRender={breadcrumbItemRender}
              className="inline-flex items-center text-sm"
            />
          )}
          <Flex gap={8} align="center" className="w-full">
            {onBack && (
              <Button
                icon={<LeftOutlined />}
                style={{ borderColor: token.colorBorder, color: token.colorTextLabel }}
                onClick={onBack}
              />
            )}
            <Text style={{ fontSize: 24, fontWeight: 400, width: '100%' }}>{title}</Text>
          </Flex>
          {desc && <Text style={{ color: token?.colorTextPlaceholder }}>{desc}</Text>}
        </div>
      </Flex>

      <Flex className="gap-3 items-center">
        {/* COMMON BUTTONs */}
        <Flex gap={12}>
          {buttons?.map((button, index) => (
            <React.Fragment key={`header-btn-${index}`}>{button}</React.Fragment>
          ))}
        </Flex>

        {/* ICON BUTTONS & DROPDOWN */}
        <Flex
          className="h-[35px] items-center rounded-lg gap-1"
          style={{ border: `1px solid ${token.colorBorderSecondary}` }}
        >
          {iconButtons?.(commonButtons).map((button, index) => (
            <React.Fragment key={Math.random()}>
              {button.buttonRenderer}
              {!button.buttonRenderer && (
                <Tooltip {...button.tooltipProps}>
                  <Button
                    type="text"
                    shape="circle"
                    style={{ color: token[iconButtonColors[index % iconButtonColors.length]] as string }}
                    {...button.buttonProps}
                  />
                </Tooltip>
              )}
            </React.Fragment>
          ))}
          {dropDownProps && (
            <Dropdown {...dropDownProps} trigger={['click']}>
              <Button type="text" shape="circle" icon={<EllipsisOutlined />} />
            </Dropdown>
          )}
        </Flex>
      </Flex>
    </Flex>
  );
};

export default CommonPageHeading;
