/* eslint-disable no-unused-vars */
'use client';
import React from 'react';

import { Col, Row } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getPOSJobMetadata } from '@/components/common/metadata/metabench';
import POSJobLayout from '@/components/metabench/pos/POSJobLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetMetabenchObjByNameQuery, useGetSmartQuoteDetailsByTypeQuery } from '@/redux/actions';
import '../../../datasetdashboard.css';

type Props = { params: Params };

const RecordDetail: React.FC<Props> = ({ params }) => {
  const { jobId, recordId } = params;
  const router = useRouter();
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Common.pos_ds,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const recordDetailQuery = useGetSmartQuoteDetailsByTypeQuery(
    { body: { id: recordId }, type: 'pos_ds' },
    { skip: !recordId }
  );

  return (
    <POSJobLayout
      detailName={''}
      onBack={router.back}
      breadcrumb={[
        { title: 'Workspace', href: '/dashboard/metabench/pos' },
        { title: 'Jobs', href: '/dashboard/metabench/pos/jobs' },
        { title: 'Job Records', href: `/dashboard/metabench/pos/jobs/${jobId}` },
        { title: recordDetailQuery?.data?.results?.[0]?.uniquereferenceno_s }
      ]}
    >
      <Row style={{ marginTop: '1rem' }}>
        <Col span={24}>
          <DetailRenderer
            items={getPOSJobMetadata({ entityDef: entityDefQuery?.data })}
            numCols={3}
            objectDetail={recordDetailQuery?.data?.results?.[0]}
            selectionMap={{}}
          />
        </Col>
      </Row>
    </POSJobLayout>
  );
};

export default RecordDetail;
