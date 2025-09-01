import { useEffect, useState } from 'react';

import { Button, Row } from 'antd';
import { useRouter } from 'next/navigation';
import { useIdleTimer } from 'react-idle-timer';
import { useDispatch } from 'react-redux';

import Modal from '@/components/custom/Modal';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useLogoutUserMutation } from '@/redux/actions';
import { setIsUserAuthenticated, setIsUserLoggedOut } from '@/redux/silces/auth/authSlice';

// in seconds
const timeout = 180000_000;
const promptBeforeIdle = 15_000;

function IdleTimer() {
  const dispatch = useDispatch();
  const router = useRouter();
  const [remaining, setRemaining] = useState(timeout);
  const [isIdleAlertModalOpen, setIsIdleAlertModalOpen] = useState(false);
  const [logoutUser] = useLogoutUserMutation();

  const signOut = async () => {
    const response: any = await logoutUser({});
    const isSuccess = response?.data?.statusCode === 200;

    if (isSuccess) {
      dispatchResponseMessage({
        response: '',
        entity: 'Sign Out',
        messageType: 'info',
        name: '',
        infoMessage: <>User logged out successfully</>
      });
      dispatch(setIsUserAuthenticated(false));
      dispatch(setIsUserLoggedOut(true));
      // localStorage.removeItem('accessToken');
      // localStorage.removeItem('refreshToken');
      // localStorage.removeItem('uuid');
      // localStorage.removeItem('email');
      // localStorage.removeItem('roles');
      router.push(`/`);
    }
  };

  const onIdle = () => {
    setIsIdleAlertModalOpen(false);
    signOut();
  };

  const onActive = () => {
    setIsIdleAlertModalOpen(false);
  };

  const onPrompt = () => {
    setIsIdleAlertModalOpen(true);
  };

  //https://idletimer.dev/docs/features/confirm-prompt
  const { getRemainingTime, activate } = useIdleTimer({
    onActive,
    onIdle,
    onPrompt,
    promptBeforeIdle,
    throttle: 500,
    timeout
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(Math.ceil(getRemainingTime() / 1000));
    }, 500);

    return () => {
      clearInterval(interval);
    };
  });

  const handleStillHere = () => {
    activate();
  };

  return (
    <>
      <Modal
        maskClosable={false}
        open={isIdleAlertModalOpen}
        width={600}
        title={'Confirm signout'}
        footer={null}
        onCancel={handleStillHere}
      >
        <h3>Are you still here?</h3>
        <p>Signing out in {remaining} seconds</p>
        <Row justify="end">
          <Button type="primary" onClick={handleStillHere}>
            I&#39;m still here
          </Button>
        </Row>
      </Modal>
    </>
  );
}

export default IdleTimer;
