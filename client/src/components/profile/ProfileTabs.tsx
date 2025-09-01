'use client';
import React, { useEffect, useState } from 'react';

import { CloudUploadOutlined } from '@ant-design/icons';
import { Form as AntForm, Button, Flex, GetProp, theme, Upload } from 'antd';
import { UploadProps } from 'antd/lib';
import { find, isEmpty, map } from 'lodash';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';

import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllRbacObjectsQuery,
  useGetUserPreferencesQuery,
  useLogoutUserMutation,
  useResetPwdMutation,
  useUpsertUserPreferenceMutation,
  useValidateAuthTokenQuery
} from '@/redux/actions';
import { setIsUserAuthenticated, setIsUserLoggedOut } from '@/redux/silces/auth/authSlice';
import { ProfileLayoutType } from '@/types/profile';
import { getLocalStorage } from '@/utils/localStorage';

import AvatarOptionWrapper from './AvatarOptionWrapper.';
import ProfilePreference from './ProfilePreference';
import FormItemsRenderer from '../common/form/FormItemsRenderer';
import {
  getChangePasswordMetadata,
  getDelegatorMetadata,
  getUserProfileMetadata
} from '../common/metadata/profile/profile';
import { Text } from '../custom/Typography';

const { Dragger } = Upload;

type Props = {
  layoutType: ProfileLayoutType;
};

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

// eslint-disable-next-line
const getBase64 = (img: FileType, callback: (url: string) => void) => {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result as string));
  reader.readAsDataURL(img);
};

const beforeUpload = (file: FileType) => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
  if (!isJpgOrPng) {
    dispatchResponseMessage({
      response: '',
      entity: 'Profile',
      messageType: 'error',
      name: '',
      errorMessage: <>You can only upload JPG/PNG file!</>
    });
  }
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    dispatchResponseMessage({
      response: '',
      entity: 'Profile',
      messageType: 'error',
      name: '',
      errorMessage: <>Image must smaller than 2MB!</>
    });
  }
  return isJpgOrPng && isLt2M;
};

const ProfileTabs: React.FC<Props> = ({ layoutType }) => {
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const { token: themeToken }: any = theme.useToken();
  const [form] = AntForm.useForm<any>();
  const [email, setEmail] = useState(getLocalStorage('email'));
  const [, setIsTokenValid] = useState(false);

  const token = searchParams?.get('token');

  const [imageUrl, setImageUrl] = useState<string>();
  const [selectedAvatar, setSelectedAvatar] = useState<string>('avatar-1.png');
  const [isMatchPasswords, setIsMatchPasswords] = useState(true);

  const [resetPwd, { isLoading: isPWLoading, isError: isPWError }] = useResetPwdMutation();
  const [logoutUser] = useLogoutUserMutation();
  const { data: tokenValidationData = [], isError, isSuccess } = useValidateAuthTokenQuery(token, { skip: !token });

  const allUsersQuery = useGetAllRbacObjectsQuery({
    pathName: ApiPathNames.Rbac.user,
    skip: layoutType !== ProfileLayoutType.MyDetails
  });
  // const allRolesQuery = useGetAllRbacObjectsQuery({
  //   pathName: ApiPathNames.Rbac.role,
  //   skip: layoutType !== ProfileLayoutType.MyDetails
  // });
  const currentUser = find(allUsersQuery?.data, (u) => u.email === email);
  const userPreferencesQuery = useGetUserPreferencesQuery({});
  const [updateUserPreference] = useUpsertUserPreferenceMutation();

  const passwordeFormVal = AntForm.useWatch('newPassword', form);
  const cPasswordFormVal = AntForm.useWatch('confirmPassword', form);

  useEffect(() => {
    if (userPreferencesQuery?.isSuccess) {
      const image = userPreferencesQuery?.data?.image;
      setSelectedAvatar(image);
    }
  }, [userPreferencesQuery]);

  useEffect(() => {
    if (currentUser) {
      form.setFieldsValue({ ...currentUser });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  useEffect(() => {
    if (isSuccess && !isEmpty(tokenValidationData)) {
      setIsTokenValid(tokenValidationData?.data.isTokenValid);
      if (tokenValidationData?.data?.isTokenValid) {
        setEmail(tokenValidationData?.data?.userId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenValidationData]);

  if (layoutType === ProfileLayoutType.MyDetails) {
    const fields = getUserProfileMetadata();

    const allAvatarFileNames = Array.from(Array(10).keys()).map((n) => `avatar-${n + 1}.png`);

    const handleFinish = async () => {
      // const formValues = form.getFieldsValue();
      // console.log(formValues);

      const payload = {
        ...userPreferencesQuery.data,
        isActive: true,
        image: selectedAvatar,
        userId: userPreferencesQuery.data?.userId ?? getLocalStorage('email')
      };
      // console.log('payload:: ', payload);

      const response: any = await updateUserPreference(payload);
      dispatchResponseMessage({ response, entity: 'Preferences' });
      userPreferencesQuery.refetch();
    };

    const props: UploadProps = {
      name: 'file',
      multiple: false,
      showUploadList: false,
      beforeUpload,
      onChange(info) {
        const { status } = info.file;
        if (status === 'done') {
          getBase64(info.file.originFileObj as FileType, (url) => {
            setImageUrl(url);
            setSelectedAvatar(url);
          });
        } else if (status === 'error') {
          console.log(`${info.file.name} file upload failed.`);
        }
      }
    };
    return (
      <>
        <Flex className="justify-between mb-4">
          <Flex vertical>
            <Text level={3}>Personal info</Text>
            <Text level={2} style={{ color: themeToken.colorTextDescription }}>
              Update your photo and personal details here.
            </Text>
          </Flex>
          <Flex>
            <Button size="large" type="default">
              Cancel
            </Button>
            <Button size="large" type="primary" className="ml-1" onClick={() => form.submit()}>
              Save
            </Button>
          </Flex>
        </Flex>

        <Flex
          vertical
          className="p-4 overflow-auto"
          style={{ height: 'calc(100% - 63px)', background: themeToken.colorBgCard }}
        >
          <AntForm
            layout="vertical"
            form={form}
            onFinish={handleFinish}
            initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
          >
            <FormItemsRenderer fields={fields} />

            <div className="mt-4 mb-2">Your photo</div>

            <Flex gap={8} className="mb-2">
              {imageUrl && (
                <AvatarOptionWrapper $active={imageUrl === selectedAvatar} onClick={() => setSelectedAvatar(imageUrl)}>
                  <Flex className="justify-center size-[64px] rounded-full overflow-hidden bg-[#B190B6]">
                    <Image src={`/default-avatars/${imageUrl}`} alt={imageUrl} width={64} height={64} />
                  </Flex>
                </AvatarOptionWrapper>
              )}
              {allAvatarFileNames.map((fn) => (
                <AvatarOptionWrapper key={fn} $active={fn === selectedAvatar} onClick={() => setSelectedAvatar(fn)}>
                  <Flex className="justify-center size-[64px] rounded-full overflow-hidden bg-[#B190B6]">
                    <Image src={`/default-avatars/${fn}`} alt={fn} width={64} height={64} />
                  </Flex>
                </AvatarOptionWrapper>
              ))}
            </Flex>

            <div className="h-[132px]">
              <Dragger {...props}>
                <Flex vertical className="gap-1 items-center">
                  <Button
                    type="text"
                    size="large"
                    className="shadow-md mb-3"
                    icon={<CloudUploadOutlined className="text-[20px]" />}
                  />
                  <Text level={2}>
                    <span className="text-blue-600">Click to upload</span> or select from the list above
                  </Text>
                  <Text level={2}>SVG, PNG, JPG or GIF (max 800x400px)</Text>
                </Flex>
              </Dragger>
            </div>
          </AntForm>
        </Flex>
      </>
    );
  } else if (layoutType === ProfileLayoutType.Password) {
    const fields = getChangePasswordMetadata();

    const handleFinish = async () => {
      const formValues = form.getFieldsValue();

      setIsMatchPasswords(passwordeFormVal === cPasswordFormVal);
      if (passwordeFormVal !== cPasswordFormVal) {
        // dispatchResponseMessage({
        //   response: '',
        //   entity: 'Profile',
        //   messageType: 'error',
        //   name: '',
        //   errorMessage: <>Not matching passwords</>
        // });
        return;
      }
      await resetPwd({
        ...formValues,
        userId: email
      });
      signOut();
    };

    const signOut = async () => {
      const response: any = await logoutUser({});
      const isSuccessRQ = response?.data?.statusCode === 200;

      if (isSuccessRQ) {
        dispatch(setIsUserAuthenticated(false));
        dispatch(setIsUserLoggedOut(true));
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('uuid');
        localStorage.removeItem('email');
        localStorage.removeItem('roles');
      }
    };
    return (
      <>
        <Flex vertical className="mb-4">
          <Text level={3}>Reset Password</Text>
          <Text level={2} style={{ color: themeToken.colorTextDescription }}>
            Change your password
          </Text>
        </Flex>

        <Flex vertical className="p-4 w-[50%]" style={{ background: themeToken.colorBgCard }}>
          <AntForm
            layout="vertical"
            form={form}
            onFinish={handleFinish}
            initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
          >
            <FormItemsRenderer fields={fields} />
          </AntForm>
          <Button
            type="primary"
            size="large"
            className="w-fit mt-6"
            style={{ marginBottom: themeToken.paddingSM }}
            onClick={() => form.submit()}
            loading={isPWLoading}
          >
            Change Password
          </Button>
          {(isError || isPWError) && (
            <Text className="mt-4" style={{ color: 'red' }}>
              We don&apos;t have an account with that email address. Please try again
            </Text>
          )}
          {!isMatchPasswords && (
            <Text className="mt-4" style={{ color: 'red' }}>
              Not matching passwords
            </Text>
          )}
        </Flex>
      </>
    );
  } else if (layoutType === ProfileLayoutType.Preferences) {
    return (
      <>
        <ProfilePreference />
      </>
    );
  } else if (layoutType === ProfileLayoutType.Delegator) {
    const mappedUsers = map(allUsersQuery.data, (user: any) => {
      return { value: email ? user?.email : user?.id, label: `${user?.firstName || ''} ${user?.lastName || ''}` };
    });
    const fields = getDelegatorMetadata(mappedUsers);

    const handleFinish = async () => {
      const formValues = form.getFieldsValue();
      const delegatorValue = formValues.delegatorEmail;

      const payload = {
        ...userPreferencesQuery?.data,
        delegatorEmail: delegatorValue
      };

      const response: any = await updateUserPreference(payload);
      dispatchResponseMessage({ response, entity: 'Preferences' });
      userPreferencesQuery.refetch();
    };

    return (
      <>
        <Flex vertical className="mb-4">
          <Text level={3}>Delegator</Text>
          <Text level={2} style={{ color: themeToken.colorTextDescription }}>
            Change your delegator settings
          </Text>
        </Flex>

        <Flex vertical className="p-4 w-[50%]" style={{ background: themeToken.colorBgCard }}>
          <AntForm
            layout="vertical"
            form={form}
            onFinish={handleFinish}
            initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
          >
            <FormItemsRenderer fields={fields} />
          </AntForm>
          <Button
            type="primary"
            size="large"
            className="w-fit mt-6"
            style={{ marginBottom: themeToken.paddingSM }}
            onClick={() => form.submit()}
            loading={isPWLoading}
          >
            Change
          </Button>
        </Flex>
      </>
    );
  }
  return layoutType;
};

export default ProfileTabs;
