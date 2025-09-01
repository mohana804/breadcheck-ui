'use client';
import React, { useEffect, useState } from 'react';

import { find, isEmpty } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import Loading from '@/components/common/loading/Loading';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetMetabenchObjByNameQuery, useGetSmartQuoteDataByTypeQuery } from '@/redux/actions';

import { getSIMetadata } from '../helper';

const JobProductDetail: React.FC<{ params: Params }> = ({ params }) => {
  const { jobId, id } = params;
  const router = useRouter();
  const dsAPIName = 'sidataset_ds';

  const [recordDetail, setRecordDetail] = useState<any>({});

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Metabench.si,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const recordObjectsQuery = useGetSmartQuoteDataByTypeQuery({
    body: { submittedfileid: jobId },
    limit: 9999,
    offset: 0,
    type: dsAPIName
  });

  useEffect(() => {
    if (recordObjectsQuery?.isSuccess) {
      const found = find(recordObjectsQuery?.data?.results, (e) => e?.id === id);
      console.log(found);
      setRecordDetail(found);
    }
  }, [id, recordObjectsQuery]);
  console.log(recordDetail);

  return (
    <>
      {recordObjectsQuery?.isLoading && <Loading />}
      <CommonPageLayout
        headingProps={{
          title: recordDetail?.description_s,
          onBack: () => router.push(`/dashboard/import/si/${jobId}`),
          breadcrumb: [
            { title: 'Import', href: '/dashboard/import' },
            { title: 'SI Data', href: `/dashboard/import/si` },
            {
              title: 'Job Records',
              href: `/dashboard/import/si/${jobId}`
            },
            { title: recordDetail?.description_s }
          ]
        }}
      >
        {!recordObjectsQuery?.isLoading && isEmpty(recordDetail) ? (
          <ErrorResult
            error="Product for given Code is not available in the syetem"
            errorMessage="Product not found.!"
          />
        ) : (
          <DetailRenderer
            items={getSIMetadata(entityDefQuery?.data)}
            numCols={3}
            objectDetail={recordDetail}
            selectionMap={[]}
          />
        )}
      </CommonPageLayout>
    </>
  );
};

export default JobProductDetail;
