'use client';
import React from 'react';

import { Col, Flex, GlobalToken, Row } from 'antd';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { Text, Title } from '@/components/custom/Typography';
import { EntityNames } from '@/constants/entity';

import { settings } from './helper';

const Card = styled('div')<{ $color: keyof GlobalToken }>`
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  padding: 16px;
  cursor: pointer;
  border-radius: 16px;

  &,
  & * {
    transition: 0.2s;
  }

  .icon {
    width: 40px;
    height: 40px;
    background: ${(props) => props.theme.antd[props.$color] as string};
    color: #fff;
  }

  .subscription {
    color: ${(props) => props.theme.antd.colorTextDescription};
  }

  &:hover {
    background: ${(props) => props.theme.antd[props.$color] as string};

    .icon {
      background: #fff;
      color: ${(props) => props.theme.antd[props.$color] as string};
    }

    .title,
    .subscription {
      color: #fff;
    }
  }
`;

const SettingPage: React.FC = () => {
  const router = useRouter();

  return (
    <CommonPageLayout error={false} headingProps={{ title: 'Settings', entityName: EntityNames.Setup.userPreference }}>
      <Row>
        {settings?.map((item) => {
          return (
            <Col key={item.path} span={6}>
              <div className="p-2">
                <Card $color={item.color as keyof GlobalToken} onClick={() => router.push(`settings/${item.path}`)}>
                  <Flex vertical gap={12}>
                    <Flex className="icon rounded items-center justify-center">
                      <item.icon style={{ fontSize: 20 }} />
                    </Flex>

                    <Title className="title" level={5}>
                      {item.title}
                    </Title>
                    <Flex vertical className="subscription">
                      <Text level={1}>{item.description}</Text>
                      <Text level={1}>{item.subDescription}</Text>
                    </Flex>
                  </Flex>
                </Card>
              </div>
            </Col>
          );
        })}
      </Row>
    </CommonPageLayout>
  );
};

export default SettingPage;
