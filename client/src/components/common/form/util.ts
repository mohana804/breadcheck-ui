import dayjs, { Dayjs, isDayjs } from 'dayjs';

export const dateFields = [
  'createdAt',
  'updatedAt',
  'startDate',
  'endDate',
  'amendmentEffectiveDate',
  'activatedDate',
  'createdDate',
  'lastModifiedDate',
  'companySignedDate',
  'contractStartDate',
  'contractEndDate',
  'customerSignedDate',
  'effectiveDate',
  'expirationDate'
];

const isValidDayjs = (value: any): value is Dayjs => {
  return isDayjs(value) && value.isValid();
};

export const formatCorrectFormValues = (values: Record<string, any>) => {
  const result: Record<string, any> = {};

  for (const key in values) {
    if (Object.prototype.hasOwnProperty.call(values, key)) {
      const value = values[key];

      if (value === '') {
        result[key] = null;
      } else if (dateFields.includes(key)) {
        if (value == null) {
          result[key] = null;
        } else if (isValidDayjs(value)) {
          result[key] = value;
        } else if (typeof value === 'string' || typeof value === 'number') {
          if (value === 0 || Number.isNaN(value) || !Number.isFinite(value)) {
            result[key] = null;
          } else {
            const parsed = dayjs(value);
            result[key] = parsed.isValid() ? parsed : null;
          }
        } else {
          result[key] = null;
        }
      } else {
        result[key] = value;
      }
    }
  }

  return result;
};
