'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm, Steps } from 'antd';
import { camelCase, find } from 'lodash';
import { useRouter } from 'next/navigation';

import Form from '@/components/common/form/Form';
import TitleDivider from '@/components/common/modal/TitleDivider';
import { getContractMetadata } from '@/components/common/workshop/contract';
import Modal from '@/components/custom/Modal';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllCrmObjectsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useUpsertContractMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

import ContractLinesStep from './stepper/ContractLinesStep';
import ReviewAndFinalizeStep from './stepper/ReviewAndFinalizeStep';
import TermsAndConditionsStep from './stepper/TermsAndConditionsStep';

/* eslint-disable */
enum StepType {
  Information = 0,
  ContractLines = 1,
  TermsAndConditions = 2,
  ReviewAndFinalize = 3
}
/* eslint-enable */

type Props = {
  open: boolean;
  mode: Mode;
  editedData?: any;
  onCloseModal: () => any;
  onFinish: () => any;
  onRefetchData?: () => any;
};

const CreateContractModal: React.FC<Props> = ({ ...props }) => {
  const { open, mode, editedData, onCloseModal, onFinish, onRefetchData } = props;

  const [upsertContract, { isLoading: upsertingContract }] = useUpsertContractMutation(); // eslint-disable-line

  const router = useRouter();
  const [form] = AntForm.useForm();

  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  const [currentStep, setCurrentStep] = useState(StepType.Information);
  const [updatedInformation, setUpdatedInformation] = useState<any>(); // eslint-disable-line

  const entityDef = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: !mode });
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 }, { skip: !mode });

  useEffect(() => {
    if (editedData && mode === Mode.Edit) {
      form.setFieldsValue(editedData);
    }
    // eslint-disable-next-line
  }, [editedData]);

  useEffect(() => {
    if (entityDef.isSuccess) {
      const accountOptions = allAccountsQuery?.data?.data;
      const metadata = getContractMetadata({
        entityDef: entityDef.data,
        accountOptions,
        selectionMap: selectOptionsQuery?.data
      });

      setAllFields(metadata.filter((field) => field.isEditable));
    }
  }, [entityDef, allAccountsQuery, selectOptionsQuery]);

  const handleNextStep = () => {
    if (currentStep === StepType.Information) {
      setCurrentStep(StepType.ContractLines);
    } else if (currentStep === StepType.ContractLines) {
      setCurrentStep(StepType.TermsAndConditions);
    } else if (currentStep === StepType.TermsAndConditions) {
      setCurrentStep(StepType.ReviewAndFinalize);
    } else if (currentStep === StepType.ReviewAndFinalize) {
      onCloseModal();
      if (mode === Mode.Create) {
        router.push('/dashboard/import');
      }
      onFinish();
    }
    if (onRefetchData) onRefetchData();
  };

  const handleBackStep = () => {
    if (currentStep === StepType.ContractLines) {
      setCurrentStep(StepType.Information);
    } else if (currentStep === StepType.TermsAndConditions) {
      setCurrentStep(StepType.ContractLines);
    } else if (currentStep === StepType.ReviewAndFinalize) {
      setCurrentStep(StepType.TermsAndConditions);
    }
  };

  const handleChangeStep = (step: StepType) => {
    if (mode === Mode.Edit) {
      setCurrentStep(step);
    }
  };

  const handleFinish = async (values: any) => {
    let payload = {
      ...(mode === Mode.Edit ? editedData : {}),
      ...editedData,
      ...values,
      contractId: editedData?.parentId,
      contractName: editedData?.parentName,
      accountName:
        find(allAccountsQuery?.data?.data, (ea) => ea?.id === '6b8b7cfd-316d-4bc2-b033-206b2fa2d2aa')?.name ?? ''
    };

    const response: any = await upsertContract({ ...payload, status: camelCase(payload.status) });
    const isSuccess = dispatchResponseMessage({ response, entity: 'Contract', type: 'save', name: payload.name });
    if (isSuccess) {
      if (onRefetchData) onRefetchData();
      setUpdatedInformation(response.data?.data?.[0]);
      handleNextStep();
    }
  };
  const onCancel = () => {};
  const handleValuesChange = () => {};

  return (
    <Modal
      open={open}
      width={1050}
      onCancel={onCloseModal}
      footer={null}
      title={
        <>
          Contracts
          <TitleDivider type="vertical" />
          {mode === Mode.Create ? 'Creation' : `Edit ${editedData?.name}`}
        </>
      }
    >
      <Steps
        className="pb-4 px-[20%]"
        size="small"
        current={currentStep}
        onChange={handleChangeStep}
        items={[
          { title: 'General Information' },
          { title: 'Contract Lines' },
          { title: 'Terms and Conditions' },
          { title: 'Review & Finalize' }
        ]}
      />

      {currentStep === StepType.Information && (
        <Form
          form={form}
          fields={allFields}
          onFinish={handleFinish}
          onCancel={onCancel}
          onValuesChange={handleValuesChange}
          submitText="Next"
          submitting={false}
        />
      )}
      {currentStep === StepType.ContractLines && (
        <ContractLinesStep
          mode={mode}
          productOptions={[]}
          onCancel={onCloseModal}
          onNextStep={handleNextStep}
          onBack={handleBackStep}
        />
      )}
      {currentStep === StepType.TermsAndConditions && (
        <TermsAndConditionsStep
          mode={mode}
          onCancel={onCloseModal}
          onNextStep={handleNextStep}
          onBack={handleBackStep}
        />
      )}
      {currentStep === StepType.ReviewAndFinalize && (
        <ReviewAndFinalizeStep
          mode={mode}
          onCancel={onCloseModal}
          onNextStep={handleNextStep}
          onBack={handleBackStep}
        />
      )}
    </Modal>
  );
};

export default CreateContractModal;
