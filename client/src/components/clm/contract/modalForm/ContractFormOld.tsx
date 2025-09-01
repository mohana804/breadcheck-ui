import React, { useEffect, useRef, useState } from 'react';

import { Form as AntForm, Flex, Steps } from 'antd';
import axios from 'axios';
import dayjs from 'dayjs';
import { renderAsync } from 'docx-preview';
import { camelCase, each, filter, includes, keys, map, startCase } from 'lodash';
import Image from 'next/image';

import Bag from '@/components/bag/Bag';
import QuoteContractCatalogTable from '@/components/catalog/view/QuoteContractCatalogTable';
import ErrorResult from '@/components/common/ErrorResult';
import Form from '@/components/common/form/Form';
import { getCommonContractFields, getContractMetadata } from '@/components/common/metadata/clm';
import { getDocumentsMetadata } from '@/components/common/metadata/pricing';
// import { generateModalTitle } from '@/components/common/modal/helper';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import { useGetContractAndQuoteActions } from '@/hooks/useContractAndQuoteActions';
import useFilterClm from '@/hooks/useFilterClm';
import useFilterCrm from '@/hooks/useFilterCrm';
import {
  useFilterQuoteMutation,
  useGetAllCrmObjectsQuery,
  useGetAllRbacObjectsQuery,
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { useGetAllContractsQuery, useGetDocGenObjectQuery, useUpsertContractMutation } from '@/redux/actions/clmAPI';
import { useGetAllSetupObjectsQuery } from '@/redux/actions/setupAPI';
import { clm_types, crm_types } from '@/types/api';
import { ContractStep, ContractInformationStep } from '@/types/clm';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { getDatePlusYears, getUtcTimestampInMS } from '@/utils/dateUtils';
import { getLocalStorage } from '@/utils/localStorage';
import { mapFormTags } from '@/utils/tag';
import eSignIcon from '@public/icons/e-sign.svg';
import inlineEditIcon from '@public/icons/inline-edit.svg';

import GenerateDocumentModal from '../GenerateDocumentModal';
import {
  getContractLabelFieldsByType,
  getContractOptionalFieldsByType,
  getContractRequiredFieldsByType
} from '../helper';
import InlineEditModal from '../InlineEditModal';
import PreviewFileModal from '../PreviewFileModal';
import SendToReviewModal from '../SendToReviewModal';
import UploadDocumentModal from '../UploadDocumentModal';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onRefetchData?: () => any;
};

const dateFields: string[] = [
  'amendmentEffectiveDate',
  'activatedDate',
  'createdDate',
  'companySignedDate',
  'contractStartDate',
  'contractEndDate',
  'customerSignedDate',
  'effectiveDate'
];

export const docGen_uri = process.env.NEXT_PUBLIC_DOCGEN_URI;

const ContractFormModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onRefetchData } = props;
  const { setContractId, bagData } = useCatalog();
  const { goListPage: goContractList } = useGetContractAndQuoteActions('contract');
  const [form] = AntForm.useForm<any>();

  const bodyRef = useRef(null);
  const styleRef = useRef(null);

  const contractType = AntForm.useWatch('type', form);
  const startDate = AntForm.useWatch('contractStartDate', form);
  const accountId = AntForm.useWatch('accountId', form);

  const [updatedInformation, setUpdatedInformation] = useState<any>();
  const [formItems, setFormItems] = useState<{ general: IMetadata[]; additional?: IMetadata[] }>({
    general: [],
    additional: []
  });
  // const [allSteps] = useState<ContractStep[]>([ContractStep.INFORMATION]);
  const [stepType, setStepType] = useState<ContractStep>(ContractStep.INFORMATION);
  const [currentStep, setCurrentStep] = useState<ContractInformationStep>(ContractInformationStep.GENERAL);
  const [openedModal, setOpenedModal] = useState<string | undefined>(undefined);
  const [docRows, setDocRows] = useState<any[]>([]);
  const [fileData, setFileData] = useState<any>(undefined);

  const contractDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Clm.contract, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: !mode }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: !mode });
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 }, { skip: !mode });
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });
  // const allOppsQuery = useGetAllCrmObjectsQuery({ type: crm_types.opportunities, page: 0, size: 999 }, { skip: !mode });
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const allTagsQuery = useGetAllTagsQuery({});
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const agreementsByContractIdQuery = useGetDocGenObjectQuery(
    { pathName: `${ApiPathNames.DocGen.agreement_by_contract}/${editedData?.id || updatedInformation?.id}` },
    { skip: !editedData?.id && !updatedInformation?.id, refetchOnMountOrArgChange: true }
  );

  const { filter: filterOpps, data: filteredOppsData } = useFilterCrm({ type: crm_types.opportunities });
  const [filterQuotes, { data: filteredQuotesData }] = useFilterQuoteMutation();
  const { filter: filterContracts, data: filteredContractsData } = useFilterClm({ type: clm_types.contracts });
  const [upsertContract, { isLoading: upsertingContract }] = useUpsertContractMutation();

  // Initialize default dates for Mode.Create when modal opens
  useEffect(() => {
    if (mode === Mode.Create && open && currentStep === ContractInformationStep.GENERAL) {
      form.setFieldsValue({
        contractStartDate: dayjs(),
        contractEndDate: dayjs().add(1, 'year'),
        status: 'draft' // Ensure status is set to draft for new contracts
      });
      // Clear any residual state
      setUpdatedInformation(undefined);
      setFormItems({ general: [], additional: [] });
      setStepType(ContractStep.INFORMATION);
      setCurrentStep(ContractInformationStep.GENERAL);
      setDocRows([]);
      setFileData(undefined);
    }
  }, [mode, open, form, currentStep]);

  useEffect(() => {
    if (accountId) {
      filterOpps({ options: { accountId }, page: 0, size: 999 });
      filterQuotes({ filter: { accountId }, page: 0, size: 999 });
      filterContracts({ options: { account: accountId }, page: 0, size: 999 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountId]);

  useEffect(() => {
    if (currentStep === ContractInformationStep.GENERAL) {
      const startDateValue = form.getFieldValue('contractStartDate') || dayjs(getUtcTimestampInMS(0));
      const endDateValue = startDateValue.add(364, 'day'); // Add 365 days to start date
      form.setFieldsValue({
        contractStartDate: startDateValue,
        contractEndDate: endDateValue
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  // Update the useEffect for contractStartDate changes
  useEffect(() => {
    if (startDate && currentStep === ContractInformationStep.GENERAL) {
      const endDateValue = startDate.add(364, 'day'); // Always set end date to 365 days after start date
      form.setFieldValue('contractEndDate', endDateValue);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, currentStep]);

  const handleSetFieldsValue = (data: any) => {
    const fieldValues = {
      ...data,
      status: startCase(data?.status || 'draft'),
      tags: map(data?.tags, (tag) => tag.id)
    };
    each(keys(fieldValues), (key) => {
      if (key.toLowerCase().includes('date')) {
        fieldValues[key] = data?.[key] ? dayjs(data?.[key]) : dayjs();
      }
    });
    const startDate = data?.startDate ? data?.startDate : getUtcTimestampInMS(0);
    const endDate = data?.endDate ? data?.endDate : getUtcTimestampInMS(1, startDate);
    fieldValues.contractStartDate = dayjs(startDate);
    fieldValues.contractEndDate = dayjs(endDate);

    form.setFieldsValue(fieldValues);
  };

  useEffect(() => {
    if (editedData && mode === Mode.Edit) setContractId(editedData.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, editedData, setContractId]);

  useEffect(() => {
    if (currentStep == ContractInformationStep.GENERAL) {
      form.setFieldValue('contractEndDate', getDatePlusYears(startDate));
    }
    if (stepType == ContractStep.INFORMATION) {
      handleSetFieldsValue(updatedInformation || editedData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepType, form, editedData, updatedInformation, startDate]);

  useEffect(() => {
    if (contractDefQuery?.isSuccess) {
      const accountOptions = allAccountsQuery.data?.data;
      const contractOptions = filteredContractsData?.data;
      // console.log('contractOptions', contractOptions);

      const oppOptions = filteredOppsData?.data;
      const quoteOptions = filteredQuotesData;
      const userOptions = allUsersQuery.data;
      const productOptions = allProductsQuery.data;
      const paymentTermsOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.payment_terms];
      const terminationTermsOptions = selectOptionsQuery.data?.[SelectionNames.Clm.Contract.termination_terms];

      let editFields = [];
      const metadata = getContractMetadata({
        accountOptions,
        contractOptions,
        entityDef: contractDefQuery?.data,
        oppOptions,
        quoteOptions,
        selectionMap: selectOptionsQuery.data,
        tagOptions: allTagsQuery.data,
        userOptions,
        mode,
        currentStep,
        contractType
      });
      editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      if (stepType === ContractStep.INFORMATION) {
        if (currentStep === ContractInformationStep.GENERAL) {
          setFormItems({
            general: editFields
          });
        } else if (currentStep === ContractInformationStep.CONTRACT_DETAILS) {
          if (contractType) {
            const requiredFieldsByType = getContractRequiredFieldsByType({
              type: contractType,
              contractOptions,
              accountOptions,
              paymentTermsOptions,
              terminationTermsOptions,
              productOptions,
              currentStep
            });
            const optionalFieldsByType = getContractOptionalFieldsByType({
              type: contractType,
              contractOptions,
              accountOptions,
              paymentTermsOptions,
              terminationTermsOptions,
              productOptions,
              currentStep
            });
            const common = getCommonContractFields({ entityDef: contractDefQuery?.data });
            // console.log(contractType, requiredFieldsByType);

            if (!contractType) handleSetFieldsValue(editedData);
            setFormItems({
              general: getContractLabelFieldsByType(contractType, [...editFields, ...requiredFieldsByType]),
              // required: requiredFieldsByType,
              additional: [...common, ...optionalFieldsByType]
            });
          }
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    contractType,
    allAccountsQuery,
    filteredContractsData,
    filteredOppsData,
    filteredQuotesData,
    allUsersQuery,
    editedData,
    contractDefQuery,
    selectOptionsQuery,
    currentStep
  ]);

  // Add productConfigurationId in Contract when first create (dont have productConfigurationId)
  useEffect(() => {
    (async () => {
      if (
        bagData &&
        updatedInformation &&
        !updatedInformation.productConfigurationId &&
        updatedInformation.id === bagData.configuration.contractId
      ) {
        // console.log({ bagData, updatedInformation });
        const response: any = await upsertContract({
          ...updatedInformation,
          productConfigurationId: bagData.configuration.id
        });
        setUpdatedInformation(response.data?.data?.[0]);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bagData, updatedInformation, upsertContract]);

  const handleRefetch = () => {
    allProductsQuery.refetch();
    agreementsByContractIdQuery.refetch();
  };

  const handleRefetchAgreements = () => {
    agreementsByContractIdQuery.refetch();
  };

  const addNameById = (
    payload: Record<string, any>,
    idKey: string,
    nameKey: string,
    source: Array<{ id?: string; name?: string }> = []
  ) => {
    if (payload?.[idKey]) {
      const match = source.find((item) => item?.id === payload[idKey]);
      payload[nameKey] = match?.name ?? '';
    }
  };

  const handleSubmit = async () => {
    const values = form.getFieldsValue();
    let payload = {
      ...(mode === Mode.Edit ? editedData : {}),
      ...updatedInformation,
      ...values,
      contractId: editedData?.parentId,
      contractName: editedData?.parentName,
      tags: mapFormTags(allTagsQuery?.data, values?.tags)
    };

    each(dateFields, (field) => {
      if (payload[field]) {
        payload[field] = Math.floor(new Date(payload[field]).getTime());
      }
    });

    addNameById(payload, 'accountId', 'accountName', allAccountsQuery?.data?.data);
    addNameById(payload, 'companySignedById', 'companySignedByName', allAccountsQuery?.data);
    addNameById(payload, 'opportunityId', 'opportunityName', filteredOppsData?.data);
    addNameById(payload, 'quoteId', 'quoteName', filteredQuotesData);
    addNameById(payload, 'parentContractId', 'parentContractName', allContractsQuery?.data?.data);
    addNameById(payload, 'primaryContractId', 'primaryContractName', allContractsQuery?.data?.data);

    const response: any = await upsertContract({
      ...payload,
      status: mode === Mode.Create ? 'draft' : camelCase(payload.status)
    });

    const isSuccess = dispatchResponseMessage({ response, entity: 'Contract', type: 'save', name: payload.name });
    if (isSuccess) {
      handleRefetch();
      setUpdatedInformation(response.data?.data?.[0]);
      if (mode === Mode.Create) setContractId(response.data?.data?.[0].id);
      // handleNextStep();
    }
  };

  // Define TypeScript interfaces for type safety
  interface ContractPayload {
    accountId?: string;
    accountName?: string;
    companySignedById?: string;
    companySignedByName?: string;
    opportunityId?: string;
    opportunityName?: string;
    quoteId?: string;
    quoteName?: string;
    parentContractId?: string;
    parentContractName?: string;
    primaryContractId?: string;
    primaryContractName?: string;
    [key: string]: any; // Allow additional dynamic fields
  }

  interface Entity {
    id?: string;
    name?: string;
  }

  // Configuration for mapping ID fields to name fields and their data sources
  const fieldMappings: Array<{
    idKey: keyof ContractPayload;
    nameKey: keyof ContractPayload;
    source: Array<Entity> | undefined;
  }> = [
    { idKey: 'accountId', nameKey: 'accountName', source: allAccountsQuery?.data?.data },
    { idKey: 'companySignedById', nameKey: 'companySignedByName', source: allAccountsQuery?.data?.data },
    { idKey: 'opportunityId', nameKey: 'opportunityName', source: filteredOppsData?.data },
    { idKey: 'quoteId', nameKey: 'quoteName', source: filteredQuotesData },
    { idKey: 'parentContractId', nameKey: 'parentContractName', source: allContractsQuery?.data?.data },
    { idKey: 'primaryContractId', nameKey: 'primaryContractName', source: allContractsQuery?.data?.data }
  ];

  // Helper function to populate related entity names
  const populateRelatedFields = (payload: ContractPayload): void => {
    fieldMappings.forEach(({ idKey, nameKey, source }) => {
      if (payload[idKey] && Array.isArray(source)) {
        const entity = source.find((item) => item?.id === payload[idKey]);
        payload[nameKey] = entity?.name ?? '';
      }
    });
  };

  const handleSaveContract = async () => {
    try {
      // Validate form fields before saving
      await form.validateFields();
      // Get form values and prepare payload
      const values = form.getFieldsValue();
      let payload: ContractPayload = {
        ...(mode === Mode.Edit ? editedData : {}),
        ...updatedInformation,
        ...values,
        contractId: editedData?.parentId,
        contractName: editedData?.parentName,
        tags: mapFormTags(allTagsQuery?.data, values?.tags),
        status: 'draft',
        // Explicitly include both field names to handle backend case sensitivity
        counterpartyPaper:
          values.counterpartyPaper ?? updatedInformation?.counterpartyPaper ?? editedData?.counterpartyPaper ?? false
        // counterpartyPaper: values.counterpartyPaper ?? updatedInformation?.counterpartyPaper ?? editedData?.counterpartyPaper ?? false
      };

      // Handle date fields
      each(dateFields, (field) => {
        if (payload[field]) {
          payload[field] = Math.floor(new Date(payload[field]).getTime());
        }
      });

      // Populate related fields
      populateRelatedFields(payload);

      // Call upsertContract mutation
      const response: any = await upsertContract(payload);

      // Check if the save was successful
      const isSuccess = dispatchResponseMessage({
        response,
        entity: 'Contract',
        type: 'save',
        name: payload.name
      });

      if (isSuccess) {
        setUpdatedInformation(response.data?.data?.[0]);
        if (mode === Mode.Create) {
          setContractId(response.data?.data?.[0].id);
        }
        handleRefetch();
        onRefetchData?.();
        handleCancel();
      }
    } catch (error: any) {
      // Handle form validation or API errors
      dispatchResponseMessage({
        response: { error: { message: error.message || 'Failed to save contract' } },
        entity: 'Contract'
      });
    }
  };

  const handleCancel = async () => {
    // Skip validation when going back
    if (stepType !== ContractStep.INFORMATION) {
      onRefetchData?.();
      setStepType(ContractStep.INFORMATION);
    } else {
      setCurrentStep(ContractInformationStep.GENERAL);
      form.resetFields();
      onClose();
    }
  };
  const handleBackStep = async () => {
    try {
      // Skip validation when going back
      if (stepType === ContractStep.INFORMATION) {
        // Save changes if on GENERAL or CONTRACT_DETAILS steps, without validation
        if (
          currentStep === ContractInformationStep.GENERAL ||
          currentStep === ContractInformationStep.CONTRACT_DETAILS
        ) {
          await handleSubmit();
        }
        switch (currentStep) {
          case ContractInformationStep.CONTRACT_DETAILS:
            setCurrentStep(ContractInformationStep.GENERAL);
            break;
          case ContractInformationStep.GENERATE_DOC:
            setCurrentStep(ContractInformationStep.CONTRACT_DETAILS);
            break;
          case ContractInformationStep.SEND_FOR_REVIEW:
            setCurrentStep(ContractInformationStep.GENERATE_DOC);
            break;
          case ContractInformationStep.DOCUSIGN:
            setCurrentStep(ContractInformationStep.SEND_FOR_REVIEW);
            break;
        }
      } else if (stepType === ContractStep.CATALOG) {
        handleSetFieldsValue(updatedInformation);
        setStepType(ContractStep.INFORMATION);
        setCurrentStep(ContractInformationStep.CONTRACT_DETAILS); // Return to the last INFORMATION step
      } else if (stepType === ContractStep.BAG) {
        setStepType(ContractStep.CATALOG);
      }
    } catch (error) {
      dispatchResponseMessage({
        response: { error: { message: 'Failed to navigate back' } },
        entity: 'Contract'
      });
    }
  };

  const handleNextStep = async () => {
    await form.validateFields();
    if (stepType === ContractStep.INFORMATION) {
      switch (currentStep) {
        case ContractInformationStep.GENERAL:
          setCurrentStep(ContractInformationStep.CONTRACT_DETAILS);
          await handleSubmit();
          onRefetchData?.();
          break;
        case ContractInformationStep.CONTRACT_DETAILS:
          setCurrentStep(ContractInformationStep.GENERATE_DOC);
          await handleSubmit();
          onRefetchData?.();
          break;
        case ContractInformationStep.GENERATE_DOC:
          setCurrentStep(ContractInformationStep.SEND_FOR_REVIEW);
          break;
        case ContractInformationStep.SEND_FOR_REVIEW:
          setCurrentStep(ContractInformationStep.DOCUSIGN);
          break;
        case ContractInformationStep.DOCUSIGN:
          agreementsByContractIdQuery.refetch();
          handleCancel();
          break;
      }
    } else if (stepType === ContractStep.CATALOG) {
      setStepType(ContractStep.BAG);
    } else if (stepType === ContractStep.BAG) {
      await handleSaveContract();
    }
  };

  // eslint-disable-next-line no-unused-vars
  // Updated onChange handler to restrict navigation
  // eslint-disable-next-line no-unused-vars
  const onChange = async (current: number) => {
    const targetStep = Object.values(ContractInformationStep)[current];

    // If already on the target step, do nothing
    if (targetStep === currentStep) return;
    // Check if there Dolores Umbridge
    // Check if there are unsaved changes (basic check by comparing form values)
    try {
      await form.validateFields({ validateOnly: true });
      // Save data before navigating if in GENERAL or CONTRACT_DETAILS
      if (
        stepType === ContractStep.INFORMATION &&
        (currentStep === ContractInformationStep.GENERAL || currentStep === ContractInformationStep.CONTRACT_DETAILS)
      ) {
        await handleSubmit();
      }
      // Update the step
      setCurrentStep(targetStep);
    } catch (error) {
      return;
    }
  };

  // DOCUSIGN
  useEffect(() => {
    if (fileData !== undefined)
      setModalState({ entity: fileData.tab || ClmRenderType.Preview, data: fileData, mode: Mode.Edit });
  }, [fileData]);

  useEffect(() => {
    if (agreementsByContractIdQuery?.isSuccess) {
      // setDocRows(agreementsByContractIdQuery?.data.filter((item: any) => item.status === 'Pending Review'));
      setDocRows(agreementsByContractIdQuery?.data);
    }
  }, [agreementsByContractIdQuery, currentStep]);

  const handlePreviewFile = async (id: string, tab: ClmRenderType) => {
    const foundFile = docRows.find((item) => item.id === id);
    console.log({ foundFile });

    if (foundFile) {
      getHTMLFile(id, tab, foundFile);
    }
    return;
  };

  const handleDownload = async (rowData: any) => {
    const token = getLocalStorage('accessToken');
    axios({
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'GET',
      responseType: 'blob',
      url: `${docGen_uri}/download-agreement/${rowData?.id}`
    }).then((response: any) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${rowData?.name}`);
      document.body.appendChild(link);
      link.click();
      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
    });
  };

  const getHTMLFile = async (id: string, tab: ClmRenderType, file: any) => {
    if (tab === ClmRenderType.Preview) {
      try {
        const token = getLocalStorage('accessToken');
        axios({
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          method: 'GET',
          responseType: 'blob',
          url: `${docGen_uri}/download-agreement/${id}`
        }).then(async (response: any) => {
          if (file.fileType === 'docx')
            await Promise.all([renderDocx(response.data, bodyRef, styleRef, file?.name, id, tab, file)]);
          else {
            const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
            const fileUrl = URL.createObjectURL(pdfBlob);
            setModalState({
              entity: ClmRenderType.Preview,
              data: { documentId: id, contractId: editedData?.id, fileName: file?.name, url: fileUrl },
              mode: Mode.Edit
            });
          }
        });
      } catch (error: any) {
        console.log('error', error.message);
      }
    } else if (tab === ClmRenderType.InlineEdit) {
      try {
        const token = getLocalStorage('accessToken');
        axios({
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          method: 'GET',
          responseType: 'blob',
          url: `${docGen_uri}/download-agreement/${id}`
        }).then(async (response: any) => {
          if (file.fileType === 'docx')
            await Promise.all([renderDocx(response.data, bodyRef, styleRef, file?.name, id, tab, file)]);
          else {
            const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
            const fileUrl = URL.createObjectURL(pdfBlob);
            setModalState({
              entity: ClmRenderType.InlineEdit,
              data: { documentId: id, contractId: editedData?.id, fileName: file?.name, url: fileUrl, fileInfo: file },
              mode: Mode.Edit
            });
          }
        });
      } catch (error: any) {
        console.log('error', error.message);
      }
    }
  };

  const renderDocx = async (
    arrayBuffer: any,
    bodyRef: any,
    styleRef: any,
    fileName: string,
    documentId: string,
    tab: ClmRenderType,
    file: any
  ) => {
    try {
      if (!bodyRef.current) {
        bodyRef.current = document.createElement('div');
      }
      if (!styleRef.current) {
        styleRef.current = document.createElement('div');
      }

      await renderAsync(arrayBuffer, bodyRef.current, styleRef.current, {
        className: 'docx',
        inWrapper: false,
        renderChanges: true
      });

      const content = bodyRef.current.innerHTML;

      const fullHtml = `${content}`;

      setFileData({ documentId, contractId: editedData?.id, fileName, html: fullHtml, tab, fileInfo: file });
    } catch (error) {
      console.error(error);
    }
  };

  const [modalState, setModalState] = useState<{ entity: ClmRenderType; mode: Mode; data?: any }>();

  const handleCloseModal = () => {
    setOpenedModal(undefined);
    setModalState(undefined);
    setFileData(undefined);
  };

  const commonProps = {
    mode: modalState?.mode,
    editedData: modalState?.data,
    onClose: handleCloseModal
  };

  const maxHeight = `calc(100vh - 190px - 38px - ${includes([ContractInformationStep.GENERATE_DOC, ContractInformationStep.SEND_FOR_REVIEW], currentStep) ? 0 : 46}px)`;

  return (
    <Modal
      width={mode === Mode.Edit ? 1250 : 980}
      open={open}
      title={[
        'Contract',
        mode === Mode.Create ? 'Create' : 'Edit',
        currentStep !== ContractInformationStep.GENERAL
          ? form.getFieldValue('name') || updatedInformation?.name || editedData?.name || 'Untitled Contract'
          : undefined,
        contractType
      ]
        .filter(Boolean)
        .join(' | ')}
      onCancel={handleCancel}
      footer={null}
    >
      <Steps
        size="small"
        current={Object.values(ContractInformationStep).indexOf(currentStep)}
        items={Object.values(ContractInformationStep).map((step) => ({ title: step }))}
        className="px-[10%] mb-4"
        onChange={(current) => {
          const step = Object.values(ContractInformationStep)[current];
          setCurrentStep(step);
        }}
      />
      {stepType == ContractStep.INFORMATION && (
        <Flex vertical gap={24} className="h-full">
          {[ContractInformationStep.GENERAL, ContractInformationStep.CONTRACT_DETAILS].includes(currentStep) && (
            <div style={{ maxHeight, overflowY: 'auto' }}>
              <Form form={form} fields={formItems.general} hideBtns onFinish={handleSubmit} />
            </div>
          )}
          {currentStep === ContractInformationStep.GENERATE_DOC && (
            <GenerateDocumentModal
              contract={updatedInformation || editedData}
              templateType="Contract"
              entityId={updatedInformation?.id}
              open={openedModal === 'generateDocument'}
              onCancel={() => setOpenedModal(undefined)}
              isModal={false}
              handleNextStep={handleNextStep}
              handleBackStep={handleBackStep}
              handleCancel={handleCancel}
            />
          )}
          {currentStep === ContractInformationStep.SEND_FOR_REVIEW && (
            <div style={{ height: maxHeight, overflowY: 'auto' }}>
              <SendToReviewModal
                contract={updatedInformation || editedData}
                open={openedModal === 'sendToReview'}
                onCancel={() => setOpenedModal(undefined)}
                isModal={false}
                handleNextStep={() => setCurrentStep(ContractInformationStep.DOCUSIGN)}
                handleBackStep={handleBackStep}
                handleCancel={handleCancel}
              />
            </div>
          )}
          {currentStep === ContractInformationStep.DOCUSIGN && (
            <>
              <div key="Notes and Document" className="h-[400px]">
                {agreementsByContractIdQuery.isError && (
                  <ErrorResult
                    error={JSON.stringify(agreementsByContractIdQuery.error)}
                    errorMessage="Error while fetching data!"
                  />
                )}
                {agreementsByContractIdQuery.isSuccess && (
                  <Table
                    key={ClmRenderType.Documents}
                    loading={agreementsByContractIdQuery.isLoading}
                    table={{
                      columnDefs: mapTableColumns({
                        fields: getDocumentsMetadata(handleDownload),
                        selectionMap: selectOptionsQuery?.data,
                        customActions: (data: any) => [
                          ...(data?.fileType === 'docx'
                            ? [
                                {
                                  tooltipProps: {
                                    title: 'Edit Document'
                                  },
                                  buttonProps: {
                                    icon: <Image src={inlineEditIcon} alt="inline-edit" />,
                                    onClick: () => handlePreviewFile(data.id, ClmRenderType.InlineEdit)
                                  }
                                }
                              ]
                            : []),
                          {
                            tooltipProps: {
                              title: 'E-Sign'
                            },
                            buttonProps: {
                              icon: <Image src={eSignIcon} alt="e-sign" />,
                              onClick: () => handlePreviewFile(data.id, ClmRenderType.Preview),
                              disabled: data?.status !== 'Pending Review'
                            }
                          }
                        ]
                      }),
                      rowData: docRows
                    }}
                    tableActionsProps={{
                      hiddenDropdown: true,
                      rightActions: <Button onClick={() => setOpenedModal('uploadDoc')}>Upload</Button>
                    }}
                  />
                )}
              </div>

              {editedData && (
                <UploadDocumentModal
                  objectData={updatedInformation}
                  open={openedModal === 'uploadDoc'}
                  type="Contract"
                  refetch={agreementsByContractIdQuery.refetch}
                  onCancel={() => setOpenedModal(undefined)}
                />
              )}
              {modalState && (
                <PreviewFileModal
                  key={'Modal-preview-file'}
                  {...commonProps}
                  open={
                    !!(modalState && modalState.mode !== Mode.Delete && modalState.entity === ClmRenderType.Preview)
                  }
                  onRefetchData={handleRefetchAgreements}
                />
              )}
              {modalState && (
                <InlineEditModal
                  key={'Modal-inline-edit'}
                  {...commonProps}
                  open={
                    !!(modalState && modalState.mode !== Mode.Delete && modalState.entity === ClmRenderType.InlineEdit)
                  }
                  onRefetchData={handleRefetchAgreements}
                  agreements={agreementsByContractIdQuery?.data}
                />
              )}
            </>
          )}
        </Flex>
      )}
      {stepType == ContractStep.CATALOG && (
        <QuoteContractCatalogTable
          contract={updatedInformation}
          onGotoBag={() => {
            setStepType(ContractStep.BAG);
          }}
        />
      )}
      {stepType == ContractStep.BAG && (
        <Bag
          entity="Contract"
          onCleanBagSuccess={() => {
            handleCancel();
            goContractList();
          }}
        />
      )}
      {![ContractInformationStep.GENERATE_DOC, ContractInformationStep.SEND_FOR_REVIEW].includes(currentStep) && (
        <div className="mt-3">
          <StepButtons
            onNext={currentStep !== ContractInformationStep.DOCUSIGN ? handleNextStep : undefined}
            loading={upsertingContract}
            onCancel={handleCancel}
            onBack={currentStep !== ContractInformationStep.GENERAL ? handleBackStep : undefined}
            buttons={[
              ...(stepType == ContractStep.BAG
                ? []
                : [
                    <Button key={'Save-&-Exit'} onClick={handleSaveContract} loading={upsertingContract}>
                      Save & Exit
                    </Button>
                  ])
            ]}
          />
        </div>
      )}
    </Modal>
  );
};

export default ContractFormModal;
