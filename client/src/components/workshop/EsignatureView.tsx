'use client';
import React, { useState } from 'react';

import { EditOutlined } from '@ant-design/icons';
import { Col, Flex, Row, Tabs } from 'antd';
import { CgPassword } from 'react-icons/cg';
import { PiHashStraight } from 'react-icons/pi';
import { RiLockPasswordLine } from 'react-icons/ri';
import { SiAwssecretsmanager } from 'react-icons/si';
import styled from 'styled-components';

import Button from '@/components/custom/Button';
import { useGetClmObjectQuery } from '@/redux/actions';

import ConnectorConfigurationModal from '../settings/modal/ConnectorConfigurationModal';
import DocuSignConfigurationModal from '../settings/modal/DocuSignConfigurationModal';

const IntegrationDataDiv = styled.div`
  .ant-tabs-tab-btn {
    font-size: 1rem;
  }
  .ant-row {
    margin: 8px 0;

    .ant-col {
      padding: 16px;
      font-size: 0.9rem;
      .ant-flex {
        line-height: 16px;
        .icon {
          font-size: 1rem;
        }
      }

      &.value-wrap {
        background: #f7f7f7;
        word-wrap: break-word;
        span {
          padding: 8px;
        }
      }
    }
  }
`;

const ESignatureView: React.FC = () => {
  const [openModal, setOpenModal] = useState<string>('');
  const [esignLayoutType, setEsignLayoutType] = useState<any>('docuSign-ds');
  const docuSignQuery = useGetClmObjectQuery({ pathName: 'docu-sign' });
  const adobeSignQuery = useGetClmObjectQuery({ pathName: 'adobe-sign' });

  return (
    <IntegrationDataDiv>
      {openModal === 'docuSign-ds' && (
        <DocuSignConfigurationModal
          open={true}
          entity={'DocuSign'}
          onCancel={() => setOpenModal('')}
          query={docuSignQuery}
        />
      )}
      {openModal === 'adobeSign-as' && (
        <ConnectorConfigurationModal
          open={true}
          entity={'Adobe Sign'}
          onCancel={() => setOpenModal('')}
          query={adobeSignQuery}
        />
      )}
      <Tabs
        className="w-[436px] [&_.ant-tabs-nav]:m-0"
        size="small"
        activeKey={esignLayoutType}
        onChange={(key) => {
          setEsignLayoutType(key);
        }}
        items={[
          { label: 'DocuSign', key: 'docuSign-ds' },
          { label: 'AdobeSign', key: 'adobeSign-as' }
        ]}
      />
      {esignLayoutType === 'docuSign-ds' && (
        <>
          <Flex style={{ flexDirection: 'row-reverse' }}>
            <Button icon={<EditOutlined />} type="text" onClick={() => setOpenModal('docuSign-ds')}>
              Edit
            </Button>
          </Flex>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon">
                  <PiHashStraight color="#6161FF" />
                </span>
                <span className="field"> Base Url</span>
              </Flex>
            </Col>
            <Col span={12} className="value-wrap">
              <span style={{ background: '#E6F4FF' }}>
                <span>{docuSignQuery?.data?.content?.[0]?.baseUrl}</span>
              </span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon">
                  <PiHashStraight color="#6161FF" />
                </span>
                <span className="field"> OAuth Base Path</span>
              </Flex>
            </Col>
            <Col span={12} className="value-wrap">
              <span> {docuSignQuery?.data?.content?.[0]?.oauthBasePath}</span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon" style={{ filter: 'blur(3px)' }}>
                  <SiAwssecretsmanager color="#FFCA00" />
                </span>
                <span className="field"> Client ID</span>
              </Flex>
            </Col>
            <Col span={12} className="value-wrap">
              {/* <span style={{ filter: 'blur(3px)' }}> {docuSignQuery?.data?.content?.[0]?.clientId}</span> */}
              <span> ***** </span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon">
                  <SiAwssecretsmanager color="#722ED1" />
                </span>
                <span className="field"> Client Secret</span>
              </Flex>
            </Col>
            <Col span={12} className="value-wrap">
              {/* <span style={{ filter: 'blur(3px)' }}> {docuSignQuery?.data?.content?.[0]?.clientSecret}</span> */}
              <span> ***** </span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon">
                  <RiLockPasswordLine color="#FAAD14" />
                </span>
                <span className="field"> Account Id</span>
              </Flex>
            </Col>
            <Col span={12} className="value-wrap">
              <span> {docuSignQuery?.data?.content?.[0]?.accountId}</span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon">
                  <RiLockPasswordLine color="#FAAD14" />
                </span>
                <span className="field"> User Id</span>
              </Flex>
            </Col>
            <Col span={12} className="value-wrap">
              <span> {docuSignQuery?.data?.content?.[0]?.userId}</span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon">
                  <CgPassword color="#00C5BD" />
                </span>
                <span className="field"> Private Key</span>
              </Flex>
            </Col>
            <Col span={12} className="value-wrap">
              <span>*****</span>
            </Col>
          </Row>
        </>
      )}
      {esignLayoutType === 'adobeSign-as' && (
        <>
          <Flex style={{ flexDirection: 'row-reverse' }}>
            <Button icon={<EditOutlined />} type="text" onClick={() => setOpenModal('adobeSign-as')}>
              Edit
            </Button>
          </Flex>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon" style={{ filter: 'blur(3px)' }}>
                  <SiAwssecretsmanager color="#FFCA00" />
                </span>
                <span className="field"> Client ID</span>
              </Flex>
            </Col>
            <Col span={12} className="value-wrap">
              <span>*****</span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon" style={{ filter: 'blur(3px)' }}>
                  <SiAwssecretsmanager color="#722ED1" />
                </span>
                <span className="field"> Client Secret</span>
              </Flex>
            </Col>
            <Col span={12} className="value-wrap">
              <span>*****</span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon" style={{ filter: 'blur(3px)' }}>
                  <CgPassword color="#00C5BD" />
                </span>
                <span className="field"> Refresh Token</span>
              </Flex>
            </Col>
            <Col span={12} className="value-wrap">
              <span>*****</span>
            </Col>
          </Row>
        </>
      )}
    </IntegrationDataDiv>
  );
};

export default ESignatureView;
