export const FieldDataTypes = {
  cascader: 'cascader',
  checkbox: 'checkbox',
  checkbox_c: 'CHECKBOX',
  date: 'date',
  datetime: 'datetime',
  datetime_c: 'DATETIME',
  file: 'file',
  image: 'image',
  input: 'input',
  inputNumber: 'inputNumber',
  number: 'number',
  password: 'password',
  autoComplete: 'autoComplete',
  picklist: 'picklist',
  picklist_c: 'PICKLIST',
  picklistKey: 'picklistKey',
  picklistOneKey: 'picklistOneKey',
  picklistTag: 'picklistTag',
  radio: 'radio',
  tag: 'tag',
  text: 'text',
  text_c: 'TEXT',
  textArea: 'textArea',
  time: 'time',
  empty: 'empty',
  timeRange: 'timeRange',
  phoneNumber: 'phoneNumber',
  dragger: 'dragger',
  switch: 'switch',
  segment: 'segment',
  color: 'color'
} as const;

export const FieldTypes = {
  custom: 'custom',
  standard: 'standard'
} as const;

export const LabelNames = {
  offer_quote: 'Quote'
} as const;

export const FormItemNames = {
  Setup: {
    PriceListItem: {
      adjustmentType: 'adjustmentType',
      billingFrequency: 'billingFrequency',
      billingPreference: 'billingPreference',
      billingRule: 'billingRule',
      rateMatrixEnabled: 'rateMatrixEnabled',
      priceMethod: 'priceMethod',
      priceType: 'priceType',
      priceUOM: 'priceUOM',
      rampType: 'rampType',
      sellingFrequency: 'sellingFrequency'
    }
  }
} as const;

export const master_sheet_name = 'master';

export const AttributeConstants = {
  types: {
    checkbox: 'attribute_type_checkbox',
    datetime: 'attribute_type_datetime',
    number: 'attribute_type_number',
    picklist: 'attribute_type_picklist',
    text: 'attribute_type_text'
  },
  values: {
    datetime: 'datetime'
  }
} as const;

export const MMDDYYYY_FORMAT = 'MM/DD/YYYY';

export const dateOptions = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
};

export const dateTimeOptions = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true
};

export const MatrixConstants = {
  dimension: {
    discrete: 'discrete',
    price: 'price',
    discreteRange: 'discreteRange',
    discreteVolume: 'discreteVolume',
    range: 'range',
    volume: 'volume',
    volRangeEligibleField: 'vrEligibleField',
    volRangeEligibleFieldType: 'vrEligibleFieldType'
  }
} as const;

export const themeTypes = [
  { key: 'light', value: 'Light Theme' },
  { key: 'dark', value: 'Dark Theme' }
];

export const RANGE = 'Range';
export const DISCRETE = 'Discrete';
export const DISCRETE_RANGE = 'Discrete + Range';
export const FORM_SEPARATOR = '##-#';
export const MIN = 'Min';
export const MAX = 'Max';
export const ATTRIBUTE_OBJ = 'Attribute';
export const VR_ELIGIBLE_FIELD = 'vrEligibleField';
export const VR_ELIGIBLE_FIELD_TYPE = 'vrEligibleFieldType';
export const AMOUNT = 'Amount';
export const DISCOUNT = 'Discount';
export const MARKUP = 'Markup';
export const LIST_BASE_PRICE = 'List Price';
export const LIST_BASE_PRICE_KEY = 'listPrice';
export const PERCENTAGE = 'Percentage';

export const DIMENSION = 'Dimension';

export const approval_status = {
  auto_approved: 'auto_approved',
  approved: 'approved',
  draft: 'draft',
  pending: 'pending',
  rejected: 'rejected'
};

export const AdjustmentType = {
  pricePoint: 'PricePoint',
  recipe: 'Recipe',
  discountPercentage: 'discount_percentage'
};

export const HTTP_STAUTS_CODES = {
  BADREQUEST: 400,
  FAILURE: 500,
  SUCCESS: 200,
  INSUFFICIENT_ACCESS: 403,
  NOT_FOUND: 404
};

export const JobStatus = {
  IN_PROGRESS: 'IN_PROGRESS',
  DATASET_PROCESSING: 'DATASET_PROCESSING',
  DATASET_LOADED: 'DATASET_LOADED',
  PERSISTED: 'PERSISTED',
  TRANSFORMATION_COMPLETED: 'TRANSFORMATION_COMPLETED'
};

export const AppDefaults = {
  Roles: ['Default User Role', 'Super Administrator Role'],
  Policies: ['STANDARD USER POLICY', 'SUPER ADMIN POLICY']
};
