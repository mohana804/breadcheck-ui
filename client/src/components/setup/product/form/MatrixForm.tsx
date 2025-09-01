'use client';
import React, { useEffect, useState } from 'react';

import { Steps, Form as AntForm } from 'antd';
import dayjs from 'dayjs';
import { each, filter, has, isEmpty, map } from 'lodash';

import Form from '@/components/common/form/Form';
import { getMatrixMetadata } from '@/components/common/metadata/setup';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import setupAPI from '@/redux/actions/setupAPI';
import { IMetadata } from '@/types/common';
import { IPriceListItem } from '@/types/setup/priceListItem';
import { mapFormTags } from '@/utils/tag';

import MatrixDimensionStep from '../stepper/MatrixDimensionStep';
import MatrixEntryStep from '../stepper/MatrixEntryStep';

type Props = {
  pli?: IPriceListItem;
  matrix?: any;
  product: any;
  hideSteps?: boolean;
  onCancel: () => any;
  setTitle?: React.Dispatch<React.SetStateAction<string[]>>;
};

const dateFields: string[] = ['startDate', 'endDate'];

const MatrixForm: React.FC<Props> = ({ onCancel, hideSteps, matrix, pli, product }) => {
  const dispatch = useAppDispatch();

  const [matrixStep, setMatrixStep] = useState(0);
  const [matrixForm] = AntForm.useForm();
  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [currentMatrix, setCurrentMatrix] = useState<any>(matrix);
  const [triggerSubmitDimension, setTriggerSubmitDimension] = useState(0);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allTagsQuery = useGetAllTagsQuery({});
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.rateMatrix,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const [upsertRateMatrix, { isLoading: upsertingRateMatrix }] = useUpsertSetupObjectMutation();

  useEffect(() => {
    const metadata = getMatrixMetadata({
      entityDef: entityDefQuery?.data,
      selectionMap: selectOptionsQuery?.data
    });
    const editFields = filter(metadata, (e: IMetadata) => e?.isEditable).map((f) => ({ ...f, span: 24 }));
    setFormItems(editFields);
  }, [entityDefQuery, selectOptionsQuery]);

  useEffect(() => {
    if (!matrix) matrixForm.resetFields();
    setCurrentMatrix(matrix);
  }, [matrix, matrixForm]);

  useEffect(() => {
    if (matrixStep === 0) {
      matrixForm.setFieldsValue({
        isActive: true,
        productId: product.id,
        productName: product.name,
        ruleType: 'dimension'
      });
      if (currentMatrix) {
        // console.log('currentMatrix:: ', currentMatrix);
        const tags = map(currentMatrix?.tags, (e) => e?.name);
        matrixForm.setFieldsValue({ ...currentMatrix, tags });
        each(dateFields, (field: string) => {
          if (has(currentMatrix, field)) {
            matrixForm.setFieldsValue({
              [field]: currentMatrix?.[field] ? dayjs(currentMatrix?.[field]) : dayjs()
            });
          }
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matrixStep, currentMatrix]);

  const handleSubmit = async ({ skipSetStep }: { skipSetStep?: boolean }) => {
    await matrixForm.validateFields();

    if (!pli) {
      dispatchResponseMessage({
        response: '',
        entity: EntityNames.Setup.rateMatrix,
        messageType: 'error',
        name: '',
        errorMessage: <>PLI data is not available</>
      });
      return;
    }

    const formValues = matrixForm.getFieldsValue();
    // console.log('formValues:: ', formValues);
    let payload: any = {
      ...currentMatrix,
      ...formValues,
      isActive: true,
      priceListItemId: pli?.id,
      priceListItemName: pli?.name,
      tags: mapFormTags(allTagsQuery?.data, formValues?.tags)
    };

    each(dateFields, (field) => {
      if (payload[field]) {
        payload[field] = Math.floor(new Date(payload[field])?.getTime());
      }
    });
    // console.log('payload:: ', payload);

    const response: any = await upsertRateMatrix({
      model: pli?.model,
      // getByIdPathName: ApiPathNames.Setup.rateMatrix,
      // getAllPathName: ApiPathNames.Setup.rateMatrix,
      pathName: ApiPathNames.Setup.rateMatrix,
      payload: [payload]
    });
    const matrix = !isEmpty(response?.data?.data) && response?.data?.data[0];
    if (matrix) {
      await dispatch(
        setupAPI.endpoints.getSetupObject.initiate(
          { pathName: `${ApiPathNames.Setup.rateMatrix_by_PLI}/${pli.id}` },
          { forceRefetch: true }
        )
      );
      setCurrentMatrix(matrix);
      if (skipSetStep) {
        setMatrixStep(1);
      }
    }
    dispatchResponseMessage({ response, entity: 'Rate Matrix', name: formValues?.name });
    setMatrixStep(1);
  };

  const handleClickStep = async (value: number) => {
    if (matrixStep === 0) {
      await handleSubmit({ skipSetStep: false });
      setMatrixStep(value);
    } else if (matrixStep === 1) {
      setTriggerSubmitDimension(value);
    } else {
      setTriggerSubmitDimension(0);
      setMatrixStep(value);
    }
  };

  const handleCancel = () => {
    onCancel();
    matrixForm.resetFields();
    setMatrixStep(0);
    setCurrentMatrix(undefined);
  };

  return (
    <>
      {!hideSteps && (
        <Steps
          style={{ padding: '10px 0 16px', paddingInline: '20%' }}
          size="small"
          current={matrixStep}
          items={[{ title: 'Matrix' }, { title: 'Dimension' }, { title: 'Matrix Entry' }]}
          onChange={handleClickStep}
        />
      )}
      <div style={{ height: 'calc(100% - 46px)' }}>
        {matrixStep === 0 && (
          <Form
            form={matrixForm}
            fields={formItems}
            onCancel={handleCancel}
            onFinish={handleSubmit}
            submitText="Next"
            submitting={upsertingRateMatrix}
          />
        )}
        {matrixStep === 1 && (
          <MatrixDimensionStep
            currentMatrix={currentMatrix}
            setCurrentMatrix={setCurrentMatrix}
            pli={pli}
            triggerSubmit={triggerSubmitDimension}
            setStep={setMatrixStep}
            onCancel={handleCancel}
          />
        )}
        {matrixStep === 2 && (
          <MatrixEntryStep currentMatrix={currentMatrix} pli={pli} setStep={setMatrixStep} onCancel={handleCancel} />
        )}
      </div>
    </>
  );
};

export default MatrixForm;
