'use client';
import React, { useState } from 'react';

import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Col, Flex, Row, Tabs } from 'antd';
import { CgPassword } from 'react-icons/cg';
import { CiUser } from 'react-icons/ci';
import { PiHashStraight } from 'react-icons/pi';
import { PiCodesandboxLogoLight } from 'react-icons/pi';
import { RiLockPasswordLine } from 'react-icons/ri';
import { SiAwssecretsmanager } from 'react-icons/si';
import { useDispatch } from 'react-redux';
import styled from 'styled-components';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import ESignatureView from '@/components/workshop/EsignatureView';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetAllNotificationsObjectsQuery } from '@/redux/actions';
import metabenchAPI, { useDeleteMetabenchObjectsMutation, useGetMetabenchApiQuery } from '@/redux/actions/metabenchAPI';
import { Mode } from '@/types/modal';

import MapperDetail from './MapperDetail';
import AddMapperModal from '../modal/AddMapperModal';
import ConnectorConfigurationModal from '../modal/ConnectorConfigurationModal';
import ConnectorMapperConfigModal from '../modal/ConnectorMapperConfigModal';
import EmailServicesConfigurationModal from '../modal/EmailServicesConfigurationModal';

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

const ConnectorView: React.FC<any> = ({ selectedTab }) => {
  const dispatch = useDispatch();
  const [layoutType, setLayoutType] = useState<any>('salesforce-sf');
  const [addMapper, setAddMapper] = useState(false);
  const [mapperDetailId, setMapperDetailId] = useState<any>();
  const [mapperEditeData, setMapperEditeData] = useState({});
  const [openModal, setOpenModal] = useState<string>('');
  const [deleteMapper] = useDeleteMetabenchObjectsMutation();

  const mappersQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.mappers });
  const sfQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.connectors });
  const emailServicesQuery = useGetAllNotificationsObjectsQuery({ pathName: 'email-config' });

  const handleView = (id: any) => {
    setMapperDetailId(id);
  };

  const handleClickEdit = () => {
    setOpenModal(layoutType);
  };

  const handleEdit = async (id: any) => {
    const response: any = await dispatch(
      metabenchAPI.endpoints.getMetabenchApi.initiate({ pathName: `${ApiPathNames.Metabench.mappers}/byId?id=${id}` })
    );
    setMapperEditeData(response?.data);
    setAddMapper(true);
  };

  const handleDelete = async (id: any) => {
    const deleteResponse: any = await deleteMapper({
      pathName: `${ApiPathNames.Metabench.mappers}/${id}`,
      requestBody: {}
    });
    if (deleteResponse?.data?.data && deleteResponse?.data?.status === 'SUCCESS') {
      dispatchResponseMessage({
        response: deleteResponse,
        entity: 'Mapper',
        messageType: 'success',
        name: '',
        successMessage: <>{deleteResponse?.data?.message}</>
      });
    } else {
      dispatchResponseMessage({
        response: '',
        entity: 'Mapper',
        messageType: 'error',
        name: '',
        errorMessage: <>{deleteResponse?.error?.error}</>
      });
    }
    mappersQuery.refetch();
  };

  return (
    <IntegrationDataDiv>
      {selectedTab === 'emailServices' && openModal === 'emailServices' && (
        <EmailServicesConfigurationModal
          open={true}
          entity={'Email Services'}
          onCancel={() => setOpenModal('')}
          query={emailServicesQuery}
        />
      )}
      {selectedTab === 'salesforce' && openModal === 'salesforce-sf' && (
        <ConnectorConfigurationModal
          open={openModal === 'salesforce-sf'}
          entity={'Salesforce'}
          onCancel={() => setOpenModal('')}
          query={sfQuery}
        />
      )}
      {selectedTab === 'salesforce' && openModal === 'salesforce-m' && (
        <ConnectorMapperConfigModal
          open={openModal === 'salesforce-m'}
          mode={Mode.Create}
          editedData={{}}
          onClose={() => setOpenModal('')}
        />
      )}
      {selectedTab === 'salesforce' && (
        <>
          <Tabs
            className="w-[436px] [&_.ant-tabs-nav]:m-0"
            size="small"
            activeKey={layoutType}
            onChange={(key) => {
              setLayoutType(key);
            }}
            items={[
              { label: 'Salesforce', key: 'salesforce-sf' },
              { label: 'Mappers', key: 'salesforce-m' }
            ]}
          />
          {layoutType === 'salesforce-sf' && (
            <>
              <Flex style={{ flexDirection: 'row-reverse' }}>
                <Button icon={<EditOutlined />} type="text" onClick={handleClickEdit}>
                  Edit
                </Button>
              </Flex>
              <Row>
                <Col span={4} offset={1}>
                  <Flex gap="8px">
                    <span className="icon">
                      <PiHashStraight color="#6161FF" />
                    </span>
                    <span className="field"> Connector</span>
                  </Flex>
                </Col>
                <Col span={8} className="value-wrap">
                  <span style={{ background: '#E6F4FF' }}>
                    <span>{sfQuery?.data?.[0]?.connectorType}</span>
                  </span>
                </Col>
              </Row>
              <Row>
                <Col span={4} offset={1}>
                  <Flex gap="8px">
                    <span className="icon">
                      <PiHashStraight color="#6161FF" />
                    </span>
                    <span className="field"> Name</span>
                  </Flex>
                </Col>
                <Col span={8} className="value-wrap">
                  <span> {sfQuery?.data?.[0]?.name}</span>
                </Col>
              </Row>
              <Row>
                <Col span={4} offset={1}>
                  <Flex gap="8px">
                    <span className="icon">
                      <PiCodesandboxLogoLight color="#FF3D57" />
                    </span>
                    <span className="field"> Environment</span>
                  </Flex>
                </Col>
                <Col span={8} className="value-wrap">
                  <span> {sfQuery?.data?.[0]?.isSandbox ? 'Sandbox' : 'Production'}</span>
                </Col>
              </Row>
              <Row>
                <Col span={4} offset={1}>
                  <Flex gap="8px">
                    <span className="icon">
                      <CiUser color="#00C5BD" />
                    </span>
                    <span className="field"> Username</span>
                  </Flex>
                </Col>
                <Col span={8} className="value-wrap">
                  <span> {sfQuery?.data?.[0]?.username}</span>
                </Col>
              </Row>
              <Row>
                <Col span={4} offset={1}>
                  <Flex gap="8px">
                    <span className="icon" style={{ filter: 'blur(3px)' }}>
                      <RiLockPasswordLine color="#FAAD14" />
                    </span>
                    <span className="field"> Password</span>
                  </Flex>
                </Col>
                <Col span={8} className="value-wrap">
                  <span style={{ filter: 'blur(3px)' }}> {sfQuery?.data?.[0]?.password}</span>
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
                <Col span={8} className="value-wrap">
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
                <Col span={8} className="value-wrap">
                  <span style={{ filter: 'blur(3px)' }}> {sfQuery?.data?.[0]?.clientSecret}</span>
                </Col>
              </Row>
              <Row>
                <Col span={4} offset={1}>
                  <Flex gap="8px">
                    <span className="icon">
                      <CgPassword color="#00C5BD" />
                    </span>
                    <span className="field"> Security Token</span>
                  </Flex>
                </Col>
                <Col span={8} className="value-wrap">
                  <span style={{ filter: 'blur(3px)' }}> {sfQuery?.data?.[0]?.securityToken}</span>
                </Col>
              </Row>
            </>
          )}
          {layoutType === 'salesforce-m' && (
            <>
              <Flex style={{ flexDirection: 'row-reverse' }}>
                <Button
                  key="addQuoteFromOpportunity"
                  size="large"
                  type="default"
                  icon={<PlusOutlined />}
                  onClick={() => setAddMapper(true)}
                >
                  Add Mapper
                </Button>
              </Flex>
              <Table
                loading={mappersQuery.isFetching}
                table={{
                  rowData: mappersQuery?.data,
                  columnDefs: mapTableColumns({
                    fields: [
                      {
                        name: 'name',
                        type: FieldDataTypes.text,
                        isEditable: true,
                        isViewable: true,
                        rules: [{ required: true }],
                        span: 24,
                        minWidth: 200
                      },
                      {
                        name: 'sourceObjectName',
                        label: 'Salesforce',
                        type: FieldDataTypes.text,
                        isEditable: true,
                        isViewable: true,
                        rules: [{ required: true }],
                        span: 24
                      },
                      {
                        name: 'targetObjectName',
                        label: 'qWorks',
                        type: FieldDataTypes.text,
                        isEditable: true,
                        isViewable: true,
                        rules: [{ required: true }],
                        span: 24
                      },
                      {
                        name: 'version',
                        type: FieldDataTypes.text,
                        isEditable: true,
                        isViewable: true,
                        rules: [{ required: true }],
                        span: 24
                      }
                    ],
                    onView: handleView,
                    onEdit: handleEdit,
                    onDelete: handleDelete
                  }),
                  rowSelection: 'multiple',
                  rowMultiSelectWithClick: true,
                  suppressRowClickSelection: true
                }}
                tableActionsProps={{
                  hiddenDropdown: true,
                  objectName: 'mappers'
                }}
              />
            </>
          )}
          {mapperDetailId && (
            <MapperDetail id={mapperDetailId} open={!!mapperDetailId} onCancel={() => setMapperDetailId(undefined)} />
          )}
          {addMapper && (
            <AddMapperModal
              open={addMapper}
              onCancel={() => {
                setAddMapper(false);
                setMapperEditeData({});
                mappersQuery?.refetch();
              }}
              editeData={mapperEditeData}
            />
          )}
        </>
      )}
      {selectedTab === 'docuSign' && <ESignatureView />}
      {selectedTab === 'emailServices' && (
        <>
          <Flex style={{ flexDirection: 'row-reverse' }}>
            <Button icon={<EditOutlined />} type="text" onClick={() => setOpenModal('emailServices')}>
              Edit
            </Button>
          </Flex>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon">
                  <PiHashStraight color="#6161FF" />
                </span>
                <span className="field">User Name</span>
              </Flex>
            </Col>
            <Col span={14} className="value-wrap">
              <span>{emailServicesQuery?.data?.content?.[0]?.userName}</span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon">
                  <PiHashStraight color="#6161FF" />
                </span>
                <span className="field">Password</span>
              </Flex>
            </Col>
            <Col span={14} className="value-wrap">
              <span>{emailServicesQuery?.data?.content?.[0]?.password}</span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon" style={{ filter: 'blur(3px)' }}>
                  <SiAwssecretsmanager color="#FFCA00" />
                </span>
                <span className="field">Port</span>
              </Flex>
            </Col>
            <Col span={14} className="value-wrap">
              <span> ***** </span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon">
                  <SiAwssecretsmanager color="#722ED1" />
                </span>
                <span className="field">Host</span>
              </Flex>
            </Col>
            <Col span={14} className="value-wrap">
              <span> ***** </span>
            </Col>
          </Row>
          <Row>
            <Col span={4} offset={1}>
              <Flex gap="8px">
                <span className="icon">
                  <RiLockPasswordLine color="#FAAD14" />
                </span>
                <span className="field">Sender Mail Address</span>
              </Flex>
            </Col>
            <Col span={14} className="value-wrap">
              <span>{emailServicesQuery?.data?.content?.[0]?.senderMailAddress}</span>
            </Col>
          </Row>
        </>
      )}
    </IntegrationDataDiv>
  );
};

export default ConnectorView;
