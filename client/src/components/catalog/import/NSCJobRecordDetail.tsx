'use client';
import React, { useEffect, useState } from 'react';

import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { find, isEmpty } from 'lodash';

import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import Loading from '@/components/common/loading/Loading';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetMetabenchObjByNameQuery, useGetSmartQuoteDataByTypeQuery } from '@/redux/actions';

import { getNSCMetadata } from './helper';

type Props = { breadcrumb?: ItemType[]; onBack: any; jobId: string; productCode: string };

const NSCJobRecordDetail: React.FC<Props> = ({ breadcrumb, onBack, jobId, productCode }) => {
  const [nscRecordDetail, setNscRecordDetail] = useState<any>({});

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Metabench.nsc,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const recordObjectsQuery = useGetSmartQuoteDataByTypeQuery({
    body: { submittedfileid: jobId },
    limit: 9999,
    offset: 0,
    type: 'nse'
  });

  useEffect(() => {
    if (recordObjectsQuery?.isSuccess) {
      let _data = find(recordObjectsQuery?.data?.results?.[0]?.si, (e) => e?.productid_s === productCode);
      if (!_data) {
        _data = recordObjectsQuery?.data?.results?.[0];
      }
      setNscRecordDetail(_data);
    }
  }, [productCode, recordObjectsQuery]);

  return (
    <>
      {recordObjectsQuery?.isLoading && <Loading />}
      <CommonPageLayout
        headingProps={{
          title: nscRecordDetail?.productid_s,
          onBack,
          breadcrumb
        }}
      >
        {!recordObjectsQuery?.isLoading && isEmpty(nscRecordDetail) ? (
          <ErrorResult
            error="Product for given Code is not available in the syetem"
            errorMessage="Product not found.!"
          />
        ) : (
          <DetailRenderer
            items={getNSCMetadata(entityDefQuery?.data)}
            numCols={3}
            objectDetail={nscRecordDetail}
            selectionMap={[]}
          />
        )}
      </CommonPageLayout>
    </>
  );
};

export default NSCJobRecordDetail;
