import React from 'react';

import { Form, Steps } from 'antd';
import { isEmpty } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import { formatCorrectFormValues } from '@/components/common/form/util';
import { getMatrixMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import StepButtons from '@/components/common/StepButtons';
import Modal from '@/components/custom/Modal';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery, useUpsertSetupObjectMutation } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { IPriceListItem, IPriceMatrix } from '@/types/setup';

import PriceDimensionsTable, { PriceDimensionsTableRef } from './dimension/PriceDimensionsTable';
import MatrixEntryStep from '../../product/stepper/MatrixEntryStep';

export type MatrixModalProps = {
  onClose: () => void;
  initialValues?: IPriceMatrix;
  priceListItem: IPriceListItem;
};
const MatrixModal: React.FC<MatrixModalProps> = ({ onClose, priceListItem, initialValues }) => {
  const [matrixForm] = Form.useForm();
  const dimensionTableRef = React.useRef<PriceDimensionsTableRef | null>(null);

  // STATES
  const [matrix, setMatrix] = React.useState<IPriceMatrix>();
  const [formItems, setFormItems] = React.useState<IMetadata[]>([]);
  const [currentStep, setCurrentStep] = React.useState(0);

  // QUERIES
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.rateMatrix,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [saveMatrix, { isLoading: saving }] = useUpsertSetupObjectMutation();

  // EFFECTS
  React.useEffect(() => {
    if (entityDefQuery.isSuccess && selectOptionsQuery.isSuccess) {
      setFormItems(
        getMatrixMetadata({
          entityDef: entityDefQuery.data,
          selectionMap: selectOptionsQuery.data
        }).filter((item) => item.isEditable)
      );
    }
  }, [matrixForm, priceListItem, entityDefQuery, selectOptionsQuery]);

  React.useEffect(() => {
    if (initialValues) {
      setMatrix(initialValues);
    }
  }, [initialValues]);

  React.useEffect(() => {
    if (!isEmpty(formItems)) {
      const values = formatCorrectFormValues({ ...initialValues, productName: priceListItem.productName });
      matrixForm.setFieldsValue(values);
    }
  }, [matrixForm, initialValues, formItems, priceListItem]);

  // METHODS
  const onSubmit = async () => {
    await matrixForm.validateFields();
    const formValues = matrixForm.getFieldsValue();

    let payload = {
      ...formValues,
      isActive: true,
      productId: priceListItem.productId,
      priceListItemId: priceListItem.id,
      priceListItemName: priceListItem.name
    };
    const response: any = await saveMatrix({ pathName: ApiPathNames.Setup.rateMatrix, payload: [payload] });
    const isSuccess = dispatchResponseMessage({ response, entity: 'Rate Matrix', name: formValues.name });
    if (isSuccess) {
      setMatrix(response.data.data[0]);
    }
  };

  const onClickNext = async () => {
    if (currentStep === 0) {
      onSubmit();
      setCurrentStep(1);
    }
    if (currentStep === 1 && dimensionTableRef.current) {
      dimensionTableRef.current.submit(() => setCurrentStep(2));
    }
  };

  const buttonText: Record<number, string> = { 0: 'Next', 1: 'Next', 2: 'Save' };
  return (
    <Modal open title={generateModalTitle(['Matrix', 'Creation'])} onCancel={onClose} footer={null}>
      <Steps
        style={{ padding: '10px 0 16px', paddingInline: '20%' }}
        size="small"
        current={currentStep}
        items={[{ title: 'Matrix' }, { title: 'Dimension' }, { title: 'Matrix Entry' }]}
      />

      {currentStep === 0 && (
        <Form form={matrixForm} layout="vertical">
          <FormItemsRenderer fields={formItems} />
        </Form>
      )}

      {currentStep === 1 && matrix && (
        <PriceDimensionsTable ref={dimensionTableRef} {...{ matrix, priceListItem, onMatrixSaved: setMatrix }} />
      )}

      {currentStep === 2 && matrix && (
        <MatrixEntryStep currentMatrix={matrix} pli={priceListItem} setStep={setCurrentStep} onCancel={onClose} />
      )}

      {currentStep !== 2 && (
        <StepButtons
          onNext={onClickNext}
          onBack={() => setCurrentStep((prev) => prev - 1)}
          loading={saving}
          onCancel={onClose}
          nextText={buttonText[currentStep]}
        />
      )}
    </Modal>
  );
};

export default MatrixModal;
