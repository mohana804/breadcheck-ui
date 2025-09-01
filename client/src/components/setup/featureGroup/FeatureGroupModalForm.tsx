'use client';
import React, { useEffect, useState } from 'react';

import { Steps } from 'antd';
import { useRouter } from 'next/navigation';

import TitleDivider from '@/components/common/modal/TitleDivider';
import Modal from '@/components/custom/Modal';
import { Mode } from '@/types/modal';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct } from '@/types/setup/product';

import BasicStep from './stepper/BasicStep';
import FeatureStep from './stepper/FeatureStep';

/* eslint-disable */
enum StepType {
  Basic = 0,
  Feature = 1,
  Configure = 2
}
/* eslint-enable */

type Props = {
  open: boolean;
  mode: Mode;
  editedData?: any;
  onClose: () => any;
  // onFinish: () => any;
  onRefetchData?: () => any;
};

const FeatureGroupModalForm: React.FC<Props> = ({ ...props }) => {
  const { open, mode, editedData, onClose, onRefetchData } = props;

  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(StepType.Basic);
  // eslint-disable-next-line no-unused-vars
  const [selectedFeatures, setSelectedFeatures] = useState<IProduct[]>([]);
  const [currentFGTemplate, setCurrentFGTemplate] = useState<IGroupTemplate>();

  useEffect(() => {
    if (editedData) setCurrentFGTemplate(editedData);
  }, [editedData]);

  const handleNextStep = () => {
    if (currentStep === StepType.Basic) {
      setCurrentStep(StepType.Feature);
    } else if (currentStep === StepType.Feature) {
      onClose();
      if (mode === Mode.Create) {
        router.push('/dashboard/setup/featureGroup');
      }
      // setCurrentStep(StepType.Configure);
    }
    // else if (currentStep === StepType.Configure) {
    //   onClose();
    //   if (mode === Mode.Create) {
    //     router.push('/dashboard/setup/featureGroup');
    //   }
    //   // onFinish();
    // }
    if (onRefetchData) onRefetchData();
  };

  const handleBackStep = () => {
    if (currentStep === StepType.Feature) {
      setCurrentStep(StepType.Basic);
    } else if (currentStep === StepType.Configure) {
      setCurrentStep(StepType.Feature);
    }
  };

  const handleChangeStep = (step: StepType) => {
    if (mode === Mode.Edit) {
      setCurrentStep(step);
    }
  };

  const handleClose = () => {
    setCurrentStep(StepType.Basic);
    setCurrentFGTemplate(undefined);
    onClose();
  };

  return (
    <Modal
      open={open}
      width={1050}
      onCancel={handleClose}
      footer={null}
      title={
        <>
          Feature Group
          <TitleDivider type="vertical" />
          {mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`}
        </>
      }
    >
      <Steps
        className="pb-4 px-[20%]"
        size="small"
        current={currentStep}
        onChange={handleChangeStep}
        items={[{ title: 'Basic' }, { title: 'Feature' }, { title: 'Configure' }]}
      />

      {currentStep === StepType.Basic && (
        <BasicStep
          mode={mode}
          onCancel={handleClose}
          onNextStep={handleNextStep}
          featureGroupTemplate={currentFGTemplate}
          setFeatureGrp={setCurrentFGTemplate}
        />
      )}
      {currentStep === StepType.Feature && currentFGTemplate && (
        <FeatureStep
          onBack={handleBackStep}
          onCancel={handleClose}
          onNextStep={handleNextStep}
          fgTemplate={currentFGTemplate}
          setSelectedFeatures={setSelectedFeatures}
        />
      )}
    </Modal>
  );
};

export default FeatureGroupModalForm;
