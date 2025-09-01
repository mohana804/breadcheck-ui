import { FieldDataTypes } from '@/constants/app';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { SelectionNames } from '@/constants/selection';
import { IMetadata } from '@/types/common';

export const getEntitlementMetadata = (): IMetadata[] => {
  return [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Name',
      minWidth: 150,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'accountName',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Account Name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startDate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Start Date',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'endDate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'End Date',
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'activationDate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Activation Date',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'nextBillingDate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: true,
      label: 'Next Billing Date',
      span: 12,
      tagColor: 'blue'
    },
    {
      cellClass: 'cell',
      name: 'renewalDate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: false,
      isViewableOnModal: true,
      label: 'Renewal Date',
      span: 12,
      tagColor: 'blue'
    },
    {
      cellClass: 'cell',
      name: 'totalAmount',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      isCurrencyFormat: true,
      label: 'Total Amount',
      span: 12,
      tagColor: 'greens'
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Status',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Contract Name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractNumber',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Contract Number',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'currencyIsoCode',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Currency',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityName',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Opportunity Name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'activationRule',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: 'Activation Rule',
      span: 12
    }
    // {
    //   cellClass: 'cell',
    //   name: 'onHold',
    //   type: FieldDataTypes.checkbox,
    //   hide: true,
    //   isEditable: true,
    //   isViewable: true,
    //   label: 'On Hold',
    //   span: 12
    // },
    // {
    //   cellClass: 'cell',
    //   name: 'totalOneTimeChanges',
    //   type: FieldDataTypes.input,
    //   hide: true,
    //   isEditable: true,
    //   isViewable: true,
    //   isCurrencyFormat: true,
    //   label: 'Total One Time Changes',
    //   span: 12
    // },
    // {
    //   cellClass: 'cell',
    //   name: 'totalRecurringChanges',
    //   type: FieldDataTypes.input,
    //   hide: true,
    //   isEditable: true,
    //   isViewable: true,
    //   isCurrencyFormat: true,
    //   label: 'Total Recurring Changes',
    //   span: 12
    // }
  ];
};

export const getPlansMetadata = (): IMetadata[] => {
  return [
    {
      cellClass: 'name-cell',
      name: 'scope',
      type: FieldDataTypes.input,
      hide: true,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Scope',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startdate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Start Date',
      minWidth: 150,
      pinned: 'left',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'enddate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'End Date',
      minWidth: 150,
      pinned: 'left',
      span: 12,
      tagColor: 'red'
    },
    // {
    //   cellClass: 'name-cell',
    //   name: 'billingfrequency',
    //   type: FieldDataTypes.input,
    //   hide: false,
    //   canFilter: true,
    //   isEditable: true,
    //   rules: [{ required: true }],
    //   isViewable: true,
    //   label: 'Billing Frequency',
    //   span: 12
    // },
    {
      cellClass: 'name-cell',
      name: 'sellingfrequency',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Selling Frequency',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'sellingterm',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Selling Term',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'freemonths',
      type: FieldDataTypes.input,
      hide: true,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Free Months',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'trialperiod',
      type: FieldDataTypes.input,
      hide: true,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Trial Period',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'trailfrequency',
      type: FieldDataTypes.input,
      hide: true,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Trial Frequency',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'totalsubscriptionvalue',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Total Subscription Value',
      isCurrencyFormat: true,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'netunitprice',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Net Unit Price',
      isCurrencyFormat: true,
      span: 12
    }
  ];
};

export const getBillingSchedulesMetadata = (): IMetadata[] => {
  return [
    {
      cellClass: 'cell',
      name: 'name',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Name',
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billingperiodstart',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Billing Period Start',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billingperiodend',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Billing Period End',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalamountdue',
      type: FieldDataTypes.text,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isCurrencyFormat: true,
      isViewableOnModal: true,
      label: 'Total Amount',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'name-cell',
      name: 'billingfrequency',
      type: FieldDataTypes.input,
      hide: true,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Billing Frequency',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'readyforinvoicedate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Ready for Invoice Date',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'invoicecreateddate',
      type: FieldDataTypes.date,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Invoice Creation Date',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Status',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdby',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: false,
      label: 'Created By',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createddate',
      type: FieldDataTypes.date,
      hide: true,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Created Date',
      span: 12,
      tagColor: 'green'
    }
  ];
};

export const getBillingPreferencesMetadata = ({ selectionMap }: any): IMetadata[] => {
  const scopeOptions = [
    { displayName: 'Organization', selectValue: 'Organization' },
    { displayName: 'Account', selectValue: 'Account' },
    { displayName: 'Quote', selectValue: 'Quote' },
    { displayName: 'Contract', selectValue: 'Contract' },
    { displayName: 'Revenue Entitlement', selectValue: 'RevenueEntitlement' }
  ];

  const billingFreOptions = selectionMap?.[SelectionNames.Billing.interval];

  const prorationMethodOptions = [
    { displayName: 'Separate Period', selectValue: 'Separate Period' },
    { displayName: 'Combine with First Period', selectValue: 'Combime with FIrst Period' },
    { displayName: 'Spread over Remaining Period', selectValue: 'Spread over Remaining Period' },
    { displayName: 'Extend Period', selectValue: 'Extend Period' },
    { displayName: 'Charge Full', selectValue: 'Charge Full' }
  ];

  //selectionMap?.[SelectionNames.Billing.overageHandling];
  const overageHandlingOptions = [
    { displayName: 'Add to Next Invoice', selectValue: 'Add to Next Invoice' },
    { displayName: 'Separate Invoice', selectValue: 'Separate Invoice' }
  ];

  const daysOfMonth = Array.from({ length: 31 }, (_, i) => ({
    selectValue: i + 1,
    displayName: `${i + 1}`
  }));

  return [
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      label: 'Name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billingEnabled',
      type: FieldDataTypes.switch,
      hide: true,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Billing Enabled',
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'scope',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isDisabled: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Scope',
      options: scopeOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billingFrequency',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Billing Frequency',
      options: billingFreOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    // {
    //   cellClass: 'cell',
    //   name: 'billingCycleStartDay',
    //   type: FieldDataTypes.picklist,
    //   hide: false,
    //   canFilter: true,
    //   isEditable: true,
    //   isViewable: true,
    //   isViewableOnModal: true,
    //   label: 'Billing Cycle Start Day',
    //   options: daysOfMonth,
    //   optionsKeyField: 'selectValue',
    //   optionsNameField: 'displayName',
    //   disableSortOptions: true,
    //   span: 12,
    //   tagColor: 'green'
    // },
    {
      cellClass: 'cell',
      name: 'billingRule',
      type: FieldDataTypes.textArea,
      rows: 3,
      hide: true,
      canFilter: true,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Billing Rule',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billingDayOfMonth',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      options: daysOfMonth,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      disableSortOptions: true,
      isViewableOnModal: true,
      label: 'Billing Day of Month',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'invoiceDayOfMonth',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Invoice Day of Month',
      options: daysOfMonth,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      disableSortOptions: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'prorationApplicable',
      type: FieldDataTypes.switch,
      hide: true,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Proration Applicable',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'prorationMethod',
      type: FieldDataTypes.picklist,
      hide: true,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Proration Method',
      options: prorationMethodOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'overageHandling',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Overage Handling',
      options: overageHandlingOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isDefault',
      type: FieldDataTypes.switch,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Is Default',
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'Is Active',
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'isLatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'Is Latest',
      span: 6
    },
    {
      cellClass: 'cell',
      name: 'createdBy',
      type: FieldDataTypes.input,
      hide: true,
      canFilter: true,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Created By',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'createdDate',
      type: FieldDataTypes.date,
      hide: true,
      canFilter: true,
      isEditable: false,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Created Date',
      span: 12,
      tagColor: 'green'
    }
  ];
};

export const getTaxInvoicesMetadata = (): IMetadata[] => {
  const daysOfMonth = Array.from({ length: 31 }, (_, i) => ({
    selectValue: i + 1,
    displayName: `${i + 1}`
  }));

  const taxMethodOptions = [
    { displayName: 'Fixed percentage', selectValue: 'Fixed percentage' },
    { displayName: 'Tax engine API', selectValue: 'Tax engine API' }
  ];

  return [
    {
      cellClass: 'name-cell',
      name: 'invoicePrefix',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Invoice Prefix',
      minWidth: 210,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'invoiceDayOfMonth',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Invoice Day of Month',
      options: daysOfMonth,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      disableSortOptions: true,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'taxMethod',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      options: taxMethodOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      label: 'Tax Method',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'taxPercentage',
      type: FieldDataTypes.input,
      hide: true,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Tax Percentage',
      span: 12
    }
  ];
};

export const getInvoiceHeaderMetadata = (): IMetadata[] => {
  return [
    {
      cellClass: 'name-cell',
      name: 'invoicenumber',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Invoice Number',
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ponumber',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'PO Number',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'currencyisocode',
      type: FieldDataTypes.picklist,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Currency Code',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountname',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Account',
      isRelatedEntity: true,
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'accountid',
      relatedEntityType: CrmType.accounts,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'address',
      type: FieldDataTypes.input,
      hide: true,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Account Address',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'legalentityname',
      type: FieldDataTypes.input,
      hide: true,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Legal Entity Name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'subtotal',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isCurrencyFormat: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Sub Total',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tax',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Tax(%)',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'nettotal',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      isCurrencyFormat: true,
      label: 'Net Total',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'paymentterm',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Payment Term',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'expirationdate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Payment Due Date',
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Status',
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'createdby',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'Created By',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createddate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Created Date',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'taxstatus',
      type: FieldDataTypes.input,
      hide: true,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Tax Status',
      span: 12
    }
  ];
};

export const getInvoiceLineItemMetadata = (): IMetadata[] => {
  return [
    {
      cellClass: 'name-cell',
      name: 'productname',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: 'Product Name',
      minWidth: 210,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'startdate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Start Date',
      span: 12,
      tagColor: 'green'
    },
    {
      cellClass: 'cell',
      name: 'enddate',
      type: FieldDataTypes.date,
      hide: false,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'End Date',
      span: 12,
      tagColor: 'red'
    },
    {
      cellClass: 'cell',
      name: 'quantity',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Quantity',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billedamount',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      isCurrencyFormat: true,
      label: 'Billed Amount',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tax',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: 'Tax(%)',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'taxedamount',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isCurrencyFormat: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Taxed Amount',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalamount',
      type: FieldDataTypes.input,
      hide: false,
      canFilter: true,
      isEditable: true,
      rules: [{ required: true }],
      isCurrencyFormat: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Total Billed Amount',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdby',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: 'Created By',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createddate',
      type: FieldDataTypes.date,
      hide: true,
      canFilter: true,
      isEditable: true,
      isViewable: true,
      isViewableOnModal: true,
      label: 'Created Date',
      span: 12,
      tagColor: 'green'
    }
  ];
};
