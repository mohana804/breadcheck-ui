'use client';
import React, { useEffect, useState } from 'react';

import { find, isEmpty } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { usePathname, useRouter } from 'next/navigation';

import { getCatalogOntologyProductMetadata } from '@/components/catalog/import/helper';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import Loading from '@/components/common/loading/Loading';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { ApiPathNames } from '@/constants/entity';
import {
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSmartQuoteDataByTypeQuery
} from '@/redux/actions';

const JobProductDetail: React.FC<{ params: Params }> = ({ params }) => {
  const { productId } = params;
  const router = useRouter();
  const pathname = usePathname();
  const dsAPIName = 'catalog';
  const ontologyName = 'CatalogOntology';

  const [product, setProduct] = useState<any>({});

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: ontologyName,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const recordObjectsQuery = useGetSmartQuoteDataByTypeQuery({
    body: { submittedfileid: pathname.split('/')[-2] },
    limit: 999,
    offset: 0,
    type: dsAPIName
  });

  useEffect(() => {
    if (recordObjectsQuery.data) {
      const found = find(recordObjectsQuery.data?.results, (r) => r.id === productId);
      console.log(found);
      if (found) setProduct(found);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, recordObjectsQuery]);

  return (
    <>
      {recordObjectsQuery.isFetching && <Loading />}
      <CommonPageLayout
        headingProps={{
          title: product?.productdescription_s,
          onBack: () => router.push(`${pathname.split('/').slice(0, -1).join('/')}`),
          breadcrumb: [
            { title: 'Workshop', href: '/dashboard/import' },
            { title: 'Catalog DataSet', href: `/dashboard/import/catalog` },
            {
              title: 'Job Records',
              href: pathname.split('/').slice(0, -1).join('/')
            },
            { title: product?.productdescription_s }
          ]
        }}
      >
        {!recordObjectsQuery.isFetching && isEmpty(product) ? (
          <ErrorResult
            error="Product for given Code is not available in the syetem"
            errorMessage="Product not found.!"
          />
        ) : (
          <DetailRenderer
            items={getCatalogOntologyProductMetadata(entityDefQuery.data)}
            numCols={3}
            objectDetail={product}
            selectionMap={selectOptionsQuery?.data}
          />
        )}
      </CommonPageLayout>
    </>
  );
};

export default JobProductDetail;
