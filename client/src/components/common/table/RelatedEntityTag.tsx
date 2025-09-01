'use client';
import React, { useState } from 'react';

import { Flex, GlobalToken, theme } from 'antd';

import { dispatchResponseMessage } from '@/helpers/common/api';
import { mapEntityColors, mapEntityIcon } from '@/helpers/common/icon';

import RelatedEntityModal from './RelatedEntityModal';
import { Text } from '../../custom/Typography';

const RelatedEntityTag: React.FC<{
  id: string;
  name: string;
  type: string;
  isApprovalStatus?: boolean;
  isHideIcon?: boolean;
}> = ({ id, name, type, isApprovalStatus = false, isHideIcon = false }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const { token } = theme.useToken();

  const icon = mapEntityIcon({ entity: !isApprovalStatus ? type : name, size: 20, token });
  const mapColors = mapEntityColors(!isApprovalStatus ? type : name);

  const onIconClick = () => {
    if (id) {
      setModalOpen(true);
    } else {
      dispatchResponseMessage({
        response: '',
        entity: '',
        messageType: 'error',
        name: '',
        errorMessage: <>Invalid data: Id is not available.</>
      });
    }
  };

  return !isApprovalStatus ? (
    <>
      {modalOpen && <RelatedEntityModal id={id} open={modalOpen} onCancel={() => setModalOpen(false)} type={type} />}
      <Flex className="size-full items-center">
        <Flex
          onClick={onIconClick}
          style={{
            background: token[mapColors.bg as keyof GlobalToken] as string
          }}
          className="max-w-full gap-2 px-[7px] rounded cursor-pointer"
        >
          {icon}
          <Text ellipsis level={2}>
            {name}
          </Text>
        </Flex>
      </Flex>
    </>
  ) : (
    <Flex className="size-full items-center">
      <Flex
        style={{
          background: token[mapColors.bg as keyof GlobalToken] as string,
          color: token[mapColors.color as keyof GlobalToken] as string,
          border: `1px solid ${token[mapColors.border as keyof GlobalToken] as string}`
        }}
        className="max-w-full gap-2 px-[7px] rounded cursor-pointer capitalize"
      >
        {!isHideIcon && icon}
        <Text
          ellipsis
          level={1}
          style={{
            color: token[mapColors.color as keyof GlobalToken] as string
          }}
        >
          {name}
        </Text>
      </Flex>
    </Flex>
  );
};

export default RelatedEntityTag;
