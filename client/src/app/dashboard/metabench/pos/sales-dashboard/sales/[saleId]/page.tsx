/* eslint-disable no-unused-vars */
'use client';
import React from 'react';

import { Col, Row } from 'antd';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getPOSSalesMetadata } from '@/components/common/metadata/metabench';
import POSJobLayout from '@/components/metabench/pos/POSJobLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetMetabenchObjByNameQuery, useGetSmartQuoteDetailsByTypeQuery } from '@/redux/actions';
import '../../../datasetdashboard.css';

type Props = { params: Params };

const SaleRecordDetail: React.FC<Props> = ({ params }) => {
  const { saleId } = params;
  const router = useRouter();
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Common.pos,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const SaleRecordDetailQuery = useGetSmartQuoteDetailsByTypeQuery(
    { body: { id: saleId }, type: 'pos' },
    { skip: !saleId }
  );

  return (
    <POSJobLayout
      detailName={''}
      onBack={router.back}
      breadcrumb={[
        { title: 'Workspace', href: '/dashboard/metabench/pos' },
        { title: 'Dashboard', href: '/dashboard/metabench/pos/sales-dashboard' },
        { title: 'Sales', href: '/dashboard/metabench/pos/sales-dashboard/sales' },
        { title: SaleRecordDetailQuery?.data?.results?.[0]?.uniquereferenceno }
      ]}
    >
      <Row style={{ marginTop: '1rem' }}>
        <Col span={24}>
          <DetailRenderer
            items={getPOSSalesMetadata({ entityDef: entityDefQuery?.data })}
            numCols={3}
            objectDetail={SaleRecordDetailQuery?.data?.results?.[0]}
            selectionMap={{}}
          />
        </Col>
      </Row>
    </POSJobLayout>
  );
};

export default SaleRecordDetail;
