'use client';
import React, { useState } from 'react';

import { PlusSquareOutlined, SaveOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useRouter } from 'next/navigation';

import Bag from '@/components/bag/Bag';
import BagActionFormModal from '@/components/bag/modal/BagActionFormModal';
import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import { STATUS_FINALIZED, STATUS_SAVED } from '@/components/cpq/quote/helper';
import { LabelNames } from '@/constants/app';
import useCatalog from '@/hooks/useCatalog';
import { Mode } from '@/types/modal';

const BagPage: React.FC = () => {
  const router = useRouter();
  const { refetchInitialBag } = useCatalog();
  const [quoteModal, setQuoteModal] = useState<any>();

  const createQuote = (status: string) => {
    setQuoteModal({ status });
  };

  return (
    <CommonPageLayout
      headingProps={{
        title: 'Bag',
        onBack: () => router.push('/dashboard/catalog'),
        breadcrumb: [{ title: 'Price Book', href: '/dashboard/catalog' }, { title: 'Bags' }],
        buttons: [
          <Button key={Math.random()} size="large" icon={<SaveOutlined />} onClick={() => createQuote(STATUS_SAVED)}>
            Save {LabelNames.offer_quote}
          </Button>,
          <Button
            key={Math.random()}
            size="large"
            icon={<PlusSquareOutlined />}
            onClick={() => createQuote(STATUS_FINALIZED)}
          >
            Finalize {LabelNames.offer_quote}
          </Button>
        ]
      }}
      modals={[
        <BagActionFormModal
          key={'Modal-quote'}
          mode={Mode.Create}
          open={!!quoteModal}
          onClose={() => setQuoteModal(undefined)}
          editedData={quoteModal}
        />
      ]}
    >
      <Bag entity="Bag" onCleanBagSuccess={refetchInitialBag} />
    </CommonPageLayout>
  );
};

export default BagPage;
