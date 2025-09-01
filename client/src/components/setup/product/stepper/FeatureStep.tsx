'use client';
import React, { useEffect, useRef, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { filter, map } from 'lodash';

import { getProductFeatureStepMetadata } from '@/components/common/metadata/setup';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetSetupObjectQuery } from '@/redux/actions';
import { usePostSetupObjectMutation } from '@/redux/actions/setupAPI';
import { IPriceListItem } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct, StepType } from '@/types/setup/product';

type Props = {
  pli?: any;
  currentStep: number;
  agentXTemplate?: IGroupTemplate;
  featureXTemplate?: IGroupTemplate;
  featureOfferingTemplate?: IGroupTemplate;
  product: IProduct;
  stepsCount: number;
  agentOfferingTemplate?: IGroupTemplate;
  // eslint-disable-next-line no-unused-vars
  handleStepChange: (action: string, type: string) => any;
  onCancel: () => any;
  setTitle: React.Dispatch<React.SetStateAction<string[]>>;
};

const FeatureStep: React.FC<Props> = ({
  // product,
  stepsCount,
  currentStep,
  agentXTemplate,
  featureXTemplate,
  featureOfferingTemplate,
  agentOfferingTemplate,
  handleStepChange,
  onCancel
}) => {
  const gridApiRef = useRef<GridApi | null>(null);
  const allFeaturesRef = useRef<IPriceListItem[] | null>(null);
  const [rowData, setRowData] = useState<IPriceListItem[]>([]);
  const [searchText, setSearchText] = useState('');
  const [templateData, setTemplateData] = useState<{ isFeatureX: boolean; template: IGroupTemplate }>();

  const featureAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.featureOffering_groupTemplate}/${templateData?.template.id}` },
    { skip: !templateData || !templateData.isFeatureX, refetchOnMountOrArgChange: true }
  );

  const agentActionAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.agentOffering_groupTemplate}/${templateData?.template.id}` },
    { skip: !templateData || templateData.isFeatureX, refetchOnMountOrArgChange: true }
  );

  const [postSetupObject, { isLoading: postingSetupObject }] = usePostSetupObjectMutation();

  useEffect(() => {
    if (featureXTemplate || featureOfferingTemplate || agentXTemplate || agentOfferingTemplate) {
      setTemplateData({
        isFeatureX: !!featureXTemplate || !!featureOfferingTemplate,
        template: (featureXTemplate || agentXTemplate || featureOfferingTemplate || agentOfferingTemplate)!
      });
    }
  }, [featureXTemplate, agentXTemplate, featureOfferingTemplate, agentOfferingTemplate]);

  useEffect(() => {
    (async () => {
      if (templateData) {
        const response: any = await postSetupObject({
          pathName: ApiPathNames.Setup.priceListItem_filter_by_product_types + `?page=0&size=999`,
          payload: [templateData.isFeatureX ? 'feature' : 'AgentAction']
        });

        if (response.data) {
          const mapped = map(response.data?.content, (e) => {
            return { ...e, type: e.productType };
          });
          allFeaturesRef.current = mapped;
          setRowData(mapped);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateData]);

  useEffect(() => {
    if (gridApiRef.current) {
      gridApiRef.current.setQuickFilter(searchText);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  const handleNext = async () => {
    if (gridApiRef.current && templateData) {
      const { isFeatureX, template } = templateData;
      const _selectedFeatures = gridApiRef.current.getSelectedRows();
      const addOnFeatureIds: string[] = filter(_selectedFeatures, (f) => f.addOn && !f.default).map((f) => f.productId);
      const defaultAddOnFeatureIds: string[] = filter(_selectedFeatures, (f) => f.addOn && f.default).map(
        (f) => f.productId
      );
      const associationResponse: any = await postSetupObject({
        pathName: isFeatureX ? ApiPathNames.Setup.featureOffering : ApiPathNames.Setup.agentOffering,
        payload: {
          name: template.name,
          groupTemplateId: template.id,
          featureIds: _selectedFeatures.map((f) => f.productId),
          addOnFeatureIds,
          defaultAddOnFeatureIds
        }
      });
      const isSuccess = dispatchResponseMessage({
        response: associationResponse,
        entity: 'Feature Group Association',
        type: 'save'
      });
      if (isSuccess) {
        onCancel();
      }
    }
  };

  const handleCheckAssociatedFeatures = (api: GridApi) => {
    if (!api || !api.getRowNode || !templateData) return;
    api.forEachNode((node) => {
      node.addEventListener('dataChanged', () => {
        if (node.data.addOn || node.data.default) {
          node.setSelected(true);
        }
      });
    });
    if (!featureAssocsQuery.data && !agentActionAssocsQuery.data) return;
    const { features, addonsFeatures, defaultFeatures } = templateData.isFeatureX
      ? featureAssocsQuery.data
      : agentActionAssocsQuery.data;
    const featureIds: string[] = map(features, (f) => f.id) || [];
    const addonFeatureIds: string[] = map(addonsFeatures, (f) => f.id) || [];
    const defaultFeatureIds: string[] = map(defaultFeatures, (f) => f.id) || [];

    api.forEachNode((node) => {
      if (featureIds.includes(node.data.productId)) {
        node.setSelected(true);
      }
      const isAddon = addonFeatureIds.concat(defaultFeatureIds).includes(node.data.productId);
      const isDefault = defaultFeatureIds.includes(node.data.productId);
      node.setData({
        ...node.data,
        addOn: isAddon,
        default: isAddon && isDefault
      });
    });
  };

  return (
    <>
      <div className="mb-3" style={{ height: 'calc(100% - 36px - 12px)' }}>
        <Table
          loading={postingSetupObject || featureAssocsQuery.isFetching || agentActionAssocsQuery.isFetching}
          table={{
            rowData,
            columnDefs: mapTableColumns({
              fields: getProductFeatureStepMetadata()
            }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true,
            onFirstDataRendered: (e) => handleCheckAssociatedFeatures(e.api),
            onRowDataUpdated: (e) => handleCheckAssociatedFeatures(e.api),
            onGridReady: (e) => {
              gridApiRef.current = e.api;
            }
          }}
          tableActionsProps={{
            objectName: 'feature',
            hiddenDropdown: true,
            onSearchValueChange: setSearchText
          }}
        />
      </div>
      <StepButtons
        nextText={currentStep === stepsCount - 1 ? 'Save' : 'Next'}
        onBack={() => handleStepChange('back', StepType.Options)}
        onNext={handleNext}
        onCancel={onCancel}
      />
    </>
  );
};

export default FeatureStep;
