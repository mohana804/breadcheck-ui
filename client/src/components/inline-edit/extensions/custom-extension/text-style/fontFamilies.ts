export const FONT_FAMILIES = [
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, sans-serif' },
  { label: 'Times New Roman', value: '"Times New Roman", serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Courier New', value: '"Courier New", monospace' },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
  { label: 'Trebuchet MS', value: '"Trebuchet MS", sans-serif' },
  { label: 'Comic Sans MS', value: '"Comic Sans MS", cursive' },
  { label: 'Impact', value: 'Impact, sans-serif' },
  { label: 'Palatino', value: 'Palatino, serif' },
  { label: 'Garamond', value: 'Garamond, serif' },
  { label: 'Bookman', value: 'Bookman, serif' },
  { label: 'Arial Black', value: '"Arial Black", sans-serif' },
  { label: 'Tahoma', value: 'Tahoma, sans-serif' },
  { label: 'Lucida Console', value: '"Lucida Console", monospace' },
  { label: 'Reddit Sans', value: '"Reddit Sans", sans-serif' }, // Current font
  { label: 'Roboto', value: 'Roboto, sans-serif' },
  { label: 'Open Sans', value: '"Open Sans", sans-serif' },
  { label: 'Lato', value: 'Lato, sans-serif' },
  { label: 'Montserrat', value: 'Montserrat, sans-serif' },
  { label: 'Poppins', value: 'Poppins, sans-serif' }
];

export const DEFAULT_FONT_FAMILY = 'Reddit Sans';

export const getFontFamilyByValue = (value: string) => {
  return FONT_FAMILIES.find((font) => font.value === value)?.label || DEFAULT_FONT_FAMILY;
};

export const getFontFamilyByLabel = (label: string) => {
  return FONT_FAMILIES.find((font) => font.label === label)?.value || '"Reddit Sans", sans-serif';
};

export const getFontFamilyOptions = () => {
  return FONT_FAMILIES.map((font) => ({
    label: font.label,
    value: font.label
  }));
};
