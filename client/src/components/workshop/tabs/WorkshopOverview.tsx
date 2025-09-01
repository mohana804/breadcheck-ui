import React, { useEffect, useRef, useState } from 'react';

import { Flex } from 'antd';

import TableActions from '@/components/common/page/TableActions';
import { EntityNames } from '@/constants/entity';
import { Mode } from '@/types/modal';

import ActiveContractsTable from '../table/ActiveContractsTable';
import ExpiringContractsTable from '../table/ExpiringContractsTable';
import OpportunitiesTable from '../table/OpportunitiesTable';
import RecentContractsTable from '../table/RecentContractsTable';

type Props = {
  triggerRefetch: number;
  setModalState: React.Dispatch<React.SetStateAction<{ mode: Mode; data?: any } | undefined>>;
};
const WorkshopOverview: React.FC<Props> = ({ triggerRefetch, setModalState }) => {
  const OpportunitiesTableRef: any = useRef(null);
  const RecentContractsTableRef: any = useRef(null);
  const ActiveContractsTableRef: any = useRef(null);
  const ExpiringContractsTableRef: any = useRef(null);
  const [searchValue, setSearchValue] = useState<string>('');

  useEffect(() => {
    if (triggerRefetch > 0) {
      handleRefetch();
    }
  }, [triggerRefetch]);

  const handleRefetch = () => {
    const refs = [OpportunitiesTableRef, RecentContractsTableRef, ActiveContractsTableRef, ExpiringContractsTableRef];
    refs.forEach((ref) => {
      if (ref?.current && typeof ref.current.refetchFilter === 'function') {
        ref.current.refetchFilter();
      }
    });
  };

  const handleSearchText = (val: string) => {
    setSearchValue(val);
  };

  return (
    <Flex gap={16} vertical>
      <TableActions
        objectName={EntityNames.Clm.contract}
        onFilter={() => {}}
        onReload={handleRefetch}
        onSearchValueChange={handleSearchText}
        onCreate={() => setModalState({ mode: Mode.Create })}
        hiddenDropdown
      />
      <OpportunitiesTable ref={OpportunitiesTableRef} setModalState={setModalState} searchValue={searchValue} />
      <RecentContractsTable ref={RecentContractsTableRef} setModalState={setModalState} searchValue={searchValue} />
      <Flex gap={24} className="mb-4">
        <ActiveContractsTable ref={ActiveContractsTableRef} setModalState={setModalState} searchValue={searchValue} />
        <ExpiringContractsTable ref={ExpiringContractsTableRef} setModalState={setModalState} />
      </Flex>
    </Flex>
  );
};

export default WorkshopOverview;
