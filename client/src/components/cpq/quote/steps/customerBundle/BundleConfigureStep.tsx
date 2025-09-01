import React, { useEffect, useState } from 'react';

import { IGroupCellRendererParams } from 'ag-grid-community';

import { mapBagLineItemsTreeData } from '@/components/bag/helper';
import { getLineItemMetadata } from '@/components/common/metadata/pricing';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import useCatalog from '@/hooks/useCatalog';
import { ILineItem } from '@/types/catalog';
import { IMetadata } from '@/types/common';

import { EditedBundle } from '../../modal/CustomerBundleModal';

type Props = {
  editedBundle?: EditedBundle;
  onCancel: () => any;
  onNextStep: () => any;
  onBackStep: () => any;
};

const BundleConfigureStep: React.FC<Props> = ({ editedBundle, onCancel, onNextStep, onBackStep }) => {
  const { setConfigedLineItem } = useCatalog();
  const [metadata, setMetadata] = useState<IMetadata[]>([]);

  useEffect(() => {
    setMetadata(
      getLineItemMetadata({})
        .filter((field) => field.name !== 'productName')
        .map((field) => (field.name == 'productType' ? { ...field, treeData: true } : { ...field }))
    );
  }, []);

  const handleClickConfigure = (data: ILineItem) => {
    setConfigedLineItem(data);
  };

  return (
    <>
      <div style={{ height: 'calc(100% - 36px)' }} className="pb-3">
        <Table
          table={{
            rowData: mapBagLineItemsTreeData(editedBundle?.lineItems || []),
            columnDefs: mapTableColumns({
              fields: metadata,
              onConfigure: handleClickConfigure
            }),
            treeData: true,
            getDataPath: (data: any) => data.tree,
            autoGroupColumnDef: {
              headerName: 'Name',
              field: 'productName',
              minWidth: 200,
              cellRendererParams: {
                suppressCount: true
              } as IGroupCellRendererParams
            }
          }}
        />
      </div>
      <StepButtons onBack={onBackStep} onNext={onNextStep} onCancel={onCancel} />
    </>
  );
};

export default BundleConfigureStep;
