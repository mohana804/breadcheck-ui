'use client';
import React, { useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';

import ClauseLayout from '@/components/clm/clause/ClauseLayout';
import ClauseListPage from '@/components/clm/clause/ClauseListPage';
import { IClause } from '@/types/clm';
import { Mode } from '@/types/modal';

const ClausePage: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = searchParams?.get('source');
  const [modalState, setModalState] = useState<{ mode: Mode; data?: IClause }>();
  const [triggerRefetch, setTriggerRefetch] = useState(0);
  return (
    <ClauseLayout
      headingProps={{
        title: 'Clause Library',
        ...(source === 'workspace' && {
          onBack: () => router.push('/dashboard/workshop?entity=contract&tab=workspace')
        }),
        buttons: [
          <Button
            key="addCrmEntityButton"
            size="large"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalState({ mode: Mode.Create })}
          >
            Clause
          </Button>
        ]
      }}
      modalState={modalState}
      onCloseModal={() => setModalState(undefined)}
      onRefetchData={() => setTriggerRefetch((prev) => prev + 1)}
    >
      <ClauseListPage
        setModalState={setModalState}
        triggerRefetch={triggerRefetch}
        setTriggerRefetch={setTriggerRefetch}
      />
    </ClauseLayout>
  );
};

export default ClausePage;
