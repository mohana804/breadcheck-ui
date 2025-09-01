import React from 'react';

import { Col, Row } from 'antd';
import styled from 'styled-components';

import Modal from '@/components/custom/Modal';
import Tag from '@/components/workflow/custom/Tag';

const OppirtunityDataDiv = styled.div`
  margin-top: 8px;
`;

type Props = { fromDetail: any; open: boolean; onCancel: () => any };

const CromOptyFormModal: React.FC<Props> = ({ fromDetail, open, onCancel }) => {
  const createOpty = async () => {
    // create opty
  };

  return (
    <Modal width={400} open={open} okText="Create" onCancel={onCancel} onOk={createOpty} title="Create CRM Opportunity">
      <Row>
        <Col span={8}>Opportunity Number</Col>
        <Col span={10} offset={1}>
          <Tag color="success">{fromDetail?.opportunityId}</Tag>
        </Col>
      </Row>
      <OppirtunityDataDiv>
        <Row>
          <Col span={8}>Opportunity Name</Col>
          <Col span={10} offset={1}>
            <Tag color="rgb(68, 217, 249)">{fromDetail?.name}</Tag>
          </Col>
        </Row>
      </OppirtunityDataDiv>
      <OppirtunityDataDiv>
        <Row>
          <Col span={8}>Status</Col>
          <Col span={10} offset={1}>
            <Tag color="#0958d9">{fromDetail?.status}</Tag>
          </Col>
        </Row>
      </OppirtunityDataDiv>
      <OppirtunityDataDiv>
        <Row>
          <Col span={8}>Expected Close Date</Col>
          <Col span={10} offset={1}>
            <Tag color="#f50">{fromDetail?.expectedCloseDate}</Tag>
          </Col>
        </Row>
      </OppirtunityDataDiv>
      <OppirtunityDataDiv>
        <Row>
          <Col span={8}>Currency</Col>
          <Col span={10} offset={1}>
            <Tag color="success">{fromDetail?.currency}</Tag>
          </Col>
        </Row>
      </OppirtunityDataDiv>
    </Modal>
  );
};

export default CromOptyFormModal;
