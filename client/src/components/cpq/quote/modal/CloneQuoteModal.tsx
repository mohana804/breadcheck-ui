import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import Loading from '@/components/common/loading/Loading';
import { getQuoteMetadata } from '@/components/common/metadata/pricing';
import StepButtons from '@/components/common/StepButtons';
import Modal from '@/components/custom/Modal';
import RadioGroup from '@/components/custom/RadioGroup';
import { Title } from '@/components/custom/Typography';
import { LabelNames } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useCloneCpqObjectMutation, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IQuote } from '@/types/cpq/quote';

type Props = { fromDetail?: boolean; open: boolean; quote: IQuote; onCancel: () => any };

const options = [
  { label: `${LabelNames.offer_quote} Header`, value: 'HEADER' },
  { label: '+ Dimensions', value: 'DIMENSION' },
  { label: '+ Price Recipes', value: 'RECIPE' },
  { label: '+ CFEs', value: 'PRODUCT' }
];

const CloneQuoteModal: React.FC<Props> = ({ fromDetail, open, quote, onCancel }) => {
  const router = useRouter();
  const [cloneOptions, setCloneOptions] = useState('HEADER');

  const [form] = AntForm.useForm<any>();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Pricing.quote,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [cloneQuote, { isLoading: cloningQuote }] = useCloneCpqObjectMutation();

  useEffect(() => {
    if (quote) {
      form.setFieldsValue({
        name: 'Clone_' + quote.name,
        quoteSerialNumber: 'Clone_' + quote.quoteSerialNumber
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote]);

  const handleSubmit = async () => {
    // console.log({ quote, cloneOptions });
    await form.validateFields();

    const response: any = await cloneQuote({
      pathName: ApiPathNames.Cpq.clone_quote_with_relations,
      payload: {
        cloneType: cloneOptions,
        name: form.getFieldValue('name'),
        quoteId: quote.id,
        serialNumber: form.getFieldValue('quoteSerialNumber')
      }
    });
    const isSuccess = dispatchResponseMessage({
      entity: 'Clone Quote',
      response,
      successMessage: (
        <>
          Quote <b>{quote.name}</b> has been cloned successfully
        </>
      ),
      errorMessage: (
        <>
          Clone Quote <b>{quote.name}</b> failed
        </>
      )
    });
    if (isSuccess) {
      const path = fromDetail ? `${response?.data?.id}` : `quote/${response?.data?.id}`;
      router.push(path + '?modal=true');
    }
  };

  const filteredOptions = options.filter((opt) => {
    return quote?.isMultiDimension || opt.value !== 'DIMENSION';
  });

  return (
    <Modal width={900} open={open} onCancel={onCancel} title={`Clone ${quote?.name}`} footer={null}>
      {cloningQuote && <Loading />}
      <AntForm form={form}>
        <Title className="mb-3">Details</Title>
        <DetailRenderer
          items={getQuoteMetadata({ entityDef: entityDefQuery?.data, isDetailEditable: true }).filter((f) =>
            ['name', 'isMultiDimension', 'quoteSerialNumber', 'accountName'].includes(f.name as string)
          )}
          numCols={2}
          objectDetail={quote}
          selectionMap={selectOptionsQuery?.data}
        />

        <Title className="mb-3 mt-4">Clone Options</Title>
        <RadioGroup
          className="w-full mb-2"
          options={filteredOptions}
          value={cloneOptions}
          onChange={(e) => setCloneOptions(e.target.value)}
        />
      </AntForm>
      <StepButtons loading={cloningQuote} onNext={handleSubmit} nextText="Clone" onCancel={onCancel} />
    </Modal>
  );
};

export default CloneQuoteModal;
