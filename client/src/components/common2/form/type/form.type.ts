/* eslint-disable no-unused-vars */
export enum FormItemType {
  TEXT = 'text',
  PASSWORD = 'password',
  NUMBER = 'number',
  TEXTAREA = 'textarea',
  PICK_LIST = 'select',
  PICK_LIST_MULTIPLE = 'select_multiple',
  DATE = 'date',
  TIME = 'time',
  CHECKBOX = 'checkbox',
  RADIO = 'radio',
  SWITCH = 'switch',
  SLIDER = 'slider',
  PHONE_NUMBER = 'phoneNumber',
  SEGMENT = 'segment',
  EMPTY = 'empty'
}

export const customFormItemKeys = [
  'componentProps',
  'span',
  'disabled',
  'placeholder',
  'options',
  'optionsKeyField',
  'optionsNameField'
] as const;
