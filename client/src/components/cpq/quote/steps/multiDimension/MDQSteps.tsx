import React, { useState } from 'react';

import { useGetTimeLocationQuoteAssociationByQuoteIdQuery, useGetTLDataByQuoteIdQuery } from '@/redux/actions';
import { IMDTimeLocationAssociation } from '@/types/cpq/multiDimension';
import { IQuote, MDQStep, QuoteStep } from '@/types/cpq/quote';
import { GraphNodeData } from '@/types/graph';

import DimensionStep from './DimensionStep';
import PriceRecipeStep from './PriceRecipeStep';

export type CommonStepProps = {
  onCancel: () => void;
  onNextStep: () => void;
  onBackStep?: () => void;
};

type Props = {
  quote: IQuote;
  onCancel: () => void;
  onNextStep: () => void;
  onBackStep: () => void;
  currentStep: MDQStep | QuoteStep;
};
const MDQSteps: React.FC<Props> = ({ quote, currentStep, onCancel, onNextStep, onBackStep }) => {
  const [dimensionStepInfo, setDimensionStepInfo] = useState<{
    timeLocationAssocs: IMDTimeLocationAssociation[];
    treeData: GraphNodeData;
    formValues: any;
  }>();

  const { data: allTimeLocationQuoteAssocs, refetch: refetchAllTLQAssocs } =
    useGetTimeLocationQuoteAssociationByQuoteIdQuery(quote.id);
  const tlDataByQuoteIdQuery = useGetTLDataByQuoteIdQuery(
    { quoteId: quote.id },
    { skip: currentStep !== MDQStep.Dimension }
  );

  const handleCancel = () => {
    setDimensionStepInfo(undefined);
    onCancel();
  };

  return (
    <div className="h-full">
      {currentStep == MDQStep.Dimension && (
        <DimensionStep
          allTimeLocationQuoteAssocs={allTimeLocationQuoteAssocs}
          allTimeLocationAssocByQuoteId={tlDataByQuoteIdQuery?.data}
          quote={quote}
          initialInfo={dimensionStepInfo}
          setInfo={setDimensionStepInfo}
          onCancel={handleCancel}
          onNextStep={onNextStep}
          onUpsertSuccess={() => {
            tlDataByQuoteIdQuery?.refetch();
            refetchAllTLQAssocs();
          }}
          onBackStep={onBackStep}
        />
      )}
      {currentStep == MDQStep.PriceRecipe && (
        <PriceRecipeStep
          quoteId={quote.id}
          productConfigId={quote?.productConfigurationId}
          timeLocationAssocs={dimensionStepInfo?.timeLocationAssocs || []}
          onBackStep={onBackStep}
          onCancel={handleCancel}
          onNextStep={onNextStep}
        />
      )}
    </div>
  );
};

export default MDQSteps;
