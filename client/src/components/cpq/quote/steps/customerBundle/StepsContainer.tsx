import React, { useEffect, useState } from 'react';

import { Steps } from 'antd';
import { indexOf, map } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetCatalogObjectApiQuery, useUpsertProductBundleMutation } from '@/redux/actions';
import { IQuote } from '@/types/cpq/quote';
import { Mode } from '@/types/modal';

import BundleCreateStep from './BundleCreateStep';
import BundleDeployStep from './BundleDeployStep';
import BundleOptionsStep from './BundleOptionsStep';
import BundlePriceStep from './BundlePriceStep';
import { EditedBundle } from '../../modal/CustomerBundleModal';

type Props = {
  editedBundle?: EditedBundle;
  mode: Mode;
  quote?: IQuote;
  accountId?: string;
  onCancel: () => any;
  onRefetch?: () => any;
  setEditedBundle: React.Dispatch<React.SetStateAction<EditedBundle | undefined>>;
};

const StepsContainer: React.FC<Props> = (props) => {
  const { editedBundle, quote, mode, accountId, onCancel, setEditedBundle } = props;

  const [steps] = useState(['Create', 'Select', 'Price', 'Deploy']);
  const [currentStep, setCurrentStep] = useState<'Create' | 'Select' | 'Price' | 'Configure' | 'Validate' | 'Deploy'>(
    'Create'
  );
  const [catalogId, setCatalogId] = useState<string>();

  const allCategoriesByAccountIdQuery = useGetCatalogObjectApiQuery(
    {
      pathName: `${ApiPathNames.Catalog.categories_by_accountId}/${quote?.accountId || accountId || editedBundle?.accountId}`
    },
    { skip: !accountId }
  );
  const catalogByIdQuery = useGetCatalogObjectApiQuery(
    { pathName: `${ApiPathNames.Catalog.catalog}/${catalogId}` },
    { skip: !catalogId }
  );

  const [upsertProdBundle, { isLoading: upsertingProdBundle }] = useUpsertProductBundleMutation();

  useEffect(() => {
    if (allCategoriesByAccountIdQuery.data) setCatalogId(allCategoriesByAccountIdQuery.data?.[0]?.catalogId);
  }, [allCategoriesByAccountIdQuery]);

  useEffect(() => {
    // console.log(editedBundle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  const handleNextStep = () => {
    if (currentStep === 'Deploy') {
      handleCancel();
      return;
    }
    setCurrentStep(() => {
      switch (currentStep) {
        case 'Create':
          return 'Select';
        case 'Select':
          return 'Price';
        case 'Price':
          return 'Deploy';
        // case 'Configure':
        //   refetch();
        //   return 'Validate';
        // case 'Validate':
        //   return 'Deploy';
        default:
          return currentStep;
      }
    });
  };

  const handleBackStep = () => {
    setCurrentStep(() => {
      switch (currentStep) {
        case 'Select':
          return 'Create';
        case 'Price':
          return 'Select';
        // case 'Configure':
        //   return 'Price';
        // case 'Validate':
        //   return 'Configure';
        case 'Deploy':
          return 'Price';
        default:
          return currentStep;
      }
    });
  };

  const handleCancel = async () => {
    if (['Select', 'Price'].includes(currentStep) && mode && editedBundle) {
      const bundleResponse = await upsertProdBundle({
        model: null,
        payload: {
          id: editedBundle.product?.id,
          hasattributes: editedBundle.product?.hasattributes,
          optionGroups: [editedBundle.optionGroup]
        }
      });
      dispatchResponseMessage({
        response: bundleResponse,
        type: 'save',
        name: editedBundle.product?.name,
        entity: 'CFE'
      });
    }
    allCategoriesByAccountIdQuery.refetch();
    setCurrentStep('Create');
    onCancel();
  };

  return (
    <div style={{ height: !['Create', 'Deploy'].includes(currentStep) || !mode ? 'calc(100vh - 190px)' : undefined }}>
      {upsertingProdBundle && <Loading />}

      <>
        <Steps
          size="small"
          items={map(steps, (step) => ({ title: step }))}
          current={indexOf(steps, currentStep)}
          className="px-[10%] mb-3"
        />
        <div style={{ height: 'calc(100% - 40px)' }}>
          {currentStep == 'Create' && (
            <BundleCreateStep
              mode={mode}
              quote={quote}
              accountId={accountId}
              onCancel={handleCancel}
              onNextStep={handleNextStep}
              editedBundle={editedBundle}
              setEditedBundle={setEditedBundle}
            />
          )}
          {currentStep == 'Select' && (
            <BundleOptionsStep
              onCancel={handleCancel}
              onNextStep={handleNextStep}
              onBackStep={handleBackStep}
              editedBundle={editedBundle}
              setEditedBundle={setEditedBundle}
            />
          )}
          {currentStep == 'Price' && (
            <BundlePriceStep
              editedBundle={editedBundle}
              onCancel={handleCancel}
              onNextStep={handleNextStep}
              onBackStep={handleBackStep}
              setEditedBundle={setEditedBundle}
            />
          )}
          {/* {currentStep == 'Configure' && (
            <BundleConfigureStep
              editedBundle={editedBundle}
              onCancel={handleCancel}
              onNextStep={handleNextStep}
              onBackStep={handleBackStep}
            />
          )}
          {currentStep == 'Validate' && (
            <BundleBagStep
              editedBundle={editedBundle}
              onCancel={handleCancel}
              onNextStep={handleNextStep}
              onBackStep={handleBackStep}
              setEditedBundle={setEditedBundle}
            />
          )} */}
          {currentStep == 'Deploy' && (
            <BundleDeployStep
              catalog={catalogByIdQuery.data}
              editedBundle={editedBundle}
              onCancel={handleCancel}
              onNextStep={handleNextStep}
              onBackStep={handleBackStep}
            />
          )}
        </div>
      </>
    </div>
  );
};

export default StepsContainer;
