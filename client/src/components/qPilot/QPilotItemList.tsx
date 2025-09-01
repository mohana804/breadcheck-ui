import React from 'react';

import {
  CaretRightOutlined,
  CloseCircleFilled,
  DeleteOutlined,
  DeploymentUnitOutlined,
  DownloadOutlined,
  MessageOutlined,
  MoreOutlined,
  PushpinOutlined,
  StarOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { Button, Collapse, Dropdown, Flex, Skeleton, Tooltip, theme } from 'antd';
import { isEmpty } from 'lodash';
import Image from 'next/image';
import styled from 'styled-components';

import { ClmRenderType } from '@/constants/renderType';
import { IQPilotItem, QPilotItemType } from '@/types/qPilot';
import { classifyFileType, formatFileSize, groupItemsByRelativeTime } from '@/utils/commonUtils';

import { fileIcon } from './helper';
import Checkbox from '../custom/Checkbox';
import { Link, Text } from '../custom/Typography';

export const StyledItem = styled(Flex)<{ $status?: 'inprogress' | 'completed' }>`
  border-radius: 4px;
  align-items: center;
  justify-content: space-between;
  padding: 8px;
  margin-right: 8px;
  width: 100%;
  opacity: ${(props) => (props.$status !== 'inprogress' ? '' : '50%')};

  button.options {
    opacity: 0 !important;
  }

  &.active,
  &:hover {
    cursor: pointer;
    background: ${(props) => (props.$status !== 'inprogress' ? props.theme.antd.colorPrimaryBg : '')};
  }
`;

// eslint-disable-next-line
const HistoryItem: React.FC<{
  item: IQPilotItem;
  selectedId?: string;
  // eslint-disable-next-line no-unused-vars
  onAction?: (action: string, item: IQPilotItem) => any;
}> = ({ item, selectedId, onAction }) => {
  const { token } = theme.useToken();
  return (
    <StyledItem
      className="group"
      onClick={onAction ? () => onAction('select', item) : undefined}
      style={{ backgroundColor: selectedId === item.id ? token.controlItemBgActive : '' }}
    >
      <Flex gap={12}>
        <MessageOutlined className="text-base" />
        <Text>{item.name}</Text>
      </Flex>
      <div onClick={(e) => e.stopPropagation()}>
        <Dropdown
          className="opacity-0 group-hover:opacity-100"
          trigger={['click']}
          placement="bottomRight"
          menu={{
            items: [
              {
                key: item.pinned ? 'unpin' : 'pin',
                label: item.pinned ? 'Unpin' : 'Pin',
                icon: <PushpinOutlined />
              },
              {
                key: 'delete',
                label: 'Delete',
                icon: <DeleteOutlined />
              }
            ],
            onClick: onAction ? (info) => onAction(info.key, item) : undefined
          }}
        >
          <Button shape="circle" icon={<MoreOutlined />} type="text" />
        </Dropdown>
      </div>
    </StyledItem>
  );
};

export const FileItem: React.FC<{
  item: IQPilotItem;
  hideActions?: boolean;
  selectedFile?: any[];
  analyzedList?: any[];
  isSidebar?: boolean;
  onAction?: (action: string, item: IQPilotItem) => any; // eslint-disable-line
  onPreview?: (id: string, tab: ClmRenderType) => void; // eslint-disable-line
}> = ({ item, hideActions, selectedFile, analyzedList, isSidebar = false, onAction, onPreview }) => {
  const { file }: any = item;
  const { token } = theme.useToken();

  const fileType = classifyFileType(file?.type as string);
  const iconBgColor = () => {
    switch (fileType) {
      case 'DOC':
      case 'docx':
        return token.colorPrimaryBg;
      case 'csv':
      case 'xls':
      case 'xlsx':
      case 'xlsm':
      case 'xlsb':
        return token.colorSuccessBg;
      case 'pdf':
        return token.colorErrorBg;
      default:
        return '#E6F9F8';
    }
  };

  const children = (
    <StyledItem
      $status={item.status}
      onClick={onAction ? () => onAction('select', item) : undefined}
      className={`group ${(selectedFile && selectedFile.some((file) => file.id === item.id) && 'active') || (analyzedList && analyzedList.some((file) => file.id === item.id) && 'active')}`}
    >
      <Tooltip color="black" title={file?.name}>
        <Flex gap={12} style={{ width: `calc(100% - ${hideActions ? 0 : 40}px)` }}>
          <div className="p-2 rounded" style={{ background: iconBgColor(), color: '#FF3D57' }}>
            {fileIcon[fileType]}
          </div>
          <Flex vertical style={{ width: `calc(100% - 52px)` }}>
            <Flex justify="space-between" className="w-full">
              <Text level={2} ellipsis>
                {file?.name}
              </Text>
              {onPreview && (
                <Button
                  type="primary"
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={(e) => {
                    e.stopPropagation();
                    onPreview(item.id, ClmRenderType.InlineEdit);
                  }}
                />
              )}
              {item.status === 'inprogress' && fileIcon['inprogress']}
            </Flex>
            <Text level={1} className="font-normal text-xs text-neutral-400">
              {fileType} <span className="mx-2">{formatFileSize(file?.size) || ''}</span>
            </Text>
          </Flex>
        </Flex>
      </Tooltip>
      {!hideActions && (
        <div onClick={(e) => e.stopPropagation()}>
          <Dropdown
            className="opacity-0 group-hover:opacity-100"
            trigger={['click']}
            placement="bottomRight"
            menu={{
              items: [
                {
                  key: item.pinned ? 'unpin' : 'pin',
                  label: item.pinned ? 'Unpin' : 'Pin',
                  icon: <PushpinOutlined />
                },
                {
                  key: 'select',
                  label: 'Analyze',
                  icon: <DeploymentUnitOutlined />,
                  disabled: analyzedList && analyzedList.some((file) => file.id === item.id),
                  onClick: onAction && item.status !== 'inprogress' ? () => onAction('select', item) : undefined
                },
                {
                  key: 'download',
                  label: 'Download',
                  icon: <DownloadOutlined />
                },
                {
                  key: 'delete',
                  label: 'Delete',
                  icon: <DeleteOutlined />
                }
              ],
              onClick: onAction ? (info) => onAction(info.key, item) : undefined
            }}
          >
            <Button shape="circle" icon={<MoreOutlined />} type="text" />
          </Dropdown>
        </div>
      )}
    </StyledItem>
  );

  const SidebarCheckbox = (
    <Checkbox
      key={item.id}
      value={item}
      className="w-full"
      disabled={analyzedList && analyzedList.some((file) => file.id === item.id)}
    >
      {children}
    </Checkbox>
  );

  return file ? isSidebar ? SidebarCheckbox : children : <Text>File not found</Text>;
};

// eslint-disable-next-line
const TempFileItem: React.FC<{ item: IQPilotItem; onDelete: (item: IQPilotItem) => any }> = ({ item, onDelete }) => {
  const { file } = item;
  const { token } = theme.useToken();

  const fileType = classifyFileType(file?.type as string);
  const isImageFile = ['image', 'jpeg'].includes(fileType);

  return file ? (
    <Flex
      vertical
      style={{ background: token.colorFillSecondary }}
      className="h-[92px] w-[92px] p-1 rounded justify-between relative"
    >
      {isImageFile ? (
        <>
          <Image alt={file.name} src={URL.createObjectURL(file)} width={88} height={88} objectFit="cover" />
          <CloseCircleFilled onClick={() => onDelete(item)} className="absolute right-1 top-1 text-[12px] h-3" />
        </>
      ) : (
        <>
          <Flex gap={12} justify="space-between">
            {fileIcon[fileType]} <CloseCircleFilled onClick={() => onDelete(item)} className="text-[12px] h-3" />
          </Flex>
          <div className="text-left">
            <Text level={1} ellipsis>
              {file.name}
            </Text>
            <Text level={1} style={{ color: token.colorTextDescription, display: 'block' }}>
              {formatFileSize(file.size)}
            </Text>
          </div>
        </>
      )}
    </Flex>
  ) : (
    <Text>File not found</Text>
  );
};

type Props = {
  type: QPilotItemType;
  items: any[];
  loading?: boolean;
  isSidebar?: boolean;
  horizontal?: boolean;
  selectedFile?: string[];
  analyzedList?: string[];
  width?: number;
  showFAQs?: boolean; // New prop to toggle FAQ display
  selectedId?: string;
  onAction?: (actions: string, item: IQPilotItem) => any; // eslint-disable-line
};

const QPilotItemList: React.FC<Props> = ({
  type,
  items,
  loading,
  isSidebar = false,
  horizontal,
  selectedFile,
  analyzedList,
  width = 0,
  selectedId,
  onAction
}) => {
  const { token } = theme.useToken();
  const pinnedItems = items.filter((item) => item.pinned);
  const groupedItems = groupItemsByRelativeTime(
    type === QPilotItemType.History ? items.filter((item) => !item.pinned) : items,
    'updatedAt'
  );

  const renderOrtherItems = () => {
    return groupedItems.map((group) => (
      <>
        {!horizontal && <Text className="font-normal text-xs text-neutral-400">{group.duration}</Text>}
        <div
          className={`${width > 500 && type !== QPilotItemType.History ? 'grid grid-cols-2 gap-1 my-2 overflow-y-auto' : ''}`}
        >
          {group.items.map((item) => {
            if (type === QPilotItemType.History)
              return <HistoryItem key={item.id} item={item} onAction={onAction} selectedId={selectedId} />;
            else if (type === QPilotItemType.Files)
              return horizontal && onAction ? (
                <TempFileItem key={item.id} item={item} onDelete={(item) => onAction('delete', item)} />
              ) : (
                <FileItem
                  key={item.id}
                  item={item}
                  onAction={onAction}
                  selectedFile={selectedFile}
                  analyzedList={analyzedList}
                  isSidebar={isSidebar}
                />
              );
          })}
        </div>
      </>
    ));
  };
  return loading ? (
    <Skeleton active />
  ) : (
    <Flex vertical gap={4} className={'h-full w-full'}>
      <div style={{ height: '100%' }} className="overflow-auto">
        {isEmpty(items) ? (
          type === QPilotItemType.History && (
            <Text level={2} style={{ marginRight: 8 }}>
              Your history conversation will be shown here
            </Text>
          )
        ) : (
          <Flex vertical={!horizontal} gap={4}>
            {/* PINNED ITEMs */}
            {type === QPilotItemType.History && !isEmpty(pinnedItems) && (
              <>
                <Flex justify={'space-between'} className="p-2 pt-0">
                  <Text className="font-normal text-sm">
                    <StarOutlined className="text-base mr-2" style={{ color: token.colorWarning }} />
                    Favorite
                  </Text>
                  <Link className="text-sm" onClick={() => onAction?.('deleteAllFavorite', pinnedItems[0])}>
                    Delete All
                  </Link>
                </Flex>
                {pinnedItems.map((item) => (
                  <HistoryItem key={item.id} item={item} onAction={onAction} selectedId={selectedId} />
                ))}
              </>
            )}

            {/* OTHER ITEMS */}
            {type === QPilotItemType.History ? (
              <Collapse
                ghost
                defaultActiveKey={['conversations']}
                expandIcon={({ isActive }: { isActive?: boolean }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
                items={[
                  {
                    key: 'conversations',
                    label: (
                      <Flex justify={'space-between'}>
                        <Text level={4} className="text-sm">
                          Conversations
                        </Text>
                        <Link
                          className="text-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          Delete All
                        </Link>
                      </Flex>
                    ),
                    children: renderOrtherItems()
                  }
                ]}
              />
            ) : (
              renderOrtherItems()
            )}
          </Flex>
        )}
      </div>
    </Flex>
  );
};

export default QPilotItemList;
