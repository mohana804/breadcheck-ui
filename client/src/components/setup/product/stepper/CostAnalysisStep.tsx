import React from 'react';

import { AgGridReact } from 'ag-grid-react';
import { Flex } from 'antd';
import { find, flatten, isEmpty, uniqBy } from 'lodash';

import StepButtons from '@/components/common/StepButtons';
import { Button, Collapse, Table } from '@/components/common2';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import { useGetMetabenchApiQuery, useGetSetupObjectQuery } from '@/redux/actions';
import setupAPI, { usePostSetupObjectMutation, useUpsertSetupObjectMutation } from '@/redux/actions/setupAPI';
import { ICostComponent, IPriceListItem, IProduct, StepType } from '@/types/setup';

import { getCostComponentMetadata } from '../../productv2/metadata/costProfile.metadata';
import CommonMatrixTable from '../matrix/CommonMatrixTable';
export type CostAnalysisStepRef = {
  save: () => Promise<void>;
};

export type CostAnalysisStepProps = {
  product: IProduct;
  productsId: string[];
  priceListItem: IPriceListItem;
  stepsCount: number;
  currentStep: number;
  onCancel: () => void;
  // eslint-disable-next-line no-unused-vars
  handleStepChange: (action: string, type: string) => any;
};
const CostAnalysisStep = React.forwardRef<CostAnalysisStepRef, CostAnalysisStepProps>(
  ({ product, productsId, priceListItem, currentStep, stepsCount, onCancel, handleStepChange }, ref) => {
    const dispatch = useAppDispatch();
    const costCompsTableRef = React.useRef<AgGridReact>(null);

    // STATES
    const [costComps, setCostComps] = React.useState<ICostComponent[]>([]);
    const [estimating, setEstimating] = React.useState(false);
    const [estimatedCost, setEstimatedCost] = React.useState<number>();

    // QUERIES
    const uomsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });
    const productsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.products });

    const currenciesQuery = useGetMetabenchApiQuery({ pathName: ApiPathNames.Metabench.currency_all });
    const costCompsByAgentQuery = useGetSetupObjectQuery(
      { pathName: `${ApiPathNames.Setup.Cost.agent_components_by_agentId}/${product.id}` },
      { refetchOnMountOrArgChange: true }
    );
    const [postSetupObject] = usePostSetupObjectMutation();
    const [saveSetupObject] = useUpsertSetupObjectMutation();

    const fetchCostComponents = React.useCallback(async () => {
      if (!costCompsByAgentQuery.data) return;
      if (isEmpty(productsId)) {
        setCostComps(costCompsByAgentQuery.data.map((cc: ICostComponent) => ({ ...cc })));
        return;
      }
      const promises = productsId.map(async (productId) => {
        const res = await dispatch(
          setupAPI.endpoints.getSetupObject.initiate({
            pathName: `${ApiPathNames.Setup.Cost.components_by_productId}/${productId}`
          })
        );

        return res.data;
      });

      const costComps = uniqBy(flatten(await Promise.all(promises)), 'id');
      setCostComps(
        costComps.map((cc) => {
          const agentCC = find(costCompsByAgentQuery.data, (acc) => acc.id === cc.id);
          return { ...cc, ...agentCC, usage: agentCC?.usage ?? 0 };
        })
      );

      // dispatch
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [productsId, costCompsByAgentQuery]);

    const estimateCost = async () => {
      if (!costCompsTableRef.current) return;
      setEstimating(true);
      const tableCostComps: ICostComponent[] = [];
      costCompsTableRef.current.api.forEachNode((node) => tableCostComps.push(node.data));

      const response: any = await postSetupObject({
        pathName: 'estimated-cost/calculate',
        payload: {
          priceListItemId: priceListItem.id,
          costComponents: tableCostComps.map(({ id, usage }) => ({
            costComponentId: id,
            usage: usage ?? 0
          }))
        }
      });
      setEstimating(false);
      setEstimatedCost(response.data.estimatedCost);
    };

    // EFFECTS
    React.useEffect(() => {
      fetchCostComponents();
    }, [fetchCostComponents]);

    // METHODS
    const save = async () => {
      if (!costCompsTableRef.current) return;
      const tableCostComps: ICostComponent[] = [];
      costCompsTableRef.current.api.forEachNode((node) => tableCostComps.push(node.data));

      const payload = tableCostComps.map((cost) => ({
        ...cost,
        agentId: product.id,
        costComponentId: cost.id,
        priceListItemId: priceListItem.id
      }));
      const response: any = await saveSetupObject({
        payload,
        pathName: ApiPathNames.Setup.Cost.agent_components
      });
      dispatchResponseMessage({ response, entity: 'Agent Cost-Components' });
      handleStepChange('next', StepType.CostAnalysis);
    };

    // REF
    React.useImperativeHandle(ref, () => ({ save }));

    return (
      <>
        <Flex vertical gap={20} style={{ height: 'calc(100% - 48px)', overflow: 'auto' }}>
          <Collapse title="Rate Matrix" tokenColorKey="blue8">
            <CommonMatrixTable priceListItem={priceListItem} hideDimensions />
          </Collapse>

          <Collapse title="Cost Components" tokenColorKey="cyan8">
            <div className="mb-2">
              <Button size="small" onClick={estimateCost} loading={estimating}>
                Estimate cost: ${estimatedCost ?? '__'}
              </Button>
            </div>
            <div className="h-[250px]">
              <Table
                ref={costCompsTableRef}
                rowData={costComps}
                metadata={{
                  metadata: getCostComponentMetadata({
                    uoms: uomsQuery.data,
                    products: productsQuery.data,
                    currencies: currenciesQuery.data
                  })
                }}
              />
            </div>
          </Collapse>
        </Flex>
        <div className="mt-3">
          <StepButtons
            nextText={currentStep === stepsCount - 1 ? 'Save' : 'Next'}
            onBack={() => handleStepChange('back', StepType.CostAnalysis)}
            onNext={save}
            onCancel={onCancel}
          />
        </div>
      </>
    );
  }
);

CostAnalysisStep.displayName = 'CostAnalysisStep';

export default CostAnalysisStep;
