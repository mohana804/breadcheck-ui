'use client';
import React from 'react';

import { Flex } from 'antd';

import CollapseBox from '@/components/common/form/CollapseBox';
import StepButtons from '@/components/common/StepButtons';
import { Mode } from '@/types/modal';

import GeneralInformationCard from '../../card/GeneralInformationCard';
import LineItemsCard from '../../card/LineItemsCard';
import SignatoriesCard from '../../card/SignatoriesCard';
import TermsAndConditionsCard from '../../card/TermsAndConditionsCard';

type Props = {
  mode: Mode;
  onBack: () => any;
  onCancel: () => any;
  onNextStep: () => any;
};

const ReviewAndFinalizeStep: React.FC<Props> = ({ onBack, onCancel, onNextStep }) => {
  return (
    <>
      <Flex gap={16} vertical>
        <CollapseBox title="General Information" titleLevel={4} color="colorPrimary" colorBg="colorPrimaryBg" noBorder>
          <GeneralInformationCard />
        </CollapseBox>
        <CollapseBox
          title="Line Items -  Subscription Details"
          titleLevel={4}
          color="colorPrimary"
          colorBg="colorPrimaryBg"
          noBorder
        >
          <LineItemsCard />
        </CollapseBox>
        <CollapseBox title="Terms and Conditions" titleLevel={4} color="colorPrimary" colorBg="colorPrimaryBg" noBorder>
          <TermsAndConditionsCard />
        </CollapseBox>
        <CollapseBox title="T's & C's" titleLevel={4} color="colorPrimary" colorBg="colorPrimaryBg" noBorder>
          <></>
        </CollapseBox>
        <CollapseBox title="Signatories" titleLevel={4} color="colorPrimary" colorBg="colorPrimaryBg" noBorder>
          <SignatoriesCard />
        </CollapseBox>
        <StepButtons nextText="Active Contract" onNext={() => onNextStep()} onBack={onBack} onCancel={onCancel} />
      </Flex>
    </>
  );
};

export default ReviewAndFinalizeStep;
