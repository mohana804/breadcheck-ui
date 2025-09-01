'use client';

import React, { useContext, useEffect, useState } from 'react';

import { LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined, UserOutlined } from '@ant-design/icons';
import { Button, ConfigProvider, Flex, Popover, theme, Badge, Typography, Divider, Empty, Spin } from 'antd';
import { each, filter, isEmpty, map } from 'lodash';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { FaBell, FaFileContract, FaQuoteLeft, FaUser, FaCog } from 'react-icons/fa';
import { useDispatch } from 'react-redux';
import styled from 'styled-components';

import { ThemeContext } from '@/contexts/ThemeContext';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetSmartQuoteDataByTypeQuery,
  useGetUserPreferencesQuery,
  useGetAllRbacObjectsQuery,
  useLogoutUserMutation,
  useUpsertSmartQuoteMutation
} from '@/redux/actions';
import { setIsUserAuthenticated, setIsUserLoggedOut } from '@/redux/silces/auth/authSlice';
import { dropdownSidebarConfig } from '@/theme/navigation';
import { ISidebarItem } from '@/types/sidebar';
import { getLocalStorage } from '@/utils/localStorage';

import { iconMap, allLeftMenuItems } from './items';
import SidebarItem from './SidebarItem';
import Loading from '../common/loading/Loading';
import { Text } from '../custom/Typography';

const { Text: AntText } = Typography;

const maxNotificationsToShow = 5;

// Notification interface
interface INotification {
  id: string;
  name: string;
  description: string;
  status: 'READ' | 'UNREAD';
  message: string;
  scope: string;
  createddate: number;
  createdby: string;
}

const Wrapper = styled(Flex)`
  height: 100%;
  padding: 16px 8px;
  background: ${(props) => props.theme.antd.colorSidebar};
`;

const ItemsWrapper = styled(Flex)`
  flex: 1;
`;

const StyledBtn = styled(Button)`
  background: ${(props) => props.theme.antd.colorBackground};
  border-color: ${(props) => props.theme.antd.colorBorder} !important;
`;

const StyledNotificationItem = styled.div<{ $expand?: boolean }>`
  width: ${(props) => (props.$expand ? '200px' : '40px')};
  height: 40px;
  border-radius: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0 12px;
  transition: 0.3s;
  background: transparent;
  cursor: pointer;

  &:hover {
    background: ${(props) => props.theme.antd.colorPrimaryBgHover};
  }
`;

const NotificationItem = styled.div<{ $isUnread: boolean }>`
  padding: 12px;
  border-radius: 8px;
  background: ${(props) => (props.$isUnread ? 'rgba(124, 58, 237, 0.05)' : 'transparent')};
  border-left: ${(props) => (props.$isUnread ? '3px solid #7c3aed' : '3px solid transparent')};
  transition: all 0.2s ease;
  cursor: pointer;

  &:hover {
    background: rgba(0, 0, 0, 0.04);
  }
`;

const NotificationContent = styled.div`
  max-width: 320px;
  max-height: 450px;
  overflow-y: auto;
`;

const LoaderContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  min-height: 100px;
`;

const Sidebar: React.FC<{
  expand: boolean;
  setExpand: (expand: boolean) => any; // eslint-disable-line
}> = ({ expand, setExpand }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { token } = theme.useToken();

  const { setTheme } = useContext(ThemeContext);
  const user = useAppSelector((state) => state.auth.loggedInUser);

  const [leftMenuItems, setLeftMenuItems] = useState<any[]>([]);
  const [image, setImage] = useState('avatar-1.png');
  const [showAllNotifications, setShowAllNotifications] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [isLoadingAllNotifications, setIsLoadingAllNotifications] = useState(false);

  const [notifications, setNotifications] = useState<INotification[]>([]);
  const [allNotifications, setAllNotifications] = useState<INotification[]>([]);
  const [totalNotificationRecords, setTotalNotificationRecords] = useState<number>(0);

  const [notificationPagination] = useState({
    page: 0,
    size: maxNotificationsToShow
  });

  const [allNotificationsPagination] = useState({
    page: 0,
    size: 999
  });

  const [shouldFetchAllNotifications, setShouldFetchAllNotifications] = useState(false);

  // Query for initial notifications (limited)
  const notificationsQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { createdby: getLocalStorage('email') },
      limit: notificationPagination.size,
      offset: notificationPagination.page,
      type: 'inappnotifications'
    },
    { skip: !getLocalStorage('email') }
  );

  // Query for all notifications (only triggered when shouldFetchAllNotifications is true)
  const allNotificationsQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { createdby: getLocalStorage('email') },
      limit: allNotificationsPagination.size,
      offset: allNotificationsPagination.page,
      type: 'inappnotifications'
    },
    {
      skip: !getLocalStorage('email') || !shouldFetchAllNotifications
    }
  );

  const [updateNotification] = useUpsertSmartQuoteMutation();

  const userPreferencesQuery = useGetUserPreferencesQuery({});
  const menuSettingsQuery = useGetAllRbacObjectsQuery({
    pathName: 'users/permissions/menuitems'
  });
  const [logoutUser] = useLogoutUserMutation();

  // Handle initial notifications
  useEffect(() => {
    if (notificationsQuery.isSuccess && !isEmpty(notificationsQuery.data?.results)) {
      setNotifications(
        notificationsQuery.data.results.map((notification: any) => ({
          id: notification.id,
          name: notification.name,
          description: notification.description,
          status: notification.status,
          message: notification.message,
          scope: notification.scope,
          createddate: notification.createddate,
          createdby: notification.createdby
        }))
      );
      setTotalNotificationRecords(notificationsQuery.data.totalRecords || 0);
    } else if (notificationsQuery.isSuccess && isEmpty(notificationsQuery.data?.results)) {
      setNotifications([]);
      setTotalNotificationRecords(0);
    }
  }, [notificationsQuery]);

  // Handle all notifications
  useEffect(() => {
    if (allNotificationsQuery.isSuccess && !isEmpty(allNotificationsQuery.data?.results)) {
      setAllNotifications(
        allNotificationsQuery.data.results.map((notification: any) => ({
          id: notification.id,
          name: notification.name,
          description: notification.description,
          status: notification.status,
          message: notification.message,
          scope: notification.scope,
          createddate: notification.createddate,
          createdby: notification.createdby
        }))
      );
      setIsLoadingAllNotifications(false);
    } else if (allNotificationsQuery.isSuccess && isEmpty(allNotificationsQuery.data?.results)) {
      setAllNotifications([]);
      setIsLoadingAllNotifications(false);
    }
  }, [allNotificationsQuery]);

  // Fixed menu processing logic
  useEffect(() => {
    if (userPreferencesQuery?.isSuccess && menuSettingsQuery?.isSuccess) {
      const themeType = userPreferencesQuery?.data?.settings?.themeType;
      if (themeType) {
        setTheme(themeType);
      }
      setImage(userPreferencesQuery?.data?.image || 'avatar-1.png');

      const userLeftMenuSettings = menuSettingsQuery?.data?.leftMenu;
      const leftItems: any[] = [];

      // Get custom menu items from user preferences
      const customLeftMenu = userPreferencesQuery?.data?.customFields?.leftMenu;

      if (customLeftMenu && !isEmpty(customLeftMenu)) {
        // Flatten the grouped menu structure
        const flattenedItems: any[] = [];

        Object.values(customLeftMenu).forEach((menuGroup: any) => {
          if (menuGroup.children && Array.isArray(menuGroup.children)) {
            // Add children items (the actual menu items)
            menuGroup.children.forEach((child: any) => {
              flattenedItems.push(child);
            });
          } else {
            // If it's not a group, add the item directly
            flattenedItems.push(menuGroup);
          }
        });

        // Sort by sequence
        const sortedItems = flattenedItems.sort((a: any, b: any) => a.sequence - b.sequence);

        // Filter items based on userLeftMenuSettings (RBAC permissions)
        const filteredItems = filter(sortedItems, (item: any) => {
          return (
            (userLeftMenuSettings && userLeftMenuSettings[item.labelName]) || item.labelName === 'Contract Repository'
          );
        });

        // Map icons to filtered items
        each(filteredItems, (item: ISidebarItem) => {
          if (typeof iconMap.get(item?.id) === 'string') {
            leftItems.push({ ...item, img: iconMap.get(item?.id) });
          } else {
            leftItems.push({ ...item, Icon: iconMap.get(item?.id) });
          }
        });

        setLeftMenuItems(leftItems);
      } else {
        // Fallback to default menu items when no custom preferences exist
        const filteredMenuItems = filter(allLeftMenuItems, (menuItem: any) => {
          // Check if the labelName exists as a key in userLeftMenuSettings
          return (
            (userLeftMenuSettings && userLeftMenuSettings[menuItem.labelName]) ||
            menuItem.labelName === 'Contract Repository'
          );
        });

        const mapped = map(filteredMenuItems, (e: any) => {
          const icon = iconMap.get(e.id);
          if (typeof icon === 'string') {
            return { ...e, img: iconMap.get(e.id) };
          } else {
            return { ...e, Icon: iconMap.get(e.id) };
          }
        });
        setLeftMenuItems(mapped);
      }
    } else {
      // When queries are not successful, still apply filtering if userLeftMenuSettings is available
      const userLeftMenuSettings = menuSettingsQuery?.data?.leftMenu;

      let itemsToProcess: any[] = allLeftMenuItems;

      // Apply filtering if userLeftMenuSettings exists
      if (userLeftMenuSettings) {
        itemsToProcess = filter(allLeftMenuItems, (menuItem: any) => {
          return userLeftMenuSettings[menuItem.labelName] || menuItem.labelName === 'Contract Repository';
        });
      }

      const mapped = map(itemsToProcess, (e: any) => {
        const icon = iconMap.get(e.id);
        if (typeof icon === 'string') {
          return { ...e, img: iconMap.get(e.id) };
        } else {
          return { ...e, Icon: iconMap.get(e.id) };
        }
      });
      setLeftMenuItems(mapped);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userPreferencesQuery, menuSettingsQuery]);

  const onSignOutClick = async () => {
    const response: any = await logoutUser({});
    const isSuccess = response?.data?.statusCode === 200;
    if (isSuccess) {
      dispatch(setIsUserAuthenticated(false));
      dispatch(setIsUserLoggedOut(true));
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('uuid');
      localStorage.removeItem('email');
      localStorage.removeItem('roles');
      router.push('/');
    }
  };

  const getNotificationIcon = (scope: string) => {
    switch (scope) {
      case 'contract':
        return <FaFileContract style={{ color: '#1d4ed8' }} />;
      case 'quote':
        return <FaQuoteLeft style={{ color: '#059669' }} />;
      case 'profile':
        return <FaUser style={{ color: '#7c3aed' }} />;
      case 'system':
        return <FaCog style={{ color: '#475569' }} />;
      case 'feature':
        return <FaCog style={{ color: '#0891b2' }} />;
      case 'billing':
      case 'payment':
        return <FaFileContract style={{ color: '#ea580c' }} />;
      case 'alert':
      case 'error':
        return <FaBell style={{ color: '#dc2626' }} />;
      case 'success':
        return <FaBell style={{ color: '#65a30d' }} />;
      default:
        return <FaBell style={{ color: '#64748b' }} />;
    }
  };

  const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  // Get current notifications to display
  const currentNotifications = showAllNotifications ? allNotifications : notifications;
  const unreadCount = currentNotifications.filter((n) => n.status === 'UNREAD').length;

  const handleNotificationClick = async (notification: INotification) => {
    if (notification.status === 'UNREAD') {
      const updatedNotification = { ...notification, status: 'READ' };
      await updateNotification({ body: updatedNotification, type: 'inappnotifications' });
      if (showAllNotifications) {
        setAllNotifications((prev) => prev.map((n) => (n.id === notification.id ? { ...n, status: 'READ' } : n)));
      } else {
        setNotifications((prev) => prev.map((n) => (n.id === notification.id ? { ...n, status: 'READ' } : n)));
      }
    }
  };

  const handleViewAllClick = () => {
    if (!showAllNotifications) {
      // Show all notifications - trigger the API call
      setIsLoadingAllNotifications(true);
      setShowAllNotifications(true);
      setShouldFetchAllNotifications(true);
    } else {
      // Show less notifications
      setShowAllNotifications(false);
      setAllNotifications([]);
      setIsLoadingAllNotifications(false);
      setShouldFetchAllNotifications(false);
    }
  };

  const notificationContent = (
    <NotificationContent>
      <div className="p-2">
        <Flex justify="space-between" align="center" className="mb-3">
          <AntText strong className="text-base">
            Notifications
          </AntText>
          {unreadCount > 0 && <Badge count={unreadCount} size="small" style={{ backgroundColor: '#7c3aed' }} />}
        </Flex>

        {/* Loading state for all notifications */}
        {isLoadingAllNotifications && showAllNotifications ? (
          <LoaderContainer>
            <Spin size="default" />
          </LoaderContainer>
        ) : currentNotifications.length === 0 ? (
          <Empty description="No notifications" image={Empty.PRESENTED_IMAGE_SIMPLE} className="py-8" />
        ) : (
          <>
            <div className="space-y-1">
              {currentNotifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  $isUnread={notification.status === 'UNREAD'}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <Flex gap={12} align="start">
                    <div className="mt-1">{getNotificationIcon(notification.scope)}</div>
                    <div className="flex-1 min-w-0">
                      <AntText strong={notification.status === 'UNREAD'} className="text-sm block mb-1">
                        {notification.name}
                      </AntText>
                      <AntText
                        className="text-xs text-gray-600 block mb-2"
                        ellipsis={{ tooltip: notification.message }}
                      >
                        {notification.message}
                      </AntText>
                      <AntText className="text-xs text-gray-400">{formatTimeAgo(notification.createddate)}</AntText>
                    </div>
                  </Flex>
                </NotificationItem>
              ))}
            </div>

            {/* View All / Show Less Button */}
            {totalNotificationRecords > maxNotificationsToShow && (
              <>
                <Divider className="my-3" />
                <Button
                  type="link"
                  size="small"
                  className="w-full text-center p-0 h-auto text-blue-500"
                  onClick={handleViewAllClick}
                  loading={isLoadingAllNotifications}
                >
                  {showAllNotifications ? 'Show Less' : `View All (${totalNotificationRecords})`}
                </Button>
              </>
            )}

            {/* Mark all as read */}
            {currentNotifications.length > 0 && unreadCount > 0 && (
              <>
                <Divider className="my-3" />
                <Button
                  type="link"
                  size="small"
                  className="w-full text-center p-0 h-auto text-purple-500"
                  onClick={() => {
                    // Mark all as read logic
                    console.log('Mark all as read');
                    setNotificationOpen(false);
                  }}
                >
                  Mark all as read
                </Button>
              </>
            )}
          </>
        )}
      </div>
    </NotificationContent>
  );

  const userContent = (
    <div>
      <p>
        <Button type="text" icon={<UserOutlined />} onClick={() => router.push('/dashboard/profile')}>
          My profile
        </Button>
      </p>
      <p>
        <Button type="text" icon={<LogoutOutlined />} className="w-full text-left" onClick={onSignOutClick}>
          Logout
        </Button>
      </p>
    </div>
  );

  return (
    <ConfigProvider theme={{ components: { Dropdown: dropdownSidebarConfig } }}>
      {userPreferencesQuery.isFetching && <Loading />}

      <Wrapper vertical align="center" gap="large" style={{ borderRadius: 8 }}>
        <StyledBtn
          size="small"
          shape="default"
          icon={expand ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
          className={expand ? 'absolute top-1 right-1 icon-expand p-4 rounded-lg' : 'icon-expand p-4 rounded-lg'}
          onClick={() => setExpand(!expand)}
        />
        {!isEmpty(leftMenuItems) && (
          <div className="h-full overflow-auto">
            <ItemsWrapper vertical gap="small">
              {leftMenuItems.map((item) => (
                <SidebarItem activeItem={pathname} key={item.labelName} data={item} expand={expand} />
              ))}
            </ItemsWrapper>
          </div>
        )}

        {/* Sidebar Footer */}
        <Flex vertical gap="small" align="center">
          {/* Notification Icon with Badge - Structured like other menu items */}
          <Popover
            placement="rightBottom"
            content={notificationContent}
            arrow={false}
            trigger="hover"
            open={notificationOpen}
            onOpenChange={setNotificationOpen}
            overlayClassName="notification-popover"
          >
            <StyledNotificationItem $expand={expand}>
              <Flex className="items-center size-full" justify={expand ? 'flex-start' : 'center'}>
                <Badge count={unreadCount} size="small" offset={[-2, 2]}>
                  <FaBell
                    size={20}
                    color={unreadCount > 0 ? '#7c3aed' : '#64748b'}
                    style={{
                      transition: 'color 0.2s ease',
                      filter: unreadCount > 0 ? 'drop-shadow(0 0 4px rgba(124, 58, 237, 0.3))' : 'none'
                    }}
                  />
                </Badge>
                {expand && <Text style={{ color: token.colorText, marginLeft: 8 }}>Notifications</Text>}
              </Flex>
            </StyledNotificationItem>
          </Popover>

          <SidebarItem
            activeItem={pathname}
            data={{
              id: 'settings',
              labelName: 'Settings',
              img: '/icons/menu/settings.svg',
              href: '/dashboard/settings'
            }}
            expand={expand}
          />
          {expand ? (
            <Flex gap={8} className="w-full px-3" align="center">
              <Image src={`/default-avatars/${image}`} alt={image} width={36} height={36} />
              <Flex vertical className="w-full">
                <Flex className="w-full" justify="space-between">
                  <Text>{user?.name || 'Unknown'}</Text>
                  <LogoutOutlined
                    style={{ fontSize: '20px', color: token.colorTextDescription, cursor: 'pointer' }}
                    onClick={onSignOutClick}
                  />
                </Flex>
                <Text level={2} className="whitespace-nowrap">
                  {userPreferencesQuery?.data?.userId}
                </Text>
              </Flex>
            </Flex>
          ) : (
            <Popover placement="rightBottom" content={userContent} arrow={false}>
              <Image src={`/default-avatars/${image}`} alt={image} width={36} height={36} />
            </Popover>
          )}
        </Flex>
      </Wrapper>
    </ConfigProvider>
  );
};

export default Sidebar;
