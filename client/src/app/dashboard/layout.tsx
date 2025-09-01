'use client';

import React, { useEffect, useState } from 'react';

import { Flex } from 'antd';
import jwt_decode from 'jwt-decode';
import { usePathname } from 'next/navigation';
import { useDispatch } from 'react-redux';
import styled from 'styled-components';

import IdleTimer from '@/components/auth/IdleTimer';
import DynamicHeader from '@/components/dashboard/DynamicHeader';
import DndContainerContext from '@/components/dynamic/components/editor/DndContainerContext';
import AuthGuard from '@/components/guards/AuthGuard';
import WorkshopSidebar from '@/components/workshop/WorkshopSidebar';
import { ApiPathNames } from '@/constants/entity';
import { DynamicProvider } from '@/contexts/DynamicContext';
import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import rbacAPI from '@/redux/actions/rbacAPI';
import { setIsUserAuthenticated, setLoggedInUser } from '@/redux/silces/auth/authSlice';
import { setIsDynamicView } from '@/redux/silces/dynamic/dynamicSlice';
import { setWorkshopTab } from '@/redux/silces/workshop/workshopSlice';
import { IUser } from '@/types/admin/user';
import { getLocalStorage } from '@/utils/localStorage';

import Header from '../../components/dashboard/Header';
import Sidebar from '../../components/dashboard/Sidebar';

import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';
import '@react-pdf-viewer/highlight/lib/styles/index.css';

const HEADER_HEIGHT = 64;
const GAP = 12;

const AppHeader = styled('div')`
  height: ${HEADER_HEIGHT}px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 2;
  background: ${(props) => props.theme.antd.colorBgContainer};
`;
const AppHeaderDynamic = styled('div')`
  height: ${HEADER_HEIGHT}px;
  background: ${(props) => props.theme.antd.colorBackground};
`;
const AppBody = styled('div')`
  margin-top: ${HEADER_HEIGHT}px;
  display: flex;
  gap: ${GAP}px;
  padding: 4px 16px 16px 16px;
  background: ${(props) => props.theme.antd.colorBgContainer};

  .icon-expand {
    color: ${(props) => props.theme.antd.colorTextBg};
    background: ${(props) => props.theme.antd.colorBgIconExpandContainer};
    box-shadow: ${(props) => props.theme.antd.colorBoxShadowIconExpand};
  }
`;
const AppSider = styled('div')`
  position: relative;
  height: calc(100vh - 85px);
  box-shadow: 0px 10px 20px 0px ${(props) => props.theme.antd.colorBoxShadow};
`;
const AppSiderDynamic = styled('div')`
  position: relative;
  height: calc(100vh - 148px);
  box-shadow: 0px 10px 20px 0px ${(props) => props.theme.antd.colorBoxShadow};
`;

const AppContent = styled('div')`
  position: relative;
  z-index: 1;
  width: calc(100vw - 85px);
  height: calc(100vh - 85px);
  // padding: 16px;
  min-height: calc(100vh - 100px);
  border-radius: 8px;
  // background: ${(props) => props.theme.antd.colorBackground};
  // box-shadow: 0px 10px 20px 0px ${(props) => props.theme.antd.colorBoxShadow};
  overflow: auto;
`;

const AppContentDynamic = styled('div')`
  position: relative;
  z-index: 1;
  width: 100%;
  height: calc(100vh - 85px);
  padding: 16px;
  min-height: calc(100vh - 100px);
  box-shadow: 0px 10px 20px 0px rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  background: ${(props) => props.theme.antd.colorBackground};
  box-shadow: 0px 10px 20px 0px ${(props) => props.theme.antd.colorBoxShadow};
`;

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const appDispatch = useAppDispatch();
  const [isInitialized, setInitialized] = useState(false);
  const [sidebarExpand, setSidebarExpand] = useState(false);

  const isDynamicView = useAppSelector((state) => state.dynamic.isDynamicView);
  const workshopTab = useAppSelector((state) => state.workshop.workshopTab);

  useEffect(() => {
    const isUUID = (str: string) =>
      /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(str);
    const parts = pathname.split('/');

    const secondPart = parts[2];
    const thirdPart = parts[3];
    const isDynamic = secondPart === 'dynamic' && isUUID(thirdPart);

    dispatch(setIsDynamicView(isDynamic));
    if (!secondPart || secondPart !== 'workshop') {
      dispatch(setWorkshopTab(''));
    }
    // eslint-disable-next-line
  }, [pathname, dispatch]);

  useEffect(() => {
    (async () => {
      const accessToken = getLocalStorage('accessToken');
      if (accessToken) {
        const parsedToken: any = jwt_decode(accessToken);
        // console.log("parsedToken:: ", parsedToken);

        if (parsedToken) {
          const isExpiredToken = Date.now() >= parsedToken?.exp * 1000;
          if (!isExpiredToken) {
            const email = parsedToken?.sub;
            // setUserEmailId(email);
            // fetchUserPermissions(email);

            // setHasValidToken(true);
            dispatch(setIsUserAuthenticated(true));
            const users = await appDispatch(
              rbacAPI.endpoints.getAllRbacObjects.initiate({ pathName: ApiPathNames.Rbac.user }, { forceRefetch: true })
            );
            if (users.isSuccess) {
              const currentUser = users?.data.find((u: IUser) => u.email == email);
              dispatch(setLoggedInUser(currentUser));
            }
          }
        }
      }
      setInitialized(true);
    })();
  }, [appDispatch, dispatch]);

  return (
    <AuthGuard isInitialized={isInitialized}>
      <AppHeader>{!isDynamicView ? <Header /> : <DynamicHeader />}</AppHeader>
      <AppBody>
        {!isDynamicView ? (
          <>
            <AppSider>
              {!workshopTab ? <Sidebar expand={sidebarExpand} setExpand={setSidebarExpand} /> : <WorkshopSidebar />}
            </AppSider>
            <AppContent>{children}</AppContent>
            <IdleTimer></IdleTimer>
          </>
        ) : (
          <DynamicProvider>
            <DndContainerContext>
              <AppContentDynamic>
                <Flex gap={16} className="h-full">
                  <AppSiderDynamic>
                    {!workshopTab ? (
                      <Sidebar expand={sidebarExpand} setExpand={setSidebarExpand} />
                    ) : (
                      <WorkshopSidebar />
                    )}
                  </AppSiderDynamic>
                  <Flex vertical className="w-full">
                    <AppHeaderDynamic>
                      <Header menuWidth={46} />
                    </AppHeaderDynamic>
                    {children}
                  </Flex>
                </Flex>
              </AppContentDynamic>
            </DndContainerContext>
          </DynamicProvider>
        )}
      </AppBody>
    </AuthGuard>
  );
};

export default DashboardLayout;
