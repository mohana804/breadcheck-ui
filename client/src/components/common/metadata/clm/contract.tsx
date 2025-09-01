import { startCase } from 'lodash';

import { FieldDataTypes, LabelNames } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { ContractInformationStep, IContract } from '@/types/clm';
import { IMetadata } from '@/types/common';
import { IAccount } from '@/types/crm/account';
import { Mode } from '@/types/modal';
import { IProduct } from '@/types/setup';

interface IOption {
  id: string;
  name: string;
}

// Type guard to check if a rule has the 'required' property
interface RuleObject {
  required?: boolean;
}

function isRuleObject(rule: any): rule is RuleObject {
  return rule && typeof rule === 'object' && 'required' in rule;
}

export const getCommonContractFields = ({ entityDef }: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const cols: IMetadata[] = [
    {
      cellClass: 'cell web-cell',
      name: 'externalContractNumber',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('externalContractNumber'),
      minWidth: 120,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'originId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('originId'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'versionNumber',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('versionNumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'specialTerms',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('specialTerms'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'comments',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('comments'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'activatedBy',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('activatedBy'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'activatedDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('activatedDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customerSignedTitle',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('customerSignedTitle'),
      span: 12
    }
  ];

  // Sort: required fields first, then non-required
  const sortedCols = cols.sort((a, b) => {
    const aRequired = a.rules?.some((rule) => isRuleObject(rule) && rule.required) ? 1 : 0;
    const bRequired = b.rules?.some((rule) => isRuleObject(rule) && rule.required) ? 1 : 0;
    return bRequired - aRequired;
  });

  // Log to verify sorting
  console.log(
    'getCommonContractFields sorted:',
    sortedCols.map((c) => ({
      name: c.name,
      required: c.rules?.some((rule) => isRuleObject(rule) && rule.required)
    }))
  );

  return sortedCols;
};

export const getContractMetadata = ({
  accountOptions,
  contractOptions,
  contractTeamOptions,
  entityDef,
  oppOptions,
  quoteOptions,
  selectionMap,
  tagOptions,
  userOptions,
  mode = Mode.Create,
  currentStep,
  contractType
}: any) => {
  let subtype;
  if (contractType === 'NDA') {
    subtype = SelectionNames.Clm.Contract.subtype_nda;
  } else if (contractType === 'MSA') {
    subtype = SelectionNames.Clm.Contract.subtype_msa;
  } else if (contractType === 'SOW') {
    subtype = SelectionNames.Clm.Contract.subtype_sow;
  } else if (contractType === 'PC') {
    subtype = SelectionNames.Clm.Contract.subtype_pc;
  } else {
    subtype = undefined;
  }

  const currencyOptions = selectionMap?.[SelectionNames.Crm.currency];
  const categoryOptions = selectionMap?.[SelectionNames.Clm.Contract.category];
  const typeOptions = selectionMap?.[SelectionNames.Clm.Contract.type];
  const subTypeOptions = subtype ? selectionMap?.[subtype] || [] : [];
  const statusOptions = selectionMap?.[SelectionNames.Clm.Contract.status];
  const nameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: currentStep === ContractInformationStep.CONTRACT_DETAILS && mode !== Mode.Edit,
      canFilter: true,
      isEditable: mode === Mode.Edit,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 300,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isEditable: mode === Mode.Edit && currentStep === ContractInformationStep.CONTRACT_DETAILS,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Clm.Contract.status,
      span: 12
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'type',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Type',
      value: contractType,
      minWidth: 120,
      options: typeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12,
      rules: [{ required: true }]
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'subType',
      type: FieldDataTypes.picklist,
      hide: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isDisabled: contractType === 'Amendment',
      isEditable: currentStep === ContractInformationStep.GENERAL || contractType !== 'Amendment',
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('subType'),
      options: subTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: subtype,
      span: 12,
      tagColor: 'geekblue'
    },
    {
      cellClass: 'cell',
      name: 'accountId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: currentStep === ContractInformationStep.GENERAL || mode === Mode.Edit || mode === Mode.Create,
      rules: [{ required: true }],
      isViewable: false,
      label: nameLabelMap?.get('accountName'),
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractStartDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: currentStep === ContractInformationStep.GENERAL,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('contractStartDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractEndDate',
      type: FieldDataTypes.date,
      hide: true,
      canFilter: true,
      isEditable: currentStep === ContractInformationStep.GENERAL,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('contractEndDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractCategory',
      type: FieldDataTypes.picklist,
      hide: true,
      canFilter: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('contractCategory'),
      options: categoryOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Clm.Contract.category,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('accountName'),
      minWidth: 100,
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'accountId',
      relatedEntityType: CrmType.accounts,
      span: 12
    },
    {
      cellClass: 'cell web-cell',
      name: 'contractNumber',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('contractNumber'),
      minWidth: 120,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('opportunityName'),
      options: oppOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: nameLabelMap?.get('opportunityName'),
      minWidth: 100,
      pathToObject: RouteNames.Crm.opportunity,
      relatedEntityId: 'opportunityId',
      relatedEntityType: CrmType.opportunities,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quoteId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: LabelNames.offer_quote,
      options: quoteOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quoteName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: LabelNames.offer_quote,
      minWidth: 100,
      pathToObject: RouteNames.Crm.opportunity,
      relatedEntityId: 'quoteId',
      relatedEntityType: 'quote',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'parentContractId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: false,
      label: nameLabelMap?.get('parentContractName'),
      options: contractOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      rules: [], // Removed required rule
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'parentContractName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('parentContractName'),
      minWidth: 100,
      pathToObject: RouteNames.Clm.contract,
      relatedEntityId: 'parentContractId',
      relatedEntityType: 'contract',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'primaryContractId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: false,
      label: nameLabelMap?.get('primaryContractName'),
      options: contractOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'primaryContractName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('primaryContractName'),
      minWidth: 100,
      pathToObject: RouteNames.Clm.contract,
      relatedEntityId: 'primaryContractId',
      relatedEntityType: CrmType.accounts,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'annualContractValue',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: true,
      isCurrencyFormat: true,
      label: nameLabelMap?.get('annualContractValue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'netContractValue',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: true,
      isCurrencyFormat: true,
      label: nameLabelMap?.get('netContractValue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalContractValue',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: true,
      label: nameLabelMap?.get('totalContractValue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'effectiveDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('effectiveDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'expirationDate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('expirationDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'documentUrl',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('documentUrl'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: true,
      label: nameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'counterpartyPaper',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: true,
      isViewableOnModal: true,
      label: nameLabelMap?.get('counterpartyPaper') || 'Counterparty Paper',
      span: 5
    },
    {
      canFilter: true,
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'locked',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: true,
      label: nameLabelMap?.get('locked'),
      span: 4
    },
    {
      cellClass: 'cell',
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: false,
      label: nameLabelMap?.get('isLatest'),
      span: 3
    },
    {
      cellClass: 'cell',
      name: 'currencyIsoCode',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: true,
      label: 'Currency',
      options: currencyOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: SelectionNames.Crm.currency,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractTeamId',
      rules: [], // Removed required rule
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable:
        (mode === Mode.Edit || mode === Mode.Create) && currentStep === ContractInformationStep.CONTRACT_DETAILS,
      isViewable: false,
      label: 'Contract Team',
      options: contractTeamOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractTeamName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'Contract Team',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ownerId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('ownerId'),
      options: userOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ownerName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: nameLabelMap?.get('ownerName'),
      minWidth: 120,
      relatedEntityId: 'ownerId',
      relatedEntityType: CrmType.opportunities,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      mode: 'tags',
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      name: 'userContracts',
      type: FieldDataTypes.switch,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: 'Display my Contracts only',
      canFilter: true,
      span: 12
    }
  ];

  // Sort: required fields first, then non-required, evaluating conditional rules
  const sortedCols = cols.sort((a, b) => {
    const aRequired = a.rules?.some((rule) => isRuleObject(rule) && rule.required === true) ? 1 : 0;
    const bRequired = b.rules?.some((rule) => isRuleObject(rule) && rule.required === true) ? 1 : 0;
    return bRequired - aRequired;
  });

  return [...sortedCols, ...commonColumns];
};

export const getContractFieldsByType = ({
  productOptions,
  accountOptions,
  contractOptions,
  paymentTermsOptions,
  terminationTermsOptions,
  ndaDocumentOptions,
  termTypeOptions,
  termLengthOptions,
  departmentOptions,
  commodityOptions,
  currentStep,
  contractType,
  entityDef,
  counterpartyOptions
}: {
  accountOptions: IAccount[];
  productOptions: IProduct[];
  contractOptions: IContract[];
  paymentTermsOptions?: any[] | undefined;
  terminationTermsOptions?: any[] | undefined;
  termTypeOptions?: any[] | undefined;
  ndaDocumentOptions?: any[] | undefined;
  commodityOptions?: any[] | undefined;
  departmentOptions?: any[] | undefined;
  termLengthOptions?: any[] | undefined;
  currentStep?: ContractInformationStep;
  contractType?: string;
  entityDef?: any;
  counterpartyOptions?: IOption[] | undefined;
}) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const ndaVisibleFields = [
    'termLength',
    'termType',
    'counterpartyName',
    'counterpartyAddress',
    'counterpartyReviewerName',
    'counterpartyReviewerEmail',
    'counterpartySignerName',
    'counterpartySignerEmail',
    'counterpartySignerTitle',
    'commodity',
    'department'
  ];

  const nonRequiredFields = [
    'counterpartyReviewerName',
    'counterpartyReviewerEmail',
    'counterpartySignerEmail',
    'counterpartySignerName',
    'counterpartySignerTitle',
    'commodity',
    'department'
  ];

  const cols = [
    {
      name: 'sourceAccountId',
      type: FieldDataTypes.picklist,
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name'
    },
    {
      name: 'targetAccountId',
      type: FieldDataTypes.picklist,
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name'
    },
    {
      name: 'sourceContactId',
      type: FieldDataTypes.picklist,
      options: contractOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name'
    },
    {
      name: 'targetContactId',
      type: FieldDataTypes.picklist,
      options: contractOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name'
    },
    {
      name: 'scopeOfWork',
      type: FieldDataTypes.picklist,
      options: [{ id: 'any', name: 'any' }],
      optionsKeyField: 'id',
      optionsNameField: 'name'
    },
    { name: 'licensorName', type: FieldDataTypes.input },
    { name: 'licensorContact', type: FieldDataTypes.input },
    { name: 'licenseeName', type: FieldDataTypes.input },
    { name: 'licenseeContact', type: FieldDataTypes.input },
    { name: 'ipDescription', type: FieldDataTypes.textArea },
    { name: 'licensescope', type: FieldDataTypes.textArea },
    { name: 'supplierName', type: FieldDataTypes.input },
    { name: 'supplierContact', type: FieldDataTypes.input },
    { name: 'vendorName', type: FieldDataTypes.input },
    { name: 'vendorContact', type: FieldDataTypes.input },
    { name: 'resellerName', type: FieldDataTypes.input },
    { name: 'resellerContact', type: FieldDataTypes.input },
    { name: 'productsOrServices', type: FieldDataTypes.textArea },
    { name: 'transferorName', type: FieldDataTypes.input },
    { name: 'transferorContact', type: FieldDataTypes.input },
    { name: 'transfereeName', type: FieldDataTypes.input },
    { name: 'transfereeContact', type: FieldDataTypes.input },
    { name: 'transferScope', type: FieldDataTypes.textArea },
    { name: 'dataControllerName', type: FieldDataTypes.input },
    { name: 'dataControllerContact', type: FieldDataTypes.input },
    { name: 'dataProcessorName', type: FieldDataTypes.input },
    { name: 'dataProcessorContact', type: FieldDataTypes.input },
    { name: 'dataProcessingScope', type: FieldDataTypes.textArea },
    { name: 'typesOfPersonalData', type: FieldDataTypes.textArea },
    { name: 'securityMeasures', type: FieldDataTypes.textArea },
    { name: 'subProcessorDetails', type: FieldDataTypes.textArea },
    { name: 'gdprComplianceTerms', type: FieldDataTypes.textArea },
    { name: 'partnerAName', type: FieldDataTypes.input },
    { name: 'partnerAContact', type: FieldDataTypes.input },
    { name: 'partnerBName', type: FieldDataTypes.input },
    { name: 'partnerBContact', type: FieldDataTypes.input },
    { name: 'partyAName', type: FieldDataTypes.input },
    { name: 'partyAContact', type: FieldDataTypes.input },
    { name: 'partyBName', type: FieldDataTypes.input },
    { name: 'partyBContact', type: FieldDataTypes.input },
    { name: 'profitOrLossSharingRatio', type: FieldDataTypes.textArea },
    { name: 'salePrice', type: FieldDataTypes.textArea },
    { name: 'principalName', type: FieldDataTypes.textArea },
    { name: 'principalContact', type: FieldDataTypes.textArea },
    { name: 'distributorName', type: FieldDataTypes.textArea },
    { name: 'distributorContact', type: FieldDataTypes.textArea },
    { name: 'companyName', type: FieldDataTypes.textArea },
    { name: 'companyContact', type: FieldDataTypes.textArea },
    { name: 'affiliateName', type: FieldDataTypes.textArea },
    { name: 'affiliateContact', type: FieldDataTypes.textArea },
    { name: 'marketingScope', type: FieldDataTypes.textArea },
    { name: 'settlementTerms', type: FieldDataTypes.textArea },
    { name: 'disputeDetails', type: FieldDataTypes.textArea },
    { name: 'purposeOfUnderstanding', type: FieldDataTypes.textArea },
    { name: 'preliminaryTerms', type: FieldDataTypes.textArea },
    { name: 'warrantorName', type: FieldDataTypes.textArea },
    { name: 'warrantorContact', type: FieldDataTypes.textArea },
    { name: 'warranteeName', type: FieldDataTypes.textArea },
    { name: 'warranteeContact', type: FieldDataTypes.textArea },
    { name: 'warrantyScope', type: FieldDataTypes.textArea },
    { name: 'productServiceDetails', type: FieldDataTypes.textArea },
    { name: 'claimProcess', type: FieldDataTypes.textArea },
    { name: 'warrantyDuration', type: FieldDataTypes.textArea },
    { name: 'liabilityLimits', type: FieldDataTypes.textArea },
    { name: 'performanceBenchmarks', type: FieldDataTypes.textArea },
    { name: 'renewalTerms', type: FieldDataTypes.textArea },
    { name: 'exclusionsFromConfidentiality', type: FieldDataTypes.textArea },
    { name: 'jurisdiction', type: FieldDataTypes.input },
    { name: 'permittedDisclosures', type: FieldDataTypes.textArea },
    { name: 'slaDetails', type: FieldDataTypes.textArea },
    { name: 'intellectualPropertyTerms', type: FieldDataTypes.textArea },
    { name: 'ipOwnershipTerms', type: FieldDataTypes.textArea },
    { name: 'expenseReimbursement', type: FieldDataTypes.textArea },
    { name: 'warranties', type: FieldDataTypes.textArea },
    { name: 'returnPolicy', type: FieldDataTypes.textArea },
    { name: 'supportAndMaintenanceTerms', type: FieldDataTypes.textArea },
    { name: 'penaltiesForDelay', type: FieldDataTypes.textArea },
    { name: 'performanceGuarantees', type: FieldDataTypes.textArea },
    { name: 'exclusivityTerms', type: FieldDataTypes.textArea },
    { name: 'marketingSupport', type: FieldDataTypes.textArea },
    { name: 'royaltyTerms', type: FieldDataTypes.textArea },
    { name: 'disputeResolutionMechanism', type: FieldDataTypes.textArea },
    { name: 'dataBreachReportingTimeline', type: FieldDataTypes.textArea },
    { name: 'discounts', type: FieldDataTypes.textArea },
    { name: 'paymentSchedule', type: FieldDataTypes.textArea },
    { name: 'definitionOfConfidentialInfo', type: FieldDataTypes.textArea },
    { name: 'timelineForAgreementFinalization', type: FieldDataTypes.textArea },
    { name: 'timelines', type: FieldDataTypes.textArea },
    { name: 'exclusions', type: FieldDataTypes.textArea },
    {
      name: 'terminationTerms',
      type: FieldDataTypes.picklist,
      options: terminationTermsOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName'
    },
    { name: 'consultantName', type: FieldDataTypes.input },
    { name: 'consultantContact', type: FieldDataTypes.input },
    { name: 'buyerName', type: FieldDataTypes.input },
    { name: 'buyerContact', type: FieldDataTypes.input },
    { name: 'sellerName', type: FieldDataTypes.input },
    { name: 'sellerContact', type: FieldDataTypes.input },
    { name: 'productOrServiceDetails', type: FieldDataTypes.textArea },
    { name: 'purchasePrice', type: FieldDataTypes.input },
    { name: 'assumptions', type: FieldDataTypes.textArea },
    { name: 'resourcesProvided', type: FieldDataTypes.textArea },
    { name: 'dependencies', type: FieldDataTypes.textArea },
    { name: 'changeManagementProcess', type: FieldDataTypes.textArea },
    { name: 'acceptanceCriteria', type: FieldDataTypes.textArea },
    { name: 'serviceProviderName', type: FieldDataTypes.input },
    { name: 'serviceProviderContact', type: FieldDataTypes.input },
    { name: 'clientName', type: FieldDataTypes.input },
    { name: 'clientContact', type: FieldDataTypes.input },
    { name: 'disclosingPartyName', type: FieldDataTypes.input },
    { name: 'disclosingPartyContact', type: FieldDataTypes.input },
    { name: 'receivingPartyName', type: FieldDataTypes.input },
    { name: 'receivingPartyContact', type: FieldDataTypes.input },
    {
      name: 'paymentTerms',
      type: FieldDataTypes.picklist,
      options: paymentTermsOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName'
    },
    { name: 'disputeResolution', type: FieldDataTypes.textArea },
    { name: 'termOfConfidentiality', type: FieldDataTypes.inputNumber, label: 'Term of Confidentiality (in months)' },
    { name: 'terminationProvisions', type: FieldDataTypes.textArea },
    { name: 'leasedPropertyDetails', type: FieldDataTypes.textArea },
    { name: 'leaseTerm', type: FieldDataTypes.textArea },
    { name: 'rentPaymentTerms', type: FieldDataTypes.textArea },
    { name: 'maintenanceResponsibilities', type: FieldDataTypes.textArea },
    { name: 'governingLaw', type: FieldDataTypes.input },
    { name: 'jobTitle', type: FieldDataTypes.input },
    { name: 'compensation', type: FieldDataTypes.textArea },
    { name: 'duration', type: FieldDataTypes.inputNumber },
    { name: 'intellectualPropertyRights', type: FieldDataTypes.textArea },
    { name: 'buyerAndSellerDetails', type: FieldDataTypes.textArea },
    { name: 'quantity', type: FieldDataTypes.inputNumber },
    { name: 'price', type: FieldDataTypes.inputNumber },
    { name: 'deliveryTerms', type: FieldDataTypes.textArea },
    { name: 'deliverables', type: FieldDataTypes.textArea },
    { name: 'purposeOfPartnership', type: FieldDataTypes.textArea },
    { name: 'capitalContribution', type: FieldDataTypes.textArea },
    { name: 'profitSharing', type: FieldDataTypes.textArea },
    { name: 'rolesAndResponsibilities', type: FieldDataTypes.textArea },
    { name: 'distributionRegion', type: FieldDataTypes.input },
    {
      name: 'products',
      type: FieldDataTypes.picklist,
      options: productOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name'
    },
    { name: 'warrantyDetails', type: FieldDataTypes.textArea },
    { name: 'licensedMaterial', type: FieldDataTypes.textArea },
    { name: 'licenseFee', type: FieldDataTypes.inputNumber },
    { name: 'usageRestrictions', type: FieldDataTypes.textArea },
    { name: 'licensorAndLicenseeDetails', type: FieldDataTypes.textArea },
    { name: 'franchisorAndFranchiseeDetails', type: FieldDataTypes.textArea },
    { name: 'franchiseFee', type: FieldDataTypes.inputNumber },
    { name: 'brandingGuidelines', type: FieldDataTypes.textArea },
    { name: 'territory', type: FieldDataTypes.textArea },
    { name: 'trainingAndSupportDetails', type: FieldDataTypes.textArea },
    { name: 'qualityStandards', type: FieldDataTypes.textArea },
    { name: 'deliverySchedules', type: FieldDataTypes.textArea },
    { name: 'profitSharing', type: FieldDataTypes.textArea },
    { name: 'managementStructure', type: FieldDataTypes.textArea },
    { name: 'contributions', type: FieldDataTypes.textArea },
    { name: 'purposeOfJointVenture', type: FieldDataTypes.textArea },
    { name: 'borrowerAndLenderDetails', type: FieldDataTypes.textArea },
    { name: 'interestRate', type: FieldDataTypes.inputNumber },
    { name: 'loanAmount', type: FieldDataTypes.inputNumber },
    { name: 'collateralDetails', type: FieldDataTypes.textArea },
    { name: 'repaymentTerms', type: FieldDataTypes.textArea },
    { name: 'disputeDescription', type: FieldDataTypes.textArea },
    { name: 'settlementAmount', type: FieldDataTypes.inputNumber },
    { name: 'releaseOfLiability', type: FieldDataTypes.input },
    { name: 'purpose', type: FieldDataTypes.textArea },
    { name: 'commissionStructure', type: FieldDataTypes.textArea },
    { name: 'marketingGuidelines', type: FieldDataTypes.textArea },
    { name: 'technologyDescription', type: FieldDataTypes.textArea },
    { name: 'licensingTerms', type: FieldDataTypes.textArea },
    { name: 'confidentiality', type: FieldDataTypes.input },
    { name: 'pricingTerms', type: FieldDataTypes.textArea },
    { name: 'salesTargets', type: FieldDataTypes.textArea },
    { name: 'maintenanceSchedules', type: FieldDataTypes.textArea },
    { name: 'servicesScope', type: FieldDataTypes.input },
    { name: 'projectScope', type: FieldDataTypes.input },
    { name: 'completionDeadline', type: FieldDataTypes.date },
    { name: 'milestones', type: FieldDataTypes.textArea },
    { name: 'processingScope', type: FieldDataTypes.input },
    { name: 'dataProtectionObligations', type: FieldDataTypes.textArea },
    { name: 'retentionPeriod', type: FieldDataTypes.inputNumber },
    {
      name: 'typeOfNdaDocument',
      type: FieldDataTypes.picklist,
      label: nameLabelMap?.get('contract_nda_document'),
      options: ndaDocumentOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName'
    },
    {
      name: 'termLength',
      type: FieldDataTypes.picklist,
      label: nameLabelMap?.get('contract_termlength'),
      options: termLengthOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName'
    },
    {
      name: 'termType',
      type: FieldDataTypes.picklist,
      label: nameLabelMap?.get('contract_termtype'),
      options: termTypeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName'
    },
    {
      name: 'counterpartyName',
      type: FieldDataTypes.picklist,
      label: nameLabelMap?.get('counterpartyName') || 'Counterparty Name',
      options: counterpartyOptions || [],
      optionsKeyField: 'id',
      optionsNameField: 'name'
    },
    { name: 'counterpartyAddress', type: FieldDataTypes.input },

    {
      name: 'counterpartyReviewerName',
      type: FieldDataTypes.picklist,
      label: nameLabelMap?.get('counterpartyReviewerName') || 'Counterparty Reviewer Name',
      options: counterpartyOptions || [],
      optionsKeyField: 'id',
      optionsNameField: 'name'
    },
    { name: 'counterpartyReviewerEmail', type: FieldDataTypes.input },

    {
      name: 'counterpartySignerName',
      type: FieldDataTypes.picklist,
      label: nameLabelMap?.get('counterpartySignerName') || 'Counterparty Signer Name',
      options: counterpartyOptions || [],
      optionsKeyField: 'id',
      optionsNameField: 'name'
    },
    { name: 'counterpartySignerEmail', type: FieldDataTypes.input },
    { name: 'counterpartySignerTitle', type: FieldDataTypes.input },
    {
      name: 'counterpartyPaper',
      type: FieldDataTypes.checkbox,
      label: nameLabelMap?.get('counterpartyPaper') || 'Counterparty Paper'
    },
    {
      name: 'commodity',
      type: FieldDataTypes.picklist,
      label: nameLabelMap?.get('contract_commodity'),
      options: commodityOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName'
    },
    {
      name: 'department',
      type: FieldDataTypes.picklist,
      label: nameLabelMap?.get('contract_department'),
      options: departmentOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName'
    }
  ];

  if (!counterpartyOptions?.length && (contractType === 'NDA' || contractType === 'PC')) {
    // console.warn(No counterparty options provided for ${contractType} contract in getContractFieldsByType);
  }

  const mappedCols = cols.map((c) => ({
    ...c,
    hide:
      (contractType === 'NDA' || contractType === 'PC') &&
      currentStep === ContractInformationStep.CONTRACT_DETAILS &&
      ndaVisibleFields.includes(c.name)
        ? false
        : true,
    isEditable: currentStep === ContractInformationStep.CONTRACT_DETAILS,
    isViewable: true,
    rules: nonRequiredFields.includes(c.name) ? [] : [{ required: true }],
    label: c.label ? c.label : startCase(c.name.replaceAll('Id', '')),
    span: 12
  })) as IMetadata[];

  // Sort: required fields first, then non-required
  const sortedCols = mappedCols.sort((a, b) => {
    const aRequired = a.rules?.some((rule) => isRuleObject(rule) && rule.required === true) ? 1 : 0;
    const bRequired = b.rules?.some((rule) => isRuleObject(rule) && rule.required === true) ? 1 : 0;
    return bRequired - aRequired;
  });

  return sortedCols;
};

export const getContractStatusFields = (selectionMap: any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'cell',
      name: 'name',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      options: selectionMap?.[SelectionNames.Clm.Contract.status],
      optionsKeyField: 'displayName',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'color',
      type: FieldDataTypes.picklist,
      isEditable: true,
      isViewable: true,
      label: 'Color',
      options: [
        { key: 'red', value: 'Red' },
        { key: 'volcano', value: 'Volcano' },
        { key: 'orange', value: 'Orange' },
        { key: 'gold', value: 'Gold' },
        { key: 'yellow', value: 'Yellow' },
        { key: 'lime', value: 'Lime' },
        { key: 'green', value: 'Green' },
        { key: 'cyan', value: 'Cyan' },
        { key: 'blue', value: 'Blue' },
        { key: 'geekblue', value: 'Geek Blue' },
        { key: 'purple', value: 'Purple' },
        { key: 'magenta', value: 'Magenta' },
        { key: 'pink', value: 'Pink' },
        { key: 'gray', value: 'Gray' },
        { key: 'success', value: 'Success' },
        { key: 'processing', value: 'Processing' },
        { key: 'error', value: 'Error' },
        { key: 'warning', value: 'Warning' },
        { key: 'default', value: 'Default' }
      ],
      optionsKeyField: 'key',
      optionsNameField: 'value',
      span: 12
    }
  ];

  // Sort: required fields first, then non-required
  const sortedCols = cols.sort((a, b) => {
    const aRequired = a.rules?.some((rule) => isRuleObject(rule) && rule.required === true) ? 1 : 0;
    const bRequired = b.rules?.some((rule) => isRuleObject(rule) && rule.required === true) ? 1 : 0;
    return bRequired - aRequired;
  });

  // Log to verify sorting
  console.log(
    'getContractStatusFields sorted:',
    sortedCols.map((c) => ({
      name: c.name,
      required: c.rules?.some((rule) => isRuleObject(rule) && rule.required)
    }))
  );

  // eslint-disable-next-line
  return sortedCols;
};
