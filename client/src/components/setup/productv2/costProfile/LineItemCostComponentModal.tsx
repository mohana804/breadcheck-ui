import React from 'react';

import { AgGridReact } from 'ag-grid-react';

import { Modal, ModalProps, Table } from '@/components/common2';
import { ApiPathNames } from '@/constants/entity';
import { LineItem } from '@/contexts/bag/type';
import {
  useGetMetabenchApiQuery,
  useGetPricingEngineApiQuery,
  useGetSetupObjectQuery,
  usePostPricingEngineApiMutation
} from '@/redux/actions';
import { ILineItem } from '@/types/catalog';
import { ICostComponent } from '@/types/setup';

import { getCostComponentMetadata } from '../metadata/costProfile.metadata';

export type LineItemCostComponentModalProps = ModalProps & {
  lineItem: LineItem | ILineItem;
};
export const LineItemCostComponentModal: React.FC<LineItemCostComponentModalProps> = ({ lineItem, ...modalProps }) => {
  const costCompsTableRef = React.useRef<AgGridReact>(null);
  // STATES

  // QUERIES
  const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
  const productsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.products });
  const currenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const costCompsByAgentQuery = useGetPricingEngineApiQuery({
    pathName: `${ApiPathNames.Setup.Cost.components_by_lineItemId}/${lineItem.id}`
  });
  const [post, { isLoading }] = usePostPricingEngineApiMutation();

  // EFFECTS
  // METHODS
  const onSave = async () => {
    const tableCostComps: ICostComponent[] = [];
    costCompsTableRef.current!.api.forEachNode((node) => tableCostComps.push(node.data));
    const payload = tableCostComps.map((cost) => ({
      ...cost,
      agentId: lineItem.productId,
      costComponentId: cost.id,
      priceListItemId: lineItem.priceListItemId
    }));
    await post({
      payload,
      pathName: ApiPathNames.Setup.Cost.lineItem_components
    });
  };

  return (
    <Modal
      {...modalProps}
      title={['Cost Components']}
      okButtonProps={{ children: 'Save', onClick: onSave, loading: isLoading }}
    >
      <div className="h-[250px]">
        <Table
          ref={costCompsTableRef}
          loading={costCompsByAgentQuery.isFetching}
          rowData={costCompsByAgentQuery.data}
          metadata={{
            metadata: getCostComponentMetadata({
              fullEdit: true,
              uoms: uomsQuery.data,
              products: productsQuery.data,
              currencies: currenciesQuery.data
            })
          }}
        />
      </div>
    </Modal>
  );
};
