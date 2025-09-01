/* eslint-disable no-unused-vars */
'use client';
import React from 'react';

import { Col, Row } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getJobRecordMetadata } from '@/components/common/metadata/metabench';
import SmartQuoteJobLayout from '@/components/metabench/smartQuote/SmartQuoteJobLayout';
import '../../../datasetdashboard.css';
import { useGetSmartQuoteDetailsByTypeQuery } from '@/redux/actions';

type Props = { params: Params };

const RecordDetail: React.FC<Props> = ({ params }) => {
  const { jobId, recordId } = params;
  const router = useRouter();

  const recordDetailQuery = useGetSmartQuoteDetailsByTypeQuery(
    { body: { id: recordId }, type: 'smartquote_ds' },
    { skip: !recordId }
  );

  return (
    <SmartQuoteJobLayout
      detailName={''}
      onBack={router.back}
      breadcrumb={[
        { title: 'Dataset Dashboard', href: '/dashboard/metabench/dataset' },
        { title: 'Jobs', href: '/dashboard/metabench/dataset/jobs' },
        { title: 'Job Records', href: `/dashboard/metabench/dataset/jobs/${jobId}` },
        { title: 'Record Detail' }
      ]}
    >
      <Row style={{ marginTop: '1rem' }}>
        <Col span={24}>
          <DetailRenderer
            items={getJobRecordMetadata()}
            numCols={3}
            objectDetail={recordDetailQuery?.data?.results?.[0]}
            selectionMap={{}}
          />
        </Col>
      </Row>
    </SmartQuoteJobLayout>
  );
};

export default RecordDetail;
