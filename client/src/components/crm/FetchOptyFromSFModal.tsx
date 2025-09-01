import React, { useState } from 'react';

import { Col, Form, Row } from 'antd';
import { isEmpty } from 'lodash';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import Tag from '@/components/workflow/custom/Tag';
import { FieldDataTypes } from '@/constants/app';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetOptyFromSFMutation, useUpsertCrmObjectMutation, useCreateQuoteFromSFMutation } from '@/redux/actions';

import ModalForm from '../common/modal/ModalForm';

const OppirtunityDataDiv = styled.div`
  margin-top: 8px;
`;

type Props = { open: boolean; onCancel: () => any };

const FetchOptyFromSFModal: React.FC<Props> = ({ open, onCancel }) => {
  const [form] = Form.useForm();
  const router = useRouter();
  const [sfData, setSFData] = useState<any>(null);
  const [fetchFromSF, { isLoading }] = useGetOptyFromSFMutation();
  const [upsertCrmEntity] = useUpsertCrmObjectMutation();
  const [upsertQuote, { isLoading: upsertingQuote }] = useCreateQuoteFromSFMutation();

  const handleSubmit = async (values: any) => {
    if (isEmpty(sfData)) {
      const response: any = await fetchFromSF(values?.opportunityNumber);
      if (response?.error?.status === 500) {
        dispatchResponseMessage({
          response: '',
          entity: 'Fetch Opportunity from SF',
          messageType: 'error',
          name: '',
          errorMessage: <>{response?.error.data.data}</>
        });
      } else {
        setSFData(response?.data);
      }
    } else {
      createOpty();
    }
  };

  const createOpty = async () => {
    let sentPayload = {
      requestBody: {
        opportunityNumber: sfData?.opportunityNumber,
        name: sfData?.name
      },
      entityType: 'opportunities'
    };
    const optyResponse: any = await upsertCrmEntity(sentPayload);
    if (optyResponse?.error?.status === 500) {
      dispatchResponseMessage({
        response: '',
        entity: 'Opportunity',
        messageType: 'error',
        name: '',
        errorMessage: <>{optyResponse?.error.data.data}</>
      });
    } else {
      dispatchResponseMessage({
        response: optyResponse,
        entity: 'Opportunity',
        messageType: 'success',
        name: '',
        successMessage: <>{optyResponse?.data?.message}</>
      });
      //const _optyResponse = { ...optyResponse?.data?.data };
      // delete _optyResponse.opportunityNumber;
      // delete _optyResponse.name;
      // delete _optyResponse.id;

      // const sentPayload = {
      //   //..._optyResponse,
      //   opportunityid: optyResponse?.data?.data?.opportunityNumber,
      //   opportunityname: optyResponse?.data?.data?.opportunityNumber,
      //   documentcollaboration: sfData?.documentCollaboration,
      //   expectedg4date: sfData?.expectedG4Date,
      //   leadbg: sfData?.leadBG,
      //   leadbu: sfData?.leadBU
      // };
      const quoteResponse: any = await upsertQuote(sfData);

      if (quoteResponse?.error?.status === 500) {
        dispatchResponseMessage({
          response: '',
          entity: 'Quote',
          messageType: 'error',
          name: '',
          errorMessage: <>{quoteResponse?.error.data.data}</>
        });
      } else {
        dispatchResponseMessage({
          response: quoteResponse,
          entity: 'Quote',
          messageType: 'success',
          name: '',
          successMessage: <>Successful</>
        });
        onCancel();
        router.replace(`/dashboard/cpq/quote/${quoteResponse?.data?.quoteId}?isNewQuote=true`);
      }
    }
  };

  return (
    <ModalForm
      form={form}
      width={500}
      open={open}
      title={`Opportunity Search`}
      fields={[
        {
          canFilter: true,
          cellClass: 'cell web-cell',
          name: 'opportunityNumber',
          type: FieldDataTypes.input,
          hide: false,
          isEditable: true,
          isViewable: true,
          isViewableOnModal: true,
          label: 'Opportunity Number/Name',
          entityType: 'opportunityNumber',
          minWidth: 120,
          span: 12
        }
      ]}
      submitting={isLoading || upsertingQuote}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      primaryActionLabel={!sfData ? 'Fetch' : 'Create'}
    >
      {sfData && (
        <>
          {Object.entries(sfData).map(([key, value]) => (
            <OppirtunityDataDiv key={key}>
              <Row>
                <Col span={8} style={{ textTransform: 'capitalize' }}>
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())}
                </Col>
                <Col span={10} offset={1}>
                  <Tag color="success">{String(value)}</Tag>
                </Col>
              </Row>
            </OppirtunityDataDiv>
          ))}
        </>
      )}
    </ModalForm>
  );
};

export default FetchOptyFromSFModal;
