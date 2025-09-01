import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import dayjs from 'dayjs';
import { each, filter, has, map } from 'lodash';

import { getCurrencyMetadata } from '@/components/common/metadata/setup/currency';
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

const dateFields: string[] = ['effectivedDate'];

const CurrencyFormModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose } = props;
  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery(
    {
      name: EntityNames.Metabench.currency,
      pathName: ApiPathNames.Metabench.entity_definition
    },
    { skip: !mode }
  );
  const allTagsQuery = useGetAllTagsQuery({});
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: !mode });
  const allCurrenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });

  const [upsertCurrency, { isLoading: upsertingCurrency }] = useUpsertMetabenchObjectMutation();

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      const countryOptions = countriesData;

      let editFields = [];
      const metadata = getCurrencyMetadata({
        countryOptions,
        selectionMap: selectOptionsQuery?.data,
        tagOptions: allTagsQuery?.data,
        allCurrencies: allCurrenciesQuery.data,
        currentCIC: editedData?.currencyIsoCode,
        mode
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
  }, [allTagsQuery, countriesData, editedData, entityDefQuery, selectOptionsQuery, allCurrenciesQuery, mode]);

  const handleSubmit = async (values: any) => {
    let payload = {
      ...(mode === Mode.Edit ? editedData : {}),
      ...editedData,
      ...values,
      currencyIsoCode: values.currencyIsoCode.toUpperCase(),
      tags: mapFormTags(allTagsQuery?.data, values?.tags)
    };
    each(dateFields, (field) => {
      if (payload[field]) {
        payload[field] = Math.floor(new Date(payload[field])?.getTime());
      }
    });

    const response: any = await upsertCurrency({
      getAllPathName: ApiPathNames.Metabench.currency_all,
      pathName: ApiPathNames.Metabench.currency,
      payload
    });
    dispatchResponseMessage({ response, entity: 'Currency', type: 'save', name: payload.countryName });
    handleCancel();
  };

  const handleCancel = () => {
    onClose?.();
    form.resetFields();
  };

  return (
    <ModalForm
      width={900}
      title={generateModalTitle(['Currency', mode === Mode.Create ? 'Create' : `Edit ${editedData?.currencyIsoCode}`])}
      open={open}
      form={form}
      fields={formItems}
      onCancel={handleCancel}
      onSubmit={handleSubmit}
      submitting={upsertingCurrency}
    />
  );
};

export default CurrencyFormModal;
