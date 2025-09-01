'use client';

import React, { useEffect, useState } from 'react';

import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getCurrencyMetadata } from '@/components/common/metadata/setup/currency';
import ScrollSpy from '@/components/common/ScrollSpy';
import MetabenchLayout from '@/components/metabench/MetabenchLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { useGetMetabenchObjByIdQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const CurrencyDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currencyId } = params;

  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ entity: MetabenchRenderType; mode: Mode; data?: any }>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Metabench.currency,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const currencyByIdQuery = useGetMetabenchObjByIdQuery(
    { id: currencyId, pathName: ApiPathNames.Metabench.currency },
    { skip: !currencyId }
  );

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      const metadata = getCurrencyMetadata({ entityDef: entityDefQuery?.data });
      setAllFields(metadata);
    }
  }, [entityDefQuery]);

  const handleActionCurrency = (mode: Mode) => {
    setModalState({
      mode,
      entity: MetabenchRenderType.Currency,
      data: currencyByIdQuery.data
    });
  };

  const handleCloseModal = () => {
    setModalState(undefined);
  };

  return (
    <MetabenchLayout
      headingProps={{
        title: currencyByIdQuery.data?.currencyIsoCode,
        onBack: () => router.push('/dashboard/metabench/currency'),
        entityName: EntityNames.Metabench.currency,
        breadcrumb: [
          { title: 'Currency', href: '/dashboard/metabench/currency' },
          { title: currencyByIdQuery?.data?.currencyIsoCode }
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionCurrency(Mode.Edit)),
          common.onDelete(() => handleActionCurrency(Mode.Delete))
        ]
      }}
      error={currencyByIdQuery.error}
      pathName={ApiPathNames.Metabench.currency}
      getAllPathName={ApiPathNames.Metabench.currency_all}
      onReload={currencyByIdQuery.refetch}
      modalState={modalState}
      onCloseModal={handleCloseModal}
    >
      <div className="h-full">
        <ScrollSpy initialSection={searchParams.get('tab')} sections={['Detail']} titles={['Details']}>
          {[
            <DetailRenderer
              key="currency-detail-renderer"
              items={allFields}
              numCols={3}
              objectDetail={currencyByIdQuery?.data}
              selectionMap={selectOptionsQuery?.data}
            />
          ]}
        </ScrollSpy>
      </div>
    </MetabenchLayout>
  );
};

export default CurrencyDetail;
