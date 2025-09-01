import { filter } from 'lodash';

import { renderCurrencyValue } from '@/components/common/DetailRenderer'; // Added import for renderCurrencyValue
import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { commonColumns, getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';
import { formatCurrency } from '@/utils/currency';

export const getRevEntitlementMetadata = ({
  accountOptions = [],
  contractOptions = [],
  opportunityOptions = [],
  entityDef,
  ownerOptions = [],
  profileOptions,
  selectionMap,
  tagOptions = [],
  token // Added token parameter for renderCurrencyValue
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const currencyOptions = selectionMap?.[SelectionNames.Crm.currency];
  const statusOptions = selectionMap?.[SelectionNames.Qsmart.plan_status];
  const pmtTermOptions = selectionMap?.[SelectionNames.Cpq.Quote.payment_term];

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 220,
      pinned: 'left',
      rules: [{ required: true }],
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      name: 'subscriberId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriberId'),
      span: 12
    },
    {
      name: 'subscriberName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriberName'),
      span: 12
    },
    {
      name: 'subscriptionPreferenceId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriptionPreferenceId'),
      span: 12
    },
    {
      name: 'subscriptionPreferenceName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('subscriptionPreferenceName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('accountId'),
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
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
      entityType: CrmType.accounts,
      relatedEntityType: CrmType.accounts,
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('contractId'),
      options: contractOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('contractName'),
      minWidth: 260,
      relatedEntityType: 'contract',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('opportunityId'),
      options: opportunityOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      relatedEntityType: CrmType.opportunities,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('opportunityName'),
      minWidth: 200,
      relatedEntityType: CrmType.opportunities,
      span: 12
    },
    // {
    //   cellClass: "cell",
    //   name: "currencyId",
    //   type: FieldDataTypes.input,
    //   hide: true,
    //   isEditable: true,
    //   isRequired: false,
    //   isViewable: true,
    //   label: nameLabelMap?.get("subscriberId"),
    //   span: 12
    // },
    {
      cellClass: 'cell',
      name: 'currencyIsoCode',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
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
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: '',
      span: 12,
      tagColor: 'gold'
    },
    {
      cellClass: 'cell',
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('isLatest'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'coTermed',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('coTermed'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'autorenewal',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('autorenewal'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'renewalInitiationterm',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('renewalInitiationterm'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'renewalInitiationType',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('renewalInitiationType'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'activationRule',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: false,
      label: nameLabelMap?.get('activationRule'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'activationDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('activationDate'),
      minWidth: 120,
      span: 12,
      tagColor: 'blue'
    },
    {
      cellClass: 'cell',
      name: 'trailActivationRule',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('trailActivationRule'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('startDate'),
      minWidth: 100,
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('endDate'),
      minWidth: 100,
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'contractNumber',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: nameLabelMap?.get('contractNumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'profileId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: 'Price Profile',
      options: filter(profileOptions, (e) => e?.type !== 'cost'),
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'profileName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: 'Price Profile',
      minWidth: 100,
      pathToObject: RouteNames.Setup.priceProfile,
      relatedEntityId: 'profileId',
      relatedEntityType: 'profile',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'costProfileId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: 'Cost Profile',
      options: filter(profileOptions, (e) => e?.type == 'cost'),
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'costProfileName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: 'Cost Profile',
      minWidth: 100,
      pathToObject: RouteNames.Setup.priceProfile,
      relatedEntityId: 'costProfileId',
      relatedEntityType: 'profile',
      span: 12
    },
    {
      cellClass: 'cell web-cell',
      name: 'quoteNumber',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('quoteNumber'),
      minWidth: 120,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isMultiDimension',
      type: FieldDataTypes.checkbox,
      hide: false,
      isEditable: false,
      isViewable: false,
      label: 'Multi-Dimension',
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'clonedFromName',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: false,
      isRelatedEntity: true,
      pathToObject: RouteNames.Cpq.quote,
      relatedEntityId: 'clonedFrom',
      relatedEntityType: 'quote',
      label: 'Cloned From',
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'productConfigurationId',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('productConfigurationId'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quoteVersion',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('quoteVersion'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalAmount',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: true,
      isCurrencyFormat: true,
      label: nameLabelMap?.get('totalAmount'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalContractValue',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: true, // Changed from false to true
      isCurrencyFormat: true,
      label: nameLabelMap?.get('totalContractValue'),
      span: 12,
      cellRenderer: (params: any) => {
        const value = params.value ?? 0;
        const currencyCode = params.data?.currencyIsoCode ?? 'USD'; // Fallback to 'USD' if currencyIsoCode is not available
        if (!token) {
          console.warn('Token is not provided for renderCurrencyValue in totalContractValue cellRenderer');
          return <span>{formatCurrency(value, currencyCode)}</span>;
        }
        return renderCurrencyValue(value, currencyCode, token);
      }
    },
    {
      cellClass: 'cell',
      name: 'expirationDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('expirationDate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'expirationDays',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('expirationDays'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'paymentTerm',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('paymentTerm'),
      options: pmtTermOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: '',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'monthlyRecurringRevenue',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: true,
      isCurrencyFormat: true,
      label: nameLabelMap?.get('monthlyRecurringRevenue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'annualContractValue',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isViewable: false,
      isCurrencyFormat: true,
      label: nameLabelMap?.get('annualContractValue'),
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
      options: ownerOptions,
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
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('description'),
      span: 24
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};

export const getRevEntitlementPrefMetadata = ({
  accountOptions = [],
  contractOptions = [],
  opportunityOptions = [],
  entityDef,
  ownerOptions = [],
  selectionMap,
  tagOptions = []
}: any) => {
  const nameLabelMap = getFieldNameToLabelMap(entityDef);
  const currencyOptions = selectionMap?.[SelectionNames.Crm.currency];

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('name'),
      minWidth: 220,
      pinned: 'left',
      span: 12
    },
    {
      name: 'subscriberId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriberId'),
      span: 12
    },
    {
      name: 'subscriberName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('subscriberName'),
      span: 12
    },
    {
      name: 'subscriptionPreferenceId',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('subscriptionPreferenceId'),
      span: 12
    },
    {
      name: 'subscriptionPreferenceName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('subscriptionPreferenceName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('accountId'),
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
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
      minWidth: 150,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('opportunityId'),
      options: opportunityOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      relatedEntityType: CrmType.opportunities,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('opportunityName'),
      minWidth: 200,
      relatedEntityType: CrmType.opportunities,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractId',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('contractId'),
      options: contractOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: true,
      label: nameLabelMap?.get('contractName'),
      minWidth: 260,
      relatedEntityType: 'contract',
      span: 12
    },
    // {
    //   cellClass: "cell",
    //   name: "currencyId",
    //   type: FieldDataTypes.input,
    //   hide: true,
    //   isEditable: true,
    //   isRequired: false,
    //   isViewable: true,
    //   label: nameLabelMap?.get("subscriberId"),
    //   span: 12
    // },
    {
      cellClass: 'cell',
      name: 'currencyIsoCode',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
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
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('status'),
      options: [],
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      selectionObjectName: '',
      span: 12,
      tagColor: 'gold'
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: true }],
      isViewable: true,
      label: nameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: nameLabelMap?.get('isLatest'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'coTermed',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('coTermed'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'autorenewal',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('autorenewal'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'renewalInitiationterm',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('renewalInitiationterm'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'renewalInitiationType',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('renewalInitiationType'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'activationRule',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      // rules: [{ required: true }],
      isViewable: false,
      label: nameLabelMap?.get('activationRule'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'activationDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: nameLabelMap?.get('activationDate'),
      minWidth: 120,
      span: 12,
      tagColor: 'blue'
    },
    {
      cellClass: 'cell',
      name: 'trailActivationRule',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: false,
      label: nameLabelMap?.get('trailActivationRule'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('startDate'),
      minWidth: 100,
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('endDate'),
      minWidth: 100,
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'contractNumber',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      isRelatedEntity: true,
      isViewable: false,
      label: nameLabelMap?.get('contractNumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.tag,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: nameLabelMap?.get('tags'),
      options: tagOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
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
      options: ownerOptions,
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
      span: 12
    }
  ];
  return [...cols, ...commonColumns];
};
