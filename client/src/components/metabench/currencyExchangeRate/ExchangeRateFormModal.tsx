import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import dayjs from 'dayjs';
import { each, filter, has, isEmpty, map } from 'lodash';

import { getExchangeRateMetadata } from '@/components/common/metadata/setup/currency';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllMetabenchObjectsQuery,
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useUpsertMetabenchObjectMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import countriesData from '@/utils/country_data.json';
import { mapFormTags } from '@/utils/tag';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
};

const dateFields: string[] = ['effectiveDate'];

const ExchangeRateFormModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose } = props;
  const [form] = AntForm.useForm<any>();

  const currentBaseCIC = AntForm.useWatch('baseCurrencyIsoCode', form);
  const currentTargetCIC = AntForm.useWatch('targetCurrencyIsoCode', form);

  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery(
    {
      name: EntityNames.Metabench.currency_exchange_rate,
      pathName: ApiPathNames.Metabench.entity_definition
    },
    { skip: !mode }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: !mode });
  const allTagsQuery = useGetAllTagsQuery({});
  const allCurrenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const allExchangeRatesQuery = useGetAllMetabenchObjectsQuery({
    pathName: ApiPathNames.Metabench.currency_exchange_rate_all
  });

  const [upsertExchangeRate, { isLoading: upsertingExchangeRate }] = useUpsertMetabenchObjectMutation();

  const checkCombination = () => {
    const filterDuplicates = filter(allExchangeRatesQuery.data, (er) => {
      return (
        currentBaseCIC &&
        er.baseCurrencyIsoCode === currentBaseCIC &&
        currentTargetCIC &&
        er?.targetCurrencyIsoCode === currentTargetCIC &&
        editedData?.id !== er?.id
      );
    });

    const hasDuplicate = !isEmpty(filterDuplicates);
    if (hasDuplicate) {
      form.setFields([
        { name: 'baseCurrencyIsoCode', errors: ['This Currency ISO code combination already exists.'] },
        { name: 'targetCurrencyIsoCode', errors: ['This Currency ISO code combination already exists.'] }
      ]);
      return true;
    }

    form.setFields([
      { name: 'baseCurrencyIsoCode', errors: [] },
      { name: 'targetCurrencyIsoCode', errors: [] }
    ]);
    return false;
  };

  useEffect(() => {
    checkCombination();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentBaseCIC, currentTargetCIC]);

  useEffect(() => {
    form.setFieldsValue({ isActive: true });
    if (entityDefQuery?.isSuccess || allCurrenciesQuery?.isSuccess) {
      const countryOptions = countriesData;

      let editFields = [];
      const isoCodeOptions = allCurrenciesQuery?.data;
      const metadata = getExchangeRateMetadata({
        countryOptions,
        isoCodeOptions,
        selectionMap: selectOptionsQuery?.data,
        tagOptions: allTagsQuery?.data
      });
      editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
      form.setFieldsValue({
        ...editedData,
        tags: map(editedData?.tags, (tag) => tag.id)
      });
      each(dateFields, (field: string) => {
        if (has(editedData, field)) {
          form.setFieldValue(field, editedData?.[field] ? dayjs(editedData?.[field]) : dayjs());
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allCurrenciesQuery, allTagsQuery, countriesData, editedData, entityDefQuery, selectOptionsQuery]);

  const handleSubmit = async (values: any) => {
    if (!checkCombination()) {
      let payload = {
        ...(mode === Mode.Edit ? editedData : {}),
        ...editedData,
        ...values,
        tags: mapFormTags(allTagsQuery?.data, values?.tags)
      };
      each(dateFields, (field) => {
        if (payload[field]) {
          payload[field] = Math.floor(new Date(payload[field])?.getTime());
        }
      });

      const response: any = await upsertExchangeRate({
        getAllPathName: ApiPathNames.Metabench.currency_exchange_rate_all,
        pathName: ApiPathNames.Metabench.currency_exchange_rate,
        payload: [payload]
      });
      dispatchResponseMessage({ response, entity: 'Currency Exchange Rate', type: 'save', name: payload.countryName });
      handleCancel();
    }
  };

  const handleCancel = () => {
    onClose?.();
    form.resetFields();
  };

  return (
    <ModalForm
      width={900}
      title={generateModalTitle([
        'Exchange Rate',
        mode === Mode.Create ? 'Create' : `Edit ${editedData?.baseCurrencyIsoCode}-${editedData?.targetCurrencyIsoCode}`
      ])}
      open={open}
      form={form}
      fields={formItems}
      onCancel={handleCancel}
      onSubmit={handleSubmit}
      submitting={upsertingExchangeRate}
    />
  );
};

export default ExchangeRateFormModal;
