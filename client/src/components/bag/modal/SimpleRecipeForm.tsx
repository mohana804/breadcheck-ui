import React, { useEffect, useState } from 'react';

import { Form as AntdForm } from 'antd';
import { each, filter, isEmpty } from 'lodash';

import { getPriceRecipeMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { ApiPathNames } from '@/constants/entity';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetSelectOptionsQuery, useGetSetupObjectQuery, useUpsertSetupObjectMutation } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IPriceProfile } from '@/types/setup';

type Props = {
  parentDetail: { id: string; name: string; type: string };
  modalState?: { mode: Mode; data?: any } | undefined;
  onClose: () => any;
  onRefetch: () => any;
};

const SimpleRecipeForm: React.FC<Props> = ({ parentDetail, modalState, onClose, onRefetch }) => {
  const [form] = AntdForm.useForm();
  const pricingStrategy = AntdForm.useWatch('pricingStrategy', form);
  const applicationType = AntdForm.useWatch('applicationType', form);

  const [fields, setFields] = useState<IMetadata[]>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const allProfilesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.priceProfile });
  const [upsertRecipe, { isLoading: upsertingRecipe }] = useUpsertSetupObjectMutation();

  useEffect(() => {
    form.setFieldValue('name', `Recipe_${parentDetail.name}_${pricingStrategy}_${applicationType}`);
  }, [parentDetail, form, pricingStrategy, applicationType]);

  useEffect(() => {
    form.setFieldsValue({ pricingStrategy: 'discount', applicationType: 'amount' });
    if (modalState?.mode === Mode.Edit) {
      form.setFieldsValue({
        ...modalState?.data?.recipe
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalState]);

  useEffect(() => {
    if (allProfilesQuery?.isSuccess) {
      const stdProfile: IPriceProfile = filter(
        allProfilesQuery?.data,
        (e) => e?.type === 'price' && e?.isStandard
      )?.[0];
      // console.log({ stdProfile });

      const calculatedOnOptions: any[] = [];
      const pricingM =
        stdProfile?.type === 'cost'
          ? SelectionNames.Setup.PriceRecipe.price_method.cost_recipe
          : SelectionNames.Setup.PriceRecipe.price_method.price_recipe;

      each(stdProfile?.steps, (step) => {
        if (isEmpty(step.priceProfileMethods) && step?.pricingMethod === pricingM) {
          calculatedOnOptions.push({ id: step?.pricePoint, name: step?.pricePoint });
        } else {
          const matchingRecords = filter(step.priceProfileMethods, (method) => {
            return (
              method?.pricingMethod === pricingM ||
              !isEmpty(filter(method.actions, (action) => action?.pricingMethod === pricingM))
            );
          });
          // console.log({matchingRecords});
          if (!isEmpty(matchingRecords)) {
            calculatedOnOptions.push({ id: step?.pricePoint, name: step?.pricePoint });
          }
        }
      });
      const flds = getPriceRecipeMetadata({
        calculatedOnOptions,
        selectionMap: selectOptionsQuery.data
      })
        .filter(
          (f) =>
            f.isEditable &&
            ['name', 'pricingStrategy', 'applicationType', 'applicationValue', 'calculatedOn'].includes(
              f.name as string
            )
        )
        ?.map((f) => ({ ...f, span: 12 }));
      setFields(flds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allProfilesQuery, selectOptionsQuery]);

  const handleCloseModal = () => {
    form.resetFields();
    onClose();
  };

  const handleSubmit = async (values: any) => {
    if (modalState?.data?.currentLineItem) {
      const defaultRecipe = modalState?.data?.recipe
        ? { ...modalState?.data?.recipe, scopeValue: modalState?.data?.quoteId }
        : {
            applicationType: 'percentage',
            pricingStrategy: 'discount',
            isActive: true,
            scope: parentDetail.type,
            scopeValue: parentDetail.id,
            category: 'simple_pricing',
            profileType: 'price',
            priceType: 'one_off',
            lineItemId: modalState?.data?.currentLineItem?.id,
            appliedTo: 'calculatedPrice'
          };

      const payload = {
        ...defaultRecipe,
        ...values,
        isActive: true
      };
      // console.log(payload);
      const response = await upsertRecipe({
        pathName: ApiPathNames.Setup.priceRecipe,
        getAllPathName: ApiPathNames.Setup.priceRecipe,
        payload
      });
      dispatchResponseMessage({ response, entity: 'Price Recipe', name: 'Price Recipe' });
      onRefetch();
      handleCloseModal();
    }
  };

  return (
    <ModalForm
      form={form}
      width={700}
      open={!!modalState}
      title={generateModalTitle([
        'Price Recipe',
        modalState?.mode === Mode.Create ? 'Create' : `Edit ${modalState?.data?.recipe?.name}`
      ])}
      fields={fields}
      formTitle="Information"
      submitting={upsertingRecipe}
      onSubmit={handleSubmit}
      onCancel={handleCloseModal}
    ></ModalForm>
  );
};

export default SimpleRecipeForm;
