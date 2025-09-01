'use client';
import React, { useEffect } from 'react';

import { useRouter } from 'next/navigation';

import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import usePermissions from '@/hooks/usePermissions';
import rbacAPI from '@/redux/actions/rbacAPI';

// For routes that can only be accessed by authenticated users
const AuthGuard: React.FC<{ children: React.ReactNode; isInitialized: boolean }> = ({ children, isInitialized }) => {
  const { setPermissions } = usePermissions();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isUserAuthenticated);

  const router = useRouter();

  useEffect(() => {
    (async () => {
      if (isAuthenticated && isInitialized) {
        const permissionRes = await dispatch(
          //'naresh@qworks.ai' getLocalStorage('email')
          rbacAPI.endpoints.getPermissionsByUserId.initiate(undefined, { forceRefetch: true })
        );
        if (permissionRes.isSuccess) {
          setPermissions(permissionRes.data?.permissions);
        }
      }
    })();

    // eslint-disable-next-line
  }, [isAuthenticated, isInitialized]);

  if (!isAuthenticated && isInitialized) {
    router.push('/auth/sign-in');
    return <></>;
  }

  if (isAuthenticated && isInitialized) {
    return <React.Fragment>{children}</React.Fragment>;
  }
};

export default AuthGuard;
