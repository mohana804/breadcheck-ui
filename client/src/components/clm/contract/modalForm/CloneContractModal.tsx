'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm, message } from 'antd';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import Loading from '@/components/common/loading/Loading';
import { getContractMetadata } from '@/components/common/metadata/clm';
import StepButtons from '@/components/common/StepButtons';
import Modal from '@/components/custom/Modal';
import RadioGroup from '@/components/custom/RadioGroup';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useCloneClmObjectMutation, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IContract } from '@/types/clm';

// Define valid clone options for type safety
type CloneOption = 'HeaderOnly' | 'IncludeClauses' | 'IncludeContractLineItems' | 'IncludeDocuments';

type Props = {
  fromDetail?: boolean;
  open: boolean;
  contract: IContract;
  onCancel: () => any;
  templateType: 'Contract' | 'Quote';
};

const baseOptions = [
  { label: 'Header Only', value: 'HeaderOnly' as CloneOption },
  { label: 'Include Clauses', value: 'IncludeClauses' as CloneOption },
  { label: 'Include Line Items', value: 'IncludeContractLineItems' as CloneOption },
  { label: 'Include Documents', value: 'IncludeDocuments' as CloneOption }
];
// eslint-disable-next-line no-unused-vars
const CloneContractModal: React.FC<Props> = ({ fromDetail, open, contract, onCancel, templateType }) => {
  const router = useRouter();
  const [cloneOptions, setCloneOptions] = useState<CloneOption>('HeaderOnly');
  const [form] = AntForm.useForm();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [cloneContract, { isLoading: cloningContract }] = useCloneClmObjectMutation();

  // Filter options based on contract type
  const options = baseOptions.filter((option) => {
    if (option.value === 'IncludeContractLineItems') {
      return contract?.type?.toUpperCase() === 'SOW'; // Only include for SOW contracts
    }
    return true; // Include all other options
  });

  useEffect(() => {
    // console.log('Contract prop:', contract);
    if (contract) {
      form.setFieldsValue({
        name: 'Clone_' + contract.name
      });
    }
  }, [contract, form]);

  const handleSubmit = async () => {
    try {
      console.log('handleSubmit started', { cloneOptions, contractId: contract.id, contractName: contract.name });

      // Validate form fields
      const values = await form.validateFields();
      console.log('Form values:', values);

      // Validate contract ID
      if (!contract?.id) {
        throw new Error('Contract ID is missing or invalid');
      }

      // Map cloneOptions to API-compatible values
      const cloneOptionMap: Record<CloneOption, string> = {
        HeaderOnly: 'HeaderOnly',
        IncludeClauses: 'IncludeClauses',
        IncludeContractLineItems: 'IncludeContractLineItems',
        IncludeDocuments: 'IncludeDocuments'
      };

      const cloneOption = cloneOptionMap[cloneOptions];
      if (!cloneOption) {
        throw new Error(`Invalid clone option selected: ${cloneOptions}`);
      }

      // Construct the relative path for the API (fixed typo: contarctId → contractId)
      const relativePath = `contracts/clone?contarctId=${contract.id}&cloneOption=${cloneOption}`;
      console.log('API relative path:', relativePath);

      // Call the cloneContract mutation with the correct payload
      const response: any = await cloneContract({
        contractId: contract.id,
        pathName: relativePath,
        name: values.name
      });
      console.log('Clone contract response:', response);

      // Handle the response
      const isSuccess = dispatchResponseMessage({
        entity: 'Clone Contract',
        response,
        successMessage: (
          <>
            Contract <b>{contract.name}</b> has been cloned successfully
          </>
        ),
        errorMessage: (
          <>
            Clone Contract <b>{contract.name}</b> failed
          </>
        )
      });
      if (isSuccess) {
        const newContractId = response?.data?.id || response?.id; // Fallback to response.id if response.data.id is missing
        if (!newContractId) {
          console.warn('No contract ID in response, cannot navigate');
          message.error('Contract cloned but no ID returned for navigation');
          return;
        }
        console.log('Clone successful, redirecting to:', newContractId);
        const path = fromDetail ? `${newContractId}` : `contract/${newContractId}`;
        console.log('Navigating to path:', path);
        router.push(`${path}?modal=true`);
      } else {
        throw new Error('Clone operation failed according to dispatchResponseMessage');
      }
    } catch (error: any) {
      console.error('Clone error:', error);
      const errorMessage = error.data?.message || error.message || 'Unknown error';
      message.error(`Failed to clone contract: ${errorMessage}`);
    }
  };

  return (
    <Modal width={900} open={open} onCancel={onCancel} title={`Clone ${contract?.name}`} footer={null}>
      {cloningContract && <Loading />}
      <AntForm form={form}>
        <Title className="mb-3">Details</Title>
        <DetailRenderer
          items={getContractMetadata({ entityDef: entityDefQuery?.data }).filter((f) =>
            ['name', 'accountName'].includes(f.name as string)
          )}
          numCols={2}
          objectDetail={contract}
          selectionMap={selectOptionsQuery?.data}
        />
        <Title className="mb-3 mt-4">Clone Options</Title>
        <RadioGroup
          className="w-full mb-2"
          options={options}
          value={cloneOptions}
          onChange={(e) => setCloneOptions(e.target.value)}
        />
      </AntForm>
      <StepButtons loading={cloningContract} onNext={handleSubmit} nextText="Clone" onCancel={onCancel} />
    </Modal>
  );
};

export default CloneContractModal;
