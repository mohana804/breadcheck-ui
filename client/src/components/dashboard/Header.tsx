'use client';

import React, { useEffect, useState } from 'react';

import { Menu, MenuProps } from 'antd';
import { ItemType, MenuItemType } from 'antd/es/menu/interface';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styled from 'styled-components';

import Logo from '@/components/common/Logo';
import { useGetAllRbacObjectsQuery, useGetUserPreferencesQuery } from '@/redux/actions';

import { allTopMenuItems as defaultHeaderItems } from './items';
import Loading from '../common/loading/Loading';

const Wrapper = styled('div')`
  display: flex;
  align-items: center;
  height: 100%;
  padding: 8px 0px;
  background-color: transparent;
  justify-content: space-between;
`;

const Header: React.FC<{ menuWidth?: number }> = ({ menuWidth }) => {
  const pathname = usePathname();
  const [current, setCurrent] = useState('mail');
  const [headerItems, setHeaderItems] = useState<ItemType<MenuItemType>[]>([]);

  const userPreferencesQuery = useGetUserPreferencesQuery({});
  const menuSettingsQuery = useGetAllRbacObjectsQuery({
    pathName: 'users/permissions/menuitems'
  });

  // Process children - handle both array and object formats
  const processChildren = (children: any[]): any[] => {
    const result: any[] = [];

    children.forEach((childItem: any) => {
      if (childItem && typeof childItem === 'object') {
        // Check if this is the new flat array format (direct object with id, href, etc.)
        if ('id' in childItem && 'href' in childItem && 'labelName' in childItem) {
          // This is a direct item in array format
          if ('children' in childItem && Array.isArray(childItem.children) && childItem.children.length > 0) {
            // This item has children - add group header and children
            result.push({
              key: `group-${childItem.id}`,
              label: childItem.labelName,
              disabled: true,
              style: { fontWeight: 'bold', color: '#666', backgroundColor: '#f5f5f5' }
            });

            // Add the children (they're direct objects, not wrapped)
            childItem.children.forEach((child: any) => {
              if (child && 'href' in child && 'labelName' in child) {
                result.push({
                  key: child.href,
                  label: <Link href={child.href}>{'  ' + child.labelName}</Link>,
                  style: { paddingLeft: '20px' }
                });
              }
            });

            // Add divider
            result.push({
              key: `divider-${childItem.id}`,
              type: 'divider'
            });
          } else {
            // Direct item with no children
            result.push({
              key: childItem.href,
              label: <Link href={childItem.href}>{childItem.labelName}</Link>
            });
          }
        } else {
          // Original nested object format - handle as before
          Object.entries(childItem).forEach(([childKey, childValue]: [string, any]) => {
            if (childValue && typeof childValue === 'object') {
              if ('children' in childValue && Array.isArray(childValue.children) && childValue.children.length > 0) {
                // Add the group label as a non-clickable item
                result.push({
                  key: `group-${childKey}`,
                  label: childValue.labelName || childKey,
                  disabled: true,
                  style: { fontWeight: 'bold', color: '#666', backgroundColor: '#f5f5f5' }
                });

                // Add all grandchildren (the actual clickable items)
                childValue.children.forEach((grandChild: any) => {
                  if (grandChild && typeof grandChild === 'object') {
                    Object.entries(grandChild).forEach(([, grandChildValue]: [string, any]) => {
                      if (
                        grandChildValue &&
                        typeof grandChildValue === 'object' &&
                        'href' in grandChildValue &&
                        'labelName' in grandChildValue
                      ) {
                        result.push({
                          key: grandChildValue.href,
                          label: <Link href={grandChildValue.href}>{'  ' + grandChildValue.labelName}</Link>,
                          style: { paddingLeft: '20px' }
                        });
                      }
                    });
                  }
                });

                // Add a divider after each group
                result.push({
                  key: `divider-${childKey}`,
                  type: 'divider'
                });
              } else if ('href' in childValue && 'labelName' in childValue) {
                // This is a direct link item (no children) - add it normally
                result.push({
                  key: childValue.href,
                  label: <Link href={childValue.href}>{childValue.labelName}</Link>
                });
              }
            }
          });
        }
      }
    });

    // Remove the last divider if it exists
    if (result.length > 0 && result[result.length - 1].type === 'divider') {
      result.pop();
    }

    return result;
  };

  useEffect(() => {
    if (userPreferencesQuery.isSuccess && menuSettingsQuery.isSuccess) {
      const userTopMenuSettings = menuSettingsQuery?.data?.topMenu;
      // console.log('userTopMenuSettings:', userTopMenuSettings);

      const result: ItemType<MenuItemType>[] = [];

      // ONLY process items that exist in userTopMenuSettings - ignore preferences items
      if (!userTopMenuSettings || Object.keys(userTopMenuSettings).length === 0) {
        // console.log('No menu settings found, showing empty menu');
        setHeaderItems([]);
        return;
      }

      // Process ONLY items that exist in userTopMenuSettings
      Object.entries(userTopMenuSettings).forEach(([settingKey, settingValue]: [string, any]) => {
        // console.log('Processing setting:', settingKey, settingValue);

        if (settingValue && typeof settingValue === 'object') {
          // Check if this is an array format (new structure)
          if (Array.isArray(settingValue)) {
            // console.log('Processing array format for:', settingKey);
            // This is the new array format
            const dropdownChildren = processChildren(settingValue);

            // console.log(`Dropdown children for ${settingKey}:`, dropdownChildren);

            result.push({
              key: settingKey.toLowerCase(),
              label: settingKey,
              children: dropdownChildren
            });
          } else {
            // Original object format - check if this item has children array with any content
            const hasChildrenArray =
              'children' in settingValue && Array.isArray(settingValue.children) && settingValue.children.length > 0;

            if (hasChildrenArray) {
              // console.log('Has children array:', settingKey);
              // This is a dropdown menu with children - use recursive processing
              const dropdownChildren = processChildren(settingValue.children);

              // console.log(`Dropdown children for ${settingKey}:`, dropdownChildren);

              // Always include dropdown items
              result.push({
                key: settingValue.href || settingKey,
                label: settingValue.labelName || settingKey,
                children: dropdownChildren
              });
            } else {
              // console.log('Single menu item:', settingKey);
              // This is a single menu item (no children array or empty children array)
              if ('href' in settingValue && 'labelName' in settingValue) {
                if (settingValue.href === '/dashboard/import') {
                  result.push({
                    key: '/dashboard/import',
                    label: <Link href="/dashboard/import">{settingValue.labelName}</Link>
                  });
                } else {
                  result.push({
                    key: settingValue.href,
                    label: <Link href={settingValue.href}>{settingValue.labelName}</Link>
                  });
                }
              }
            }
          }
        }
      });

      // Sort by sequence
      result.sort((a: any, b: any) => {
        const getSequence = (item: any): number => {
          const foundSetting = Object.values(userTopMenuSettings).find(
            (setting: any) =>
              setting &&
              typeof setting === 'object' &&
              (('href' in setting && setting.href === item.key) ||
                ('labelName' in setting && setting.labelName === (typeof item.label === 'string' ? item.label : '')))
          ) as any;
          return foundSetting?.sequence || 999;
        };

        return getSequence(a) - getSequence(b);
      });

      // console.log('Final header items result (should be 14):', result);
      // console.log('Result length:', result.length);
      setHeaderItems(result);
    } else {
      // console.log('Queries not successful, using defaultHeaderItems');
      setHeaderItems(defaultHeaderItems);
    }
  }, [userPreferencesQuery, menuSettingsQuery]);

  // console.log('Header items:', headerItems, menuSettingsQuery?.data?.topMenu);
  // console.log('userPreferencesQuery:', userPreferencesQuery?.data);

  useEffect(() => {
    setCurrent(pathname);
  }, [pathname]);

  const handleClick: MenuProps['onClick'] = (e) => {
    setCurrent(e.key);
  };

  return (
    <Wrapper>
      {userPreferencesQuery.isFetching && <Loading />}
      <Logo />
      <Menu
        style={{
          width: menuWidth ? '46px' : '100%',
          border: 'none',
          justifyContent: 'flex-end',
          background: 'transparent'
        }}
        mode="horizontal"
        items={headerItems}
        onClick={handleClick}
        selectedKeys={[current]}
      />
    </Wrapper>
  );
};

export default Header;
