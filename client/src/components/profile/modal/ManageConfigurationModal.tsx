import React, { useEffect, useState } from 'react';

import { Flex } from 'antd';
import Image from 'next/image';
import styled from 'styled-components';

import Loading from '@/components/common/loading/Loading';
import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import { Title } from '@/components/custom/Typography';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useUpsertUserPreferenceMutation } from '@/redux/actions';
import { getLocalStorage } from '@/utils/localStorage';
import SVGThemeOptionDark from '@public/icons/theme-option--dark.svg';
import SVGThemeOptionLight from '@public/icons/theme-option--light.svg';

export const ThemeOptionWrapper = styled.div<{ $active?: boolean }>`
  border: 2px solid ${(props) => (props.$active ? props.theme.antd.colorSuccessHover : 'transparent')};
  border-radius: 8px;
  position: relative;
  cursor: pointer;

  & > div {
    padding: 8px 16px;
  }
  & > div:first-child {
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
  }
  & > div:last-child {
    border-bottom-left-radius: 8px;
    border-bottom-right-radius: 8px;
  }

  &::before {
    content: '✔';
    position: absolute;
    top: -12px;
    right: -12px;
    display: ${(props) => (props.$active ? 'flex' : 'none')};
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 9999px;
    color: #fff;
    background-color: ${(props) => props.theme.antd.colorSuccessHover};
    border: 2px solid ${(props) => props.theme.antd.colorBgBase};
  }
`;

type Props = {
  open: boolean;
  preferences: any;
  onCancel: () => any;
  onRefetch: () => any;
};

const ManageConfigurationModal: React.FC<Props> = ({ open, preferences, onCancel, onRefetch }) => {
  const [selectedTheme, setSelectedTheme] = useState('light');
  const [updateUserPreference, { isLoading: upsertingPref }] = useUpsertUserPreferenceMutation();

  useEffect(() => {
    if (preferences) {
      setSelectedTheme(preferences?.settings?.themeType);
    }
  }, [preferences]);

  const handleSubmit = async () => {
    const id = preferences?.id ?? null;
    const payload = {
      ...preferences,
      id,
      isActive: true,
      userId: preferences?.userId ?? getLocalStorage('email'),
      settings: {
        ...preferences?.settings,
        themeName: selectedTheme,
        themeType: selectedTheme
      }
    };

    const response: any = await updateUserPreference(payload);
    dispatchResponseMessage({ response, entity: 'Settings' });
    onCancel();
    onRefetch();
  };

  return (
    <Modal
      open={open}
      title={generateModalTitle(['Profile', 'Manage Theme'])}
      okText="Save"
      onCancel={onCancel}
      onOk={handleSubmit}
    >
      {upsertingPref && <Loading />}
      <Title className="mt-3 mb-2">Themes</Title>
      <Flex gap={24}>
        <ThemeOptionWrapper $active={selectedTheme == 'light'} onClick={() => setSelectedTheme('light')}>
          <div style={{ background: 'linear-gradient(90deg, #F5F5F5 0%, #EBEBEB 91.94%)' }}>
            <Title style={{ color: 'black' }}>System Theme</Title>
          </div>
          <div style={{ background: 'linear-gradient(155deg, #FFF 15.14%, #ECEFF8 74.4%)' }}>
            <Image src={SVGThemeOptionLight} width={168} height={108} alt="theme-light" />
          </div>
        </ThemeOptionWrapper>

        <ThemeOptionWrapper $active={selectedTheme == 'dark'} onClick={() => setSelectedTheme('dark')}>
          <div style={{ background: 'linear-gradient(90deg, #1F1A39 0%, rgba(17, 15, 28, 0.61) 91.94%)' }}>
            <Title style={{ color: 'white' }}>Dark Theme</Title>
          </div>
          <div style={{ background: 'linear-gradient(90deg, #292929 0%, #181818 92.36%)' }}>
            <Image src={SVGThemeOptionDark} width={168} height={108} alt="theme-dark" />
          </div>
        </ThemeOptionWrapper>
      </Flex>
    </Modal>
  );
};

export default ManageConfigurationModal;
