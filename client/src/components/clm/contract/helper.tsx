// File: helper.tsx
import { Fragment } from 'react';

import { Col, Row } from 'antd';
import { filter, has, includes, map, startCase } from 'lodash';

import { getContractFieldsByType } from '@/components/common/metadata/clm';
import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { ContractInformationStep, IContract } from '@/types/clm';
import { IMetadata } from '@/types/common';
import { IAccount } from '@/types/crm/account';
import { GraphNodeData } from '@/types/graph';
import { IProduct } from '@/types/setup';
import { convertDateToReadableFormat } from '@/utils/dateUtils';

interface IOption {
  id: string;
  name: string;
}

const mapNodeColor: Record<string, { colorText: string; colorBg: string; colorBgHover: string; ribbonColor: string }> =
  {
    OF: { colorText: 'green6', colorBg: 'green1', colorBgHover: 'green2', ribbonColor: 'green' },
    MSA: { colorText: 'purple6', colorBg: 'purple1', colorBgHover: 'purple2', ribbonColor: 'purple' },
    SOW: { colorText: 'blue6', colorBg: 'blue1', colorBgHover: 'blue2', ribbonColor: 'blue' }
  };

export const mapContractHierarchy = (contractsHierarchy: any, selectionMap: any) => {
  const contractTypes = map(selectionMap?.[SelectionNames.Clm.Contract.type], (type) => ({
    value: type.selectValue,
    name: type.displayName
  }));
  const transform = (contract: any, level: number = 1) => {
    const contractType = contractTypes.find((type) => type.value === contract.type);
    const transformedContract: GraphNodeData = {
      name: contract.name,
      attributes: {
        subName: contract.contractNumber,
        level,
        entity: 'contract',
        ribbon: contractType?.name,
        ...mapNodeColor[contractType?.value as string]
      },
      children: [],
      content: (
        <Row className="w-full">
          {['accountName', 'contractStartDate', 'contractEndDate', 'status'].map((field) => (
            <Fragment key={field + contract.id}>
              <Col span={10}>
                <Text strong level={2}>
                  {startCase(field.replaceAll('contract', ''))}
                </Text>
              </Col>
              <Col span={14}>
                <Text level={2} ellipsis>
                  {field.includes('Date') ? convertDateToReadableFormat(contract[field]) : contract[field]}
                </Text>
              </Col>
            </Fragment>
          ))}
        </Row>
      )
    };
    if (contract.child && contract.child.length > 0) {
      transformedContract.children = contract.child.map((c: any) => transform(c, 2));
    }
    return transformedContract;
  };

  return transform(contractsHierarchy, 1);
};

export const getContractCommonFields = ['name'];

export const getContractRequiredFieldsByType = ({
  type,
  accountOptions = [],
  productOptions = [],
  contractOptions = [],
  paymentTermsOptions = [],
  terminationTermsOptions = [],
  termTypeOptions = [],
  ndaDocumentOptions = [],
  commodityOptions = [],
  departmentOptions = [],
  termLengthOptions = [],
  currentStep,
  counterpartyOptions = []
}: {
  type: string;
  accountOptions?: IAccount[] | undefined;
  productOptions?: IProduct[] | undefined;
  contractOptions?: IContract[] | undefined;
  paymentTermsOptions?: IOption[] | undefined;
  terminationTermsOptions?: IOption[] | undefined;
  termTypeOptions?: IOption[] | undefined;
  ndaDocumentOptions?: IOption[] | undefined;
  commodityOptions?: IOption[] | undefined;
  departmentOptions?: IOption[] | undefined;
  termLengthOptions?: IOption[] | undefined;
  currentStep?: ContractInformationStep | undefined;
  counterpartyOptions?: IOption[] | undefined;
}) => {
  const fieldsMap: Record<string, string[]> = {
    NDA: [
      'counterpartyName',
      'counterpartyAddress',
      'commodity',
      'department',
      'termLength',
      'termType',
      'expirationDate',
      'effectiveDate',
      'typeOfNdaDocument',
      'account1Name',
      'account1Contact',
      'account2Name',
      'account2Contact',
      'definitionOfConfidentialInfo',
      'termOfConfidentiality',
      'counterpartyReviewerName',
      'counterpartyReviewerEmail',
      'counterpartySignerName',
      'counterpartySignerEmail',
      'counterpartySignerTitle'
    ],
    PC: [
      'counterpartyName',
      'counterpartyAddress',
      'commodity',
      'department',
      'termLength',
      'termType',
      'expirationDate',
      'effectiveDate',
      'counterpartyReviewerName',
      'counterpartyReviewerEmail',
      'counterpartySignerName',
      'counterpartySignerEmail',
      'counterpartySignerTitle'
    ],
    MSA: [
      'account1Name',
      'account1Contact',
      'account2Name',
      'account2Contact',
      'parentContractId',
      'contractCategory',
      'paymentTerms',
      'terminationTerms',
      'governingLaw'
    ],
    SALES_AGREEMENT: [
      'account1Name',
      'account1Contact',
      'account2Name',
      'account2Contact',
      'productOrServiceDetails',
      'salePrice',
      'paymentTerms',
      'deliveryTerms',
      'warrantyDetails'
    ],
    SERVICE_AGREEMENT: [
      'account1Name',
      'account1Contact',
      'account2Name',
      'account2Contact',
      'scopeOfServices',
      'startDate',
      'endDate',
      'paymentTerms',
      'terminationTerms',
      'governingLaw'
    ],
    SUPPLIER_AGREEMENT: [
      'account1Name',
      'account1Contact',
      'account2Name',
      'account2Contact',
      'productOrServiceDetails',
      'deliveryterms',
      'paymentTerms',
      'effectiveDate'
    ],
    MEMORANDUM_OF_UNDERSTANDING: [
      'account1Name',
      'account1Contact',
      'account2Name',
      'account2Contact',
      'purposeOfUnderstanding',
      'preliminaryTerms',
      'effectiveDate'
    ],
    SOW: [
      'account1Name',
      'account1Contact',
      'account2Name',
      'account2Contact',
      'scopeOfWork',
      'deliverables',
      'timelines',
      'rolesAndResponsibilities',
      'acceptanceCriteria',
      'paymentTerms',
      'terminationTerms',
      'governingLaw'
    ],
    CONSULTING_AGREEMENT: [
      'consultantName',
      'consultantContact',
      'clientName',
      'clientContact',
      'scopeOfWork',
      'startDate',
      'endDate',
      'compensation',
      'paymentTerms'
    ],
    PURCHASE_AGREEMENT: [
      'buyerName',
      'buyerContact',
      'sellerName',
      'sellerContact',
      'productOrServiceDetails',
      'purchasePrice',
      'paymentTerms',
      'deliveryTerms',
      'governingLaw'
    ],
    LICENSING_AGREEMENT: [
      'licensorName',
      'licensorContact',
      'licenseeName',
      'licenseeContact',
      'ipDescription',
      'licensescope',
      'effectiveDate',
      'paymentTerms',
      'usageRestrictions'
    ],
    RESELLER_AGREEMENT: [
      'vendorName',
      'vendorContact',
      'resellerName',
      'resellerContact',
      'productsOrServices',
      'pricingTerms',
      'paymentTerms',
      'territory'
    ],
    TECHNOLOGY_TRANSFER_AGREEMENT: [
      'transferorName',
      'transferorContact',
      'transfereeName',
      'transfereeContact',
      'technologyDescription',
      'transferScope',
      'paymentTerms',
      'effectiveDate'
    ],
    DATA_PROCESSING_AGREEMENT: [
      'dataControllerName',
      'dataControllerContact',
      'dataProcessorName',
      'dataProcessorContact',
      'dataProcessingScope',
      'typesOfPersonalData',
      'securityMeasures',
      'subProcessorDetails',
      'gdprComplianceTerms'
    ],
    PARTNERSHIP_AGREEMENT: [
      'partnerAName',
      'partnerAContact',
      'partnerBName',
      'partnerBContact',
      'purposeOfPartnership',
      'rolesAndResponsibilities',
      'profitOrLossSharingRatio',
      'governingLaw'
    ],
    DISTRIBUTOR_AGREEMENT: [
      'principalName',
      'principalContact',
      'distributorName',
      'distributorContact',
      'territory',
      'productsOrServices',
      'pricingTerms',
      'paymentTerms'
    ],
    AFFILIATE_AGREEMENT: [
      'companyName',
      'companyContact',
      'affiliateName',
      'affiliateContact',
      'commissionStructure',
      'marketingScope',
      'paymentTerms'
    ],
    SETTLEMENT_AGREEMENT: [
      'partyAName',
      'partyAContact',
      'partyBName',
      'partyBContact',
      'disputeDetails',
      'settlementTerms',
      'paymentTerms',
      'effectiveDate'
    ],
    WARRANTY_AGREEMENT: [
      'warrantorName',
      'warrantorContact',
      'warranteeName',
      'warranteeContact',
      'warrantyScope',
      'productServiceDetails',
      'claimProcess',
      'warrantyDuration'
    ],
    JOINT_VENTURE_AGREEMENT: ['profitSharing', 'managementStructure', 'contributions', 'purposeOfJointVenture'],
    LOAN_AGREEMENT: ['borrowerAndLenderDetails', 'interestRate', 'loanAmount', 'collateralDetails', 'repaymentTerms'],
    FACILITY_MANAGEMENT_AGREEMENT: [
      'sourceAccountId',
      'targetAccountId',
      'sourceContactId',
      'targetContactId',
      'paymentTerms',
      'maintenanceSchedules',
      'scopeOfServices',
      'disputeDescription'
    ],
    CONSTRUCTION_CONTRACT: [
      'sourceAccountId',
      'targetAccountId',
      'sourceContactId',
      'targetContactId',
      'projectScope',
      'paymentTerms',
      'completionDeadline',
      'milestones'
    ],
    LEASE_AGREEMENT: [
      'sourceAccountId',
      'targetAccountId',
      'sourceContactId',
      'targetContactId',
      'leasedPropertyDetails',
      'leaseTerm',
      'rentPaymentTerms',
      'maintenanceResponsibilities',
      'governingLaw'
    ],
    EMPLOYMENT_AGREEMENT: [
      'sourceAccountId',
      'targetAccountId',
      'sourceContactId',
      'targetContactId',
      'jobTitle',
      'compensation'
    ],
    FRANCHISE_AGREEMENT: [
      'franchisorAndFranchiseeDetails',
      'franchiseFee',
      'brandingGuidelines',
      'territory',
      'trainingAndSupportDetails'
    ]
  };

  // Non-required fields for NDA and PC
  // eslint-disable-next-line

  if (!has(fieldsMap, type)) return [];

  const fields = getContractFieldsByType({
    contractOptions,
    productOptions,
    accountOptions,
    paymentTermsOptions,
    terminationTermsOptions,
    termTypeOptions,
    ndaDocumentOptions,
    commodityOptions,
    departmentOptions,
    termLengthOptions,
    currentStep,
    contractType: type,
    counterpartyOptions
  });
  return filter(fields, (item) => includes(fieldsMap[type], item.name));
};

export const getContractOptionalFieldsByType = ({
  type,
  accountOptions = [],
  productOptions = [],
  contractOptions = [],
  paymentTermsOptions = [],
  terminationTermsOptions = [],
  termTypeOptions = [],
  ndaDocumentOptions = [],
  commodityOptions = [],
  departmentOptions = [],
  termLengthOptions = [],
  currentStep,
  counterpartyOptions = []
}: {
  type: string;
  accountOptions?: IAccount[] | undefined;
  productOptions?: IProduct[] | undefined;
  contractOptions?: IContract[] | undefined;
  paymentTermsOptions?: IOption[] | undefined;
  terminationTermsOptions?: IOption[] | undefined;
  termTypeOptions?: IOption[] | undefined;
  ndaDocumentOptions?: IOption[] | undefined;
  commodityOptions?: IOption[] | undefined;
  departmentOptions?: IOption[] | undefined;
  termLengthOptions?: IOption[] | undefined;
  currentStep: ContractInformationStep;
  counterpartyOptions?: IOption[] | undefined;
}) => {
  const fieldsMap: Record<string, string[]> = {
    NDA: ['exclusionsFromConfidentiality', 'jurisdiction', 'permittedDisclosures'],
    PC: ['exclusionsFromConfidentiality', 'jurisdiction', 'permittedDisclosures'],
    MSA: ['slaDetails', 'intellectualPropertyTerms', 'renewalTerms'],
    SALES_AGREEMENT: ['discounts', 'paymentSchedule', 'terminationTerms', 'warrantyTerms'],
    SERVICE_AGREEMENT: ['liabilityLimits', 'performanceBenchmarks', 'renewalTerms', 'disputeResolution'],
    SUPPLIER_AGREEMENT: ['penaltiesForDelay', 'performanceGuarantees', 'governingLaw'],
    MEMORANDUM_OF_UNDERSTANDING: ['timelineForAgreementFinalization', 'governingLaw'],
    SOW: ['assumptions', 'resourcesProvided', 'dependencies', 'changeManagementProcess', 'penaltiesForDelay'],
    CONSULTING_AGREEMENT: ['terminationTerms', 'ipOwnershipTerms', 'expenseReimbursement'],
    PURCHASE_AGREEMENT: ['warranties', 'performanceBenchmarks', 'returnPolicy'],
    LICENSING_AGREEMENT: ['renewalTerms', 'supportAndMaintenanceTerms', 'jurisdiction'],
    RESELLER_AGREEMENT: ['exclusivityTerms', 'marketingSupport', 'renewalTerms'],
    TECHNOLOGY_TRANSFER_AGREEMENT: ['royaltyTerms', 'renewalTerms', 'disputeResolutionMechanism'],
    DATA_PROCESSING_AGREEMENT: ['dataBreachReportingTimeline', 'terminationTerms', 'jurisdiction'],
    PARTNERSHIP_AGREEMENT: ['duration', 'ipOwnershipTerms'],
    DISTRIBUTOR_AGREEMENT: ['exclusivityTerms', 'performanceBenchmarks', 'renewalTerms'],
    AFFILIATE_AGREEMENT: ['terminationTerms', 'performanceBenchmarks', 'exclusivityTerms'],
    SETTLEMENT_AGREEMENT: ['governingLaw'],
    WARRANTY_AGREEMENT: ['exclusions', 'liabilityLimits', 'disputeResolutionMechanism', 'governingLaw']
  };

  if (!has(fieldsMap, type)) return [];

  const fields = getContractFieldsByType({
    contractOptions,
    productOptions,
    accountOptions,
    paymentTermsOptions,
    terminationTermsOptions,
    termTypeOptions,
    ndaDocumentOptions,
    commodityOptions,
    departmentOptions,
    termLengthOptions,
    currentStep,
    contractType: type,
    counterpartyOptions
  });

  const filteredFields = filter(fields, (item) => includes(fieldsMap[type], item.name)).map((field) => ({
    ...field,
    rules: [],
    hide: currentStep !== ContractInformationStep.CONTRACT_DETAILS
  }));

  console.log(
    'getContractOptionalFieldsByType result:',
    filteredFields.map((f: IMetadata) => ({
      name: f.name,
      required: f.rules?.some((rule: any) => rule.required),
      hide: f.hide
    }))
  );

  return filteredFields;
};

export const getContractLabelFieldsByType = (
  type: string,
  fields: IMetadata[],
  counterpartyOptions: IOption[] | undefined = []
) => {
  if (!counterpartyOptions?.length && (type === 'NDA' || type === 'PC')) {
    // console.warn(No counterparty options provided for ${type} contract in getContractLabelFieldsByType);
  }

  // Sort fields: required fields first, then non-required
  const sortedFields = fields.sort((a, b) => {
    const aRequired = a.rules?.some((rule: any) => rule.required) ? 1 : 0;
    const bRequired = b.rules?.some((rule: any) => rule.required) ? 1 : 0;
    return bRequired - aRequired;
  });

  const result = map(
    sortedFields.filter((field) => field.name !== 'subType'),
    (field) => {
      const isRequired = field.rules?.some((rule: any) => rule.required);
      switch (type) {
        case 'NDA':
        case 'PC':
          switch (field.name) {
            case 'account1Name':
              return {
                ...field,
                placeholder: 'Enter Disclosing Party Account',
                label: 'Disclosing Party Account',
                rules: [{ required: isRequired, message: 'Disclosing Party Account is required' }]
              };
            case 'account1Contact':
              return {
                ...field,
                placeholder: 'Enter Disclosing Party Contact',
                label: 'Disclosing Party Contact',
                rules: [{ required: isRequired, message: 'Disclosing Party Contact is required' }]
              };
            case 'account2Name':
              return {
                ...field,
                placeholder: 'Enter Receiving Party Account',
                label: 'Receiving Party Account',
                rules: [{ required: isRequired, message: 'Receiving Party Account is required' }]
              };
            case 'account2Contact':
              return {
                ...field,
                placeholder: 'Enter Receiving Party Contact',
                label: 'Receiving Party Contact',
                rules: [{ required: isRequired, message: 'Receiving Party Contact is required' }]
              };
            case 'typeOfNdaDocument':
              return {
                ...field,
                placeholder: 'Select NDA Document Type',
                label: 'NDA Document Type',
                rules: [{ required: isRequired, message: 'NDA Document Type is required' }]
              };
            case 'counterpartyName':
              return {
                ...field,
                placeholder: 'Select Counterparty Name',
                label: 'Counterparty Name',
                type: FieldDataTypes.picklist,
                options: counterpartyOptions || [],
                optionsKeyField: 'id',
                optionsNameField: 'name',
                rules: [{ required: isRequired, message: 'Counterparty Name is required' }]
              };
            case 'counterpartyAddress':
              return {
                ...field,
                placeholder: 'Enter Counterparty Address',
                label: 'Counterparty Address',
                rules: [{ required: isRequired, message: 'Counterparty Address is required' }]
              };
            case 'commodity':
              return {
                ...field,
                placeholder: 'Enter Commodity',
                label: 'Commodity',
                rules: [{ required: isRequired, message: 'Commodity is required' }]
              };
            case 'department':
              return {
                ...field,
                placeholder: 'Enter Department',
                label: 'Department',
                rules: [{ required: isRequired, message: 'Department is required' }]
              };
            case 'termLength':
              return {
                ...field,
                placeholder: 'Enter Term Length',
                label: 'Term Length',
                rules: [{ required: isRequired, message: 'Term Length is required' }]
              };
            case 'termType':
              return {
                ...field,
                placeholder: 'Enter Term Type',
                label: 'Term Type',
                rules: [{ required: isRequired, message: 'Term Type is required' }]
              };
            case 'counterpartyReviewerName':
              return {
                ...field,
                placeholder: 'Select Reviewer Name',
                label: 'Counterparty Reviewer Name',
                rules: [{ required: isRequired, message: 'Counterparty Reviewer Name is required' }]
              };
            case 'counterpartyReviewerEmail':
              return {
                ...field,
                placeholder: 'Enter Reviewer Email',
                label: 'Counterparty Reviewer Email',
                rules: [{ required: isRequired, message: 'Counterparty Reviewer Email is required' }]
              };
            case 'counterpartySignerName':
              return {
                ...field,
                placeholder: 'Select Signer Name',
                label: 'Counterparty Signer Name',
                rules: [{ required: isRequired, message: 'Counterparty Signer Name is required' }]
              };
            case 'counterpartySignerEmail':
              return {
                ...field,
                placeholder: 'Enter Signer Email',
                label: 'Counterparty Signer Email',
                rules: [{ required: isRequired, message: 'Counterparty Signer Email is required' }]
              };
            case 'counterpartySignerTitle':
              return {
                ...field,
                placeholder: 'Enter Signer Title',
                label: 'Counterparty Signer Title',
                rules: [{ required: isRequired, message: 'Counterparty Signer Title is required' }]
              };
            default:
              return { ...field, hide: field.hide }; // Preserve hide property
          }
        case 'MSA':
          switch (field.name) {
            case 'account1Name':
              return {
                ...field,
                placeholder: 'Enter Service Provider Account',
                label: 'Service Provider Account',
                rules: [{ required: isRequired, message: 'Service Provider Account is required' }]
              };
            case 'account1Contact':
              return {
                ...field,
                placeholder: 'Enter Representative',
                label: 'Representative',
                rules: [{ required: isRequired, message: 'Representative is required' }]
              };
            case 'account2Name':
              return {
                ...field,
                placeholder: 'Enter Client Account',
                label: 'Client Account',
                rules: [{ required: isRequired, message: 'Client Account is required' }]
              };
            case 'account2Contact':
              return {
                ...field,
                placeholder: 'Enter Client Representative',
                label: 'Client Representative',
                rules: [{ required: isRequired, message: 'Client Representative is required' }]
              };
            default:
              return { ...field, hide: field.hide }; // Preserve hide property
          }
        case 'SALES_AGREEMENT':
          switch (field.name) {
            case 'account1Name':
              return {
                ...field,
                placeholder: 'Enter Company Selling Goods/Services',
                label: 'Company Selling Goods/Services',
                rules: [{ required: isRequired, message: 'Company Selling Goods/Services is required' }]
              };
            case 'account1Contact':
              return {
                ...field,
                placeholder: 'Enter Sales Representative',
                label: 'Sales Representative',
                rules: [{ required: isRequired, message: 'Sales Representative is required' }]
              };
            case 'account2Name':
              return {
                ...field,
                placeholder: 'Enter Buyer/Purchasing Account',
                label: 'Buyer/Purchasing Account',
                rules: [{ required: isRequired, message: 'Buyer/Purchasing Account is required' }]
              };
            case 'account2Contact':
              return {
                ...field,
                placeholder: 'Enter Buyer Representative',
                label: 'Buyer Representative',
                rules: [{ required: isRequired, message: 'Buyer Representative is required' }]
              };
            default:
              return { ...field, hide: field.hide }; // Preserve hide property
          }
        case 'SERVICE_AGREEMENT':
          switch (field.name) {
            case 'account1Name':
              return {
                ...field,
                placeholder: 'Enter Company Providing Services',
                label: 'Company Providing Services',
                rules: [{ required: isRequired, message: 'Company Providing Services is required' }]
              };
            case 'account1Contact':
              return {
                ...field,
                placeholder: 'Enter Service Provider Representative',
                label: 'Service Provider Representative',
                rules: [{ required: isRequired, message: 'Service Provider Representative is required' }]
              };
            case 'account2Name':
              return {
                ...field,
                placeholder: 'Enter Client Account',
                label: 'Client Account',
                rules: [{ required: isRequired, message: 'Client Account is required' }]
              };
            case 'account2Contact':
              return {
                ...field,
                placeholder: 'Enter Client Representative',
                label: 'Client Representative',
                rules: [{ required: isRequired, message: 'Client Representative is required' }]
              };
            default:
              return { ...field, hide: field.hide }; // Preserve hide property
          }
        case 'SUPPLIER_AGREEMENT':
          switch (field.name) {
            case 'account1Name':
              return {
                ...field,
                placeholder: 'Enter Supplier Company',
                label: 'Supplier Company',
                rules: [{ required: isRequired, message: 'Supplier Company is required' }]
              };
            case 'account1Contact':
              return {
                ...field,
                placeholder: 'Enter Supplier Representative',
                label: 'Supplier Representative',
                rules: [{ required: isRequired, message: 'Supplier Representative is required' }]
              };
            case 'account2Name':
              return {
                ...field,
                placeholder: 'Enter Buying Account',
                label: 'Buying Account',
                rules: [{ required: isRequired, message: 'Buying Account is required' }]
              };
            case 'account2Contact':
              return {
                ...field,
                placeholder: 'Enter Buying Representative',
                label: 'Buying Representative',
                rules: [{ required: isRequired, message: 'Buying Representative is required' }]
              };
            default:
              return { ...field, hide: field.hide }; // Preserve hide property
          }
        case 'MEMORANDUM_OF_UNDERSTANDING':
          switch (field.name) {
            case 'account1Name':
              return {
                ...field,
                placeholder: 'Enter First Party Account',
                label: 'First Party Account',
                rules: [{ required: isRequired, message: 'First Party Account is required' }]
              };
            case 'account1Contact':
              return {
                ...field,
                placeholder: 'Enter First Party Representative',
                label: 'First Party Representative',
                rules: [{ required: isRequired, message: 'First Party Representative is required' }]
              };
            case 'account2Name':
              return {
                ...field,
                placeholder: 'Enter Second Party Account',
                label: 'Second Party Account',
                rules: [{ required: isRequired, message: 'Second Party Account is required' }]
              };
            case 'account2Contact':
              return {
                ...field,
                placeholder: 'Enter Second Party Representative',
                label: 'Second Party Representative',
                rules: [{ required: isRequired, message: 'Second Party Representative is required' }]
              };
            default:
              return { ...field, hide: field.hide }; // Preserve hide property
          }
        case 'SOW':
          switch (field.name) {
            case 'account1Name':
              return {
                ...field,
                placeholder: 'Enter Company Providing Services',
                label: 'Company Providing Services',
                rules: [{ required: isRequired, message: 'Company Providing Services is required' }]
              };
            case 'account1Contact':
              return {
                ...field,
                placeholder: 'Enter Service Provider Representative',
                label: 'Service Provider Representative',
                rules: [{ required: isRequired, message: 'Service Provider Representative is required' }]
              };
            case 'account2Name':
              return {
                ...field,
                placeholder: 'Enter Client Account',
                label: 'Client Account',
                rules: [{ required: isRequired, message: 'Client Account is required' }]
              };
            case 'account2Contact':
              return {
                ...field,
                placeholder: 'Enter Client Representative',
                label: 'Client Representative',
                rules: [{ required: isRequired, message: 'Client Representative is required' }]
              };
            default:
              return { ...field, hide: field.hide }; // Preserve hide property
          }
        default:
          return { ...field, hide: field.hide }; // Preserve hide property
      }
    }
  );

  return result;
};

export const addNameById = (payload: any, idField: string, nameField: string, options: any[] | undefined) => {
  if (payload[idField] && options) {
    const matchingOption = options.find((opt: any) => opt.id === payload[idField]);
    if (matchingOption) {
      payload[nameField] = matchingOption.name;
    }
  }
};

export interface ContractPayload {
  [key: string]: any;
  name?: string;
  type?: string;
  status?: string;
  contractId?: string;
  contractName?: string;
  counterpartyPaper?: boolean;
}
