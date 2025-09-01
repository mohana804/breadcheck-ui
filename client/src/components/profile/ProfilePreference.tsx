import React, { useEffect, useState } from 'react';

import { CaretDownFilled, EditOutlined } from '@ant-design/icons';
import { Button, Flex, theme as antTheme } from 'antd';
import { camelCase, each, filter, isEmpty, map } from 'lodash';
import Image from 'next/image';

import Empty from '@/components/custom/Empty';
import { Text, Title } from '@/components/custom/Typography';
import { mapEntityIcon } from '@/helpers/common/icon';
import useTheme from '@/hooks/useTheme';
import { useGetUserPreferencesQuery } from '@/redux/actions';
import { THEME } from '@/theme';
import { ISidebarItem } from '@/types/sidebar';
import SVGThemeOptionDark from '@public/icons/theme-option--dark.svg';
import SVGThemeOptionLight from '@public/icons/theme-option--light.svg';

import AssociatedMenusModal from './modal/AssociatedMenusModal';
import ManageConfigurationModal, { ThemeOptionWrapper } from './modal/ManageConfigurationModal';
import { UserTypeModal } from './modal/UserTypeModal';

const MenuItem: React.FC<{ item: string; onClick?: () => any }> = ({ item, onClick }) => {
  const { theme } = useTheme();
  const { token } = antTheme.useToken();
  return (
    <Flex key={item} vertical gap={8} className="w-[112px] h-[94px] items-center justify-center" onClick={onClick}>
      <Flex
        className="w-[40px] h-[40px] rounded-lg items-center justify-center"
        style={{
          boxShadow: '0px 8px 16px 0px rgba(0, 0, 0, 0.06)',
          background: theme == THEME.LIGHT ? 'white' : 'black'
        }}
      >
        {mapEntityIcon({ entity: camelCase(item), size: 24, color: token.colorPrimary })}
      </Flex>
      <Text level={2} className="text-center">
        {item}
      </Text>
    </Flex>
  );
};

const MenuGroup: React.FC<{ item: ISidebarItem }> = ({ item }) => {
  const { token } = antTheme.useToken();
  const [expand, setExpand] = useState(false);
  return (
    <div
      className="px-3 py-2 rounded-lg transition-all h-fit"
      style={{ border: `1px solid ${token.colorBorder}` }}
      onClick={() => setExpand((prev) => !prev)}
    >
      <Flex>
        <CaretDownFilled className="mr-2 transition-all" rotate={expand ? 0 : -90} />
        <Text>
          {item.labelName} {!expand && `(${item.children?.length} menus)`}
        </Text>
      </Flex>
      <Flex className={`justify-start flex-wrap transition-all overflow-hidden ${expand ? '' : 'size-0'}`}>
        {map(item.children, (item) => (
          <MenuItem item={item.labelName} />
        ))}
      </Flex>
    </div>
  );
};

const ProfilePreference: React.FC = () => {
  const { token } = antTheme.useToken();

  const [menuItems, setMenuItems] = useState<{ header: ISidebarItem[]; left: ISidebarItem[] }>({
    header: [],
    left: []
  });
  const [openedModal, setOpenedModal] = useState<'left-menu' | 'header-menu' | 'general' | 'user-type' | undefined>();
  const { data: preferences, refetch: refetchPreferences } = useGetUserPreferencesQuery({});

  useEffect(() => {
    if (preferences) {
      const leftItems: ISidebarItem[] = [];
      const headerItems: ISidebarItem[] = [];

      const customFields = preferences?.customFields;
      each(customFields?.topMenu, (item) => {
        headerItems.push(item);
      });
      each(customFields?.leftMenu, (item) => {
        leftItems.push(item);
      });
      // console.log(headerItems);
      setMenuItems({ left: leftItems, header: headerItems });
    }
  }, [preferences]);

  return (
    <>
      {openedModal && ['left-menu', 'header-menu'].includes(openedModal) && (
        <AssociatedMenusModal
          open={['left-menu', 'header-menu'].includes(openedModal)}
          type={openedModal == 'left-menu' ? 'left' : 'header'}
          onCancel={() => setOpenedModal(undefined)}
          onRefetch={refetchPreferences}
          preferences={preferences}
        />
      )}
      {openedModal == 'general' && (
        <ManageConfigurationModal
          open={openedModal == 'general'}
          onCancel={() => setOpenedModal(undefined)}
          onRefetch={refetchPreferences}
          preferences={preferences}
        />
      )}
      {openedModal == 'user-type' && (
        <UserTypeModal
          onCancel={() => setOpenedModal(undefined)}
          onRefetch={refetchPreferences}
          preferences={preferences}
        />
      )}
      <div className="h-full overflow-auto">
        <Flex className="justify-between mt-4">
          <Title className="mb-3">{preferences?.settings?.themeType == 'light' ? 'System theme' : 'Dark theme'}</Title>
          <Button icon={<EditOutlined />} type="text" onClick={() => setOpenedModal('general')}>
            Edit
          </Button>
        </Flex>
        <Flex>
          {preferences?.settings?.themeType == 'light' ? (
            <ThemeOptionWrapper>
              <div style={{ background: 'linear-gradient(90deg, #F5F5F5 0%, #EBEBEB 91.94%)' }}>
                <Title>System Theme</Title>
              </div>
              <div>
                <Image src={SVGThemeOptionLight} width={168} height={108} alt="theme-light" />
              </div>
            </ThemeOptionWrapper>
          ) : (
            <ThemeOptionWrapper>
              <div style={{ background: 'linear-gradient(90deg, #1F1A39 0%, rgba(17, 15, 28, 0.61) 91.94%)' }}>
                <Title style={{ color: 'white' }}>Dark Theme</Title>
              </div>
              <div style={{ background: 'linear-gradient(90deg, #292929 0%, #181818 92.36%)' }}>
                <Image src={SVGThemeOptionDark} width={168} height={108} alt="theme-dark" />
              </div>
            </ThemeOptionWrapper>
          )}
        </Flex>

        <Flex className="justify-between mt-4">
          <Title className="mb-3">User type</Title>
          <Button icon={<EditOutlined />} type="text" onClick={() => setOpenedModal('user-type')}>
            Edit
          </Button>
        </Flex>

        <Text>{preferences?.customFields?.userType ?? 'CPQ User'}</Text>

        <Flex className="justify-between mt-4">
          <Title className="mb-3">Left Menu</Title>
          <Button icon={<EditOutlined />} type="text" onClick={() => setOpenedModal('left-menu')}>
            Edit
          </Button>
        </Flex>
        <Flex className={`flex-col`} style={{ background: token.colorFillQuaternary }}>
          {isEmpty(menuItems.left) ? (
            <Empty type="colorful" />
          ) : (
            <>
              <Flex className="p-2 gap-2" wrap>
                {map(
                  filter(menuItems.left, (item) => !isEmpty(item.children)),
                  (item) => (
                    <MenuGroup item={item} />
                  )
                )}
              </Flex>
              <Flex className={`justify-${isEmpty(menuItems.left) ? 'center' : 'start'} flex-wrap px-6 py-3`}>
                {map(
                  filter(menuItems.left, (item) => isEmpty(item.children)),
                  (item) => (
                    <MenuItem item={item.labelName} />
                  )
                )}
              </Flex>
            </>
          )}
        </Flex>

        <Flex className="justify-between mt-4">
          <Title className="mb-3">Header Menu</Title>
          <Button icon={<EditOutlined />} type="text" onClick={() => setOpenedModal('header-menu')}>
            Edit
          </Button>
        </Flex>

        <Flex className={`flex-col`} style={{ background: token.colorFillQuaternary }}>
          {isEmpty(menuItems.header) ? (
            <Empty type="colorful" />
          ) : (
            <>
              <Flex className="p-2 gap-2" wrap>
                {map(
                  filter(menuItems.header, (item) => !isEmpty(item.children)),
                  (item) => (
                    <MenuGroup item={item} />
                  )
                )}
              </Flex>
              <Flex className={`justify-${isEmpty(menuItems.header) ? 'center' : 'start'} flex-wrap px-6 py-3`}>
                {map(
                  filter(menuItems.header, (item) => isEmpty(item.children)),
                  (item) => (
                    <MenuItem item={item.labelName} />
                  )
                )}
              </Flex>
            </>
          )}
        </Flex>
      </div>
    </>
  );
};

export default ProfilePreference;
