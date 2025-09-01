'use client';
import React from 'react';

import { Col, Row } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getShipmentTrackerJobMetadata } from '@/components/common/metadata/metabench';
import ShipmentTrackerJobLayout from '@/components/metabench/shipmentTracker/ShipmentTrackerJobLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetMetabenchObjByNameQuery, useGetSmartQuoteDetailsByTypeQuery } from '@/redux/actions';

import '../../../datasetdashboard.css';

type Props = { params: Params };

const RecordDetail: React.FC<Props> = ({ params }) => {
  const { jobId, recordId } = params;
  const router = useRouter();
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Common.partnershipmenttracker,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const recordDetailQuery = useGetSmartQuoteDetailsByTypeQuery(
    { body: { id: recordId }, type: 'partnershipmenttracker' },
    { skip: !recordId }
  );

  return (
    <ShipmentTrackerJobLayout
      detailName={''}
      onBack={router.back}
      breadcrumb={[
        { title: 'Shipment Tracker Dashboard', href: '/dashboard/metabench/shipment-tracker' },
        { title: 'Jobs', href: '/dashboard/metabench/shipment-tracker/jobs' },
        { title: 'Job Records', href: `/dashboard/metabench/shipment-tracker/jobs/${jobId}` },
        { title: 'Record Detail' }
      ]}
    >
      <Row style={{ marginTop: '1rem' }}>
        <Col span={24}>
          <DetailRenderer
            items={getShipmentTrackerJobMetadata({ entityDef: entityDefQuery?.data })}
            numCols={3}
            objectDetail={recordDetailQuery?.data?.results?.[0]}
            selectionMap={{}}
          />
        </Col>
      </Row>
    </ShipmentTrackerJobLayout>
  );
};

export default RecordDetail;
