'use client';

import React, { useContext, useState } from 'react';

import { Col, Row, theme } from 'antd';
import { useRouter } from 'next/navigation';
// import { useDispatch } from 'react-redux';

import LoginLeftSide from '@/components/auth/LoginLeftSide';
import LoginRightSide from '@/components/auth/LoginRightSide';
import Loading from '@/components/common/loading/Loading';
import { PermissionsContext } from '@/contexts/PermissionsContext';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import { useLoginUserMutation } from '@/redux/actions';
import rbacAPI from '@/redux/actions/rbacAPI';
import { setIsUserAuthenticated, setLoggedInUser } from '@/redux/silces/auth/authSlice';
import { setLocalStorage } from '@/utils/localStorage';

const SignIn: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { token }: any = theme.useToken();
  const { setPermissions } = useContext(PermissionsContext);

  const [loginUser, { isLoading = false }] = useLoginUserMutation();

  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleSubmit = async (values: any) => {
    const response: any = await loginUser(values);

    if (response.error) {
      setErrorMessage('Your email address or password is invalid. Please try again.');
      dispatchResponseMessage({
        response: '',
        entity: 'Sign in',
        messageType: 'error',
        name: '',
        errorMessage: <>Log in failed</>
      });
    }

    const { statusCode, data } = response.data;

    const isSuccess = statusCode === 200;

    if (isSuccess) {
      setErrorMessage('');
      const { accessToken, id, refreshToken, roles, userId } = data;
      setLocalStorage('uuid', id);
      setLocalStorage('email', userId);
      setLocalStorage('accessToken', accessToken);
      setLocalStorage('refreshToken', refreshToken);
      setLocalStorage('roles', roles);

      dispatch(setIsUserAuthenticated(true));
      dispatch(setLoggedInUser(response?.data?.data));
      const permissionRes = await dispatch(
        rbacAPI.endpoints.getPermissionsByUserId.initiate(undefined, { forceRefetch: true })
      );

      // console.log({ permissionRes });
      if (permissionRes.isSuccess) {
        setPermissions(permissionRes.data);
      }

      dispatchResponseMessage({
        response: permissionRes,
        entity: 'Sign in',
        messageType: 'info',
        name: '',
        infoMessage: <>Log in success</>
      });
      router.push('/dashboard/workshop');
    }
  };

  return (
    <Row style={{ height: '100vh', overflow: 'hidden' }}>
      <Col span={12} style={{ display: 'grid', placeItems: 'center', background: token.colorBackground }}>
        <LoginLeftSide loading={false} onSubmit={handleSubmit} errorMessage={errorMessage} />
      </Col>
      <Col span={12}>
        <LoginRightSide />
      </Col>
      {isLoading && <Loading />}
    </Row>
  );
};

export default SignIn;
