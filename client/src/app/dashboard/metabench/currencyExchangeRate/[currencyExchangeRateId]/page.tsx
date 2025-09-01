'use client';

import React, { useEffect, useState } from 'react';

import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getExchangeRateMetadata } from '@/components/common/metadata/setup/currency';
import ScrollSpy from '@/components/common/ScrollSpy';
import MetabenchLayout from '@/components/metabench/MetabenchLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { useGetMetabenchObjByIdQuery, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const CurrencyDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currencyExchangeRateId } = params;

  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  const [modalState, setModalState] = useState<{ entity: MetabenchRenderType; mode: Mode; data?: any }>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Metabench.currency_exchange_rate,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const exchangeRateByIdQuery = useGetMetabenchObjByIdQuery(
    { id: currencyExchangeRateId, pathName: ApiPathNames.Metabench.currency_exchange_rate },
    { skip: !currencyExchangeRateId }
  );

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      const metadata = getExchangeRateMetadata({ entityDef: entityDefQuery?.data });
      setAllFields(metadata);
    }
  }, [entityDefQuery]);

  const handleActionCurrencyExchange = (mode: Mode) => {
    setModalState({
      mode,
      entity: MetabenchRenderType.CurrencyExchangeRate,
      data: exchangeRateByIdQuery.data
    });
  };

  const handleCloseModal = () => {
    setModalState(undefined);
  };

  return (
    <MetabenchLayout
      headingProps={{
        title: `${exchangeRateByIdQuery.data?.baseCurrencyIsoCode}-${exchangeRateByIdQuery.data?.targetCurrencyIsoCode}`,
        onBack: () => router.push(RouteNames.Metabench.currency_exchange_rate),
        entityName: EntityNames.Metabench.currency,
        breadcrumb: [
          { title: 'Currency Exchange Rate', href: '/dashboard/metabench/currencyExchangeRate' },
          { title: exchangeRateByIdQuery?.data?.baseCurrencyIsoCode }
        ],
        iconButtons: (common) => [
          common.onEdit(() => handleActionCurrencyExchange(Mode.Edit)),
          common.onDelete(() => handleActionCurrencyExchange(Mode.Delete))
        ]
      }}
      error={exchangeRateByIdQuery.error}
      pathName={ApiPathNames.Metabench.currency}
      getAllPathName={ApiPathNames.Metabench.currency_all}
      onReload={exchangeRateByIdQuery.refetch}
      modalState={modalState}
      onCloseModal={handleCloseModal}
    >
      <div className="h-full">
        <ScrollSpy initialSection={searchParams.get('tab')} sections={['Detail']} titles={['Details']}>
          {[
            <DetailRenderer
              key="currency-exchange-detail-renderer"
              items={allFields}
              numCols={3}
              objectDetail={exchangeRateByIdQuery?.data}
              selectionMap={selectOptionsQuery?.data}
            />
          ]}
        </ScrollSpy>
      </div>
    </MetabenchLayout>
  );
};

export default CurrencyDetail;
