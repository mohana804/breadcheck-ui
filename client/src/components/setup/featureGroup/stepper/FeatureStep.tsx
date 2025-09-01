'use client';
import React, { useEffect, useRef, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { map } from 'lodash';

import { getFeatureMetadata } from '@/components/common/metadata/setup';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetSelectOptionsQuery, useGetSetupObjectQuery, usePostSetupObjectMutation } from '@/redux/actions';
import { IPriceListItem } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

type Props = {
  onBack: () => any;
  onCancel: () => any;
  onNextStep: () => any;
  fgTemplate: IGroupTemplate;
  setSelectedFeatures: React.Dispatch<React.SetStateAction<any[]>>;
};

const FeatureStep: React.FC<Props> = ({ fgTemplate, onBack, onCancel, onNextStep, setSelectedFeatures }) => {
  const gridRef = useRef<GridApi | null>(null);
  const [rowData, setRowData] = useState<IPriceListItem[]>([]);
  const [searchText, setSearchText] = useState('');

  const [filterPLIsByProdType, { isLoading: loadingPLIs }] = usePostSetupObjectMutation();
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const fgByFgTemplateIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.featureGroup_groupTemplate}/${fgTemplate.id}` },
    { refetchOnMountOrArgChange: true }
  );

  const [postSetupObject, { isLoading: postingSetupObject }] = usePostSetupObjectMutation();

  useEffect(() => {
    (async () => {
      const response: any = await filterPLIsByProdType({
        pathName: ApiPathNames.Setup.priceListItem_filter_by_product_types + `?page=0&size=999`,
        payload: ['feature']
      });
      if (response.data) {
        const mapped = map(response.data?.content, (e) => {
          return { ...e, type: e.productType };
        });
        setRowData(mapped);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  const onClickNext = async () => {
    if (gridRef?.current) {
      const selectedPLIs: IPriceListItem[] = gridRef.current.getSelectedRows();
      const associationResponse: any = await postSetupObject({
        pathName: ApiPathNames.Setup.featureGroup,
        payload: {
          ...fgByFgTemplateIdQuery.data?.[0],
          name: fgTemplate.name,
          groupTemplateId: fgTemplate.id,
          features: map(selectedPLIs, (p: IPriceListItem) => p.productId)
        }
      });
      const isSuccess = dispatchResponseMessage({
        response: associationResponse,
        entity: 'Feature Group Association',
        type: 'save'
      });
      if (isSuccess) {
        setSelectedFeatures(selectedPLIs);
        onNextStep();
      }
    }
  };

  return (
    <>
      <div className="pb-3 mt-2" style={{ height: 'calc(100vh - 260px - 36px)' }}>
        <Table
          loading={loadingPLIs}
          table={{
            rowData,
            columnDefs: mapTableColumns({
              fields: getFeatureMetadata(selectOptionsQuery.data).filter((f) => f.name != 'productFamily')
            }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true,
            onGridReady: (params) => (gridRef.current = params.api),
            onSelectionChanged: (e) => setSelectedFeatures(e.api.getSelectedRows()),
            onFirstDataRendered: (e) => {
              const associatedFeatureIds: string[] = fgByFgTemplateIdQuery.data?.[0]?.features || [];
              e.api.forEachNode((node) => {
                const foundAssc = associatedFeatureIds.includes(node.data.productId);
                if (foundAssc) {
                  node.setSelected(true);
                }
              });
            }
          }}
          tableActionsProps={{
            objectName: 'feature',
            hiddenDropdown: true,
            onSearchValueChange: setSearchText
          }}
        />
      </div>
      <StepButtons onNext={onClickNext} onBack={onBack} onCancel={onCancel} loading={postingSetupObject} />
    </>
  );
};

export default FeatureStep;
