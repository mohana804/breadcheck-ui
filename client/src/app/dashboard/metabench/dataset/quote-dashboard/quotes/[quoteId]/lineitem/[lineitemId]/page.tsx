'use client';
import React, { useState } from 'react';

import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getSmartQuoteLineItemsMetadata } from '@/components/common/metadata/metabench';
import SmartQuoteHeaderLayout from '@/components/metabench/smartQuote/SmartQuoteHeaderLayout';
import { useGetSmartQuoteDetailsByTypeQuery } from '@/redux/actions';
import { SmartQuoteFormType } from '@/types/metabench/smartQuote';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const LineitemDetail: React.FC<Props> = (params) => {
  const {
    params: { lineitemId, quoteId }
  } = params;
  const router = useRouter();
  const [mode, setMode] = useState<Mode>();

  const smartQuoteDetailsByTypeQuery = useGetSmartQuoteDetailsByTypeQuery(
    { body: { id: lineitemId }, type: 'smartquotelineitem' },
    { skip: !lineitemId }
  );

  const handleBack = () => router.push(`/dashboard/metabench/dataset/quote-dashboard/quotes/${quoteId}`);

  const handleEdit = () => {
    setMode(Mode.Edit);
  };
  const handleDelete = () => {
    setMode(Mode.Delete);
  };

  const handleRefetch = () => {
    smartQuoteDetailsByTypeQuery?.refetch();
  };

  return (
    <SmartQuoteHeaderLayout
      mode={mode}
      onBack={handleBack}
      detailName={smartQuoteDetailsByTypeQuery?.data?.results?.[0]?.linenumber}
      editedData={smartQuoteDetailsByTypeQuery?.data?.results?.[0]}
      onCloseModal={() => setMode(undefined)}
      openedFormType={SmartQuoteFormType.LineItem}
      breadcrumb={[
        { title: 'Jobs Workspace', href: '/dashboard/metabench/dataset' },
        { title: 'Smart Quote Workspace', href: '/dashboard/metabench/dataset/quote-dashboard' },
        { title: 'Quotes', href: '/dashboard/metabench/dataset/quote-dashboard/quotes' },
        { title: 'Quote Detail', href: `/dashboard/metabench/dataset/quote-dashboard/quotes/${quoteId}` },
        { title: 'Detail' }
      ]}
      onClickEdit={handleEdit}
      onClickDelete={handleDelete}
      onRefetchData={handleRefetch}
      title="Smart Quote Lineitem Detail"
    >
      <DetailRenderer
        items={getSmartQuoteLineItemsMetadata()}
        numCols={3}
        objectDetail={smartQuoteDetailsByTypeQuery?.data?.results?.[0]}
        selectionMap={{}}
      />
    </SmartQuoteHeaderLayout>
  );
};

export default LineitemDetail;
