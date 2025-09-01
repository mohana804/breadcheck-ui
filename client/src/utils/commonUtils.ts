import { filter, isString, words } from 'lodash';
import keyBy from 'lodash-es/keyBy';
import map from 'lodash-es/map';

import { GraphNodeData } from '@/types/graph';

export const convertStringToLowerCaseAndJoin = (textString: string) => {
  return textString.toLowerCase().split(' ').join('');
};

//Converting arrays to objects based on unique field for the store
export const mapRowsResponseForStore = function (rows: any[], fieldName: string) {
  return keyBy(rows, fieldName);
};

export const mapRowsResponseForGrid = function (rowsObject: any) {
  return map(rowsObject, (row) => row);
};

export const getParsedDate = (date: Date | string | number) => {
  return Math.floor(new Date(date).getTime() / 1000);
};

export const getReadableText = (data: string) => {
  return data ? data.replace(/([A-Z])/g, ' $1')?.trim() : '';
};

export const mapConfigRules = (data: any) => {
  return map(data, (row) => {
    // key is required in conditions for table display
    return { ...row, matchConditions: mapConfigRuleConditions(row?.matchConditions) };
  });
};

export const mapConfigRuleConditions = (matchConditions: any[]) => {
  return map(matchConditions, (condition) => {
    return { ...condition, key: condition?.conditionKey };
  });
};

export const getDirtyFormFields = (form: any) => {
  return Object.keys(form.getFieldsValue()).filter((el) => form.isFieldTouched(el));
};

export const classifyFileType = (mimeType: string) => {
  // Define MIME types for classification
  const docTypes = ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

  const excelTypes: { [key: string]: string } = {
    'text/csv': 'csv',
    'application/vnd.ms-excel': 'xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'application/vnd.ms-excel.sheet.macroEnabled.12': 'xlsm',
    'application/vnd.ms-excel.sheet.binary.macroEnabled.12': 'xlsb'
  };

  const pdfType = 'application/pdf';

  const specificImageTypes: { [key: string]: string } = {
    'image/jpeg': 'jpeg',
    'image/gif': 'gif'
  };
  const imageTypes = ['image/png', 'image/bmp', 'image/webp', 'image/tiff', 'image/svg+xml'];

  // Check the file type and return corresponding classification
  if (docTypes.includes(mimeType)) {
    return 'docx';
  } else if (excelTypes[mimeType]) {
    return excelTypes[mimeType];
  } else if (mimeType === pdfType) {
    return 'pdf';
  } else if (specificImageTypes[mimeType]) {
    return specificImageTypes[mimeType];
  } else if (imageTypes.includes(mimeType)) {
    return 'image';
  } else {
    return mimeType; // For unsupported types
  }
};

export const calculateRelativeTime = (date: Date): string => {
  const now = new Date();

  // Check if the dates are on the same day
  const isSameDay =
    now.getDate() === date.getDate() && now.getMonth() === date.getMonth() && now.getFullYear() === date.getFullYear();

  if (isSameDay) {
    return 'Today';
  }

  // If not the same day, calculate the duration
  const millisecondsDiff = Math.abs(now.getTime() - date.getTime());
  const secondsDiff = Math.floor(millisecondsDiff / 1000);
  const minutesDiff = Math.floor(secondsDiff / 60);
  const hoursDiff = Math.floor(minutesDiff / 60);
  const daysDiff = Math.floor(hoursDiff / 24);
  const monthsDiff = Math.floor(daysDiff / 30);
  const yearsDiff = Math.floor(monthsDiff / 12);

  if (yearsDiff > 0) {
    return `${yearsDiff} years ago`;
  } else if (monthsDiff > 0) {
    return `${monthsDiff} months ago`;
  } else if (daysDiff > 0) {
    return `${daysDiff} days ago`;
  } else if (hoursDiff > 0) {
    return `${hoursDiff} hours ago`;
  } else if (minutesDiff > 0) {
    return `${minutesDiff} minutes ago`;
  } else if (secondsDiff > 0) {
    return `${secondsDiff} seconds ago`;
  } else if (secondsDiff === 0) {
    return `now`;
  } else return date.toLocaleDateString();
};

export const calculateDifferenceTime = (startTime: Date, endTime: Date): string => {
  const millisecondsDiff = Math.abs(endTime.getTime() - startTime.getTime());
  const secondsDiff = Math.floor(millisecondsDiff / 1000);
  const minutesDiff = Math.floor(secondsDiff / 60);
  const hoursDiff = Math.floor(minutesDiff / 60);
  const daysDiff = Math.floor(hoursDiff / 24);
  const monthsDiff = Math.floor(daysDiff / 30);
  const yearsDiff = Math.floor(monthsDiff / 12);

  if (yearsDiff > 0) {
    return `${yearsDiff} years`;
  } else if (monthsDiff > 0) {
    return `${monthsDiff} months`;
  } else if (daysDiff > 0) {
    return `${daysDiff} days`;
  } else if (hoursDiff > 0) {
    return `${hoursDiff} hours`;
  } else if (minutesDiff > 0) {
    return `${minutesDiff} mins`;
  } else if (secondsDiff >= 0) {
    return `${secondsDiff} secs`;
  }
  return endTime.toLocaleDateString();
};

// const calculateDurationValue = (duration: string): number => {
//   const match = duration.match(/^(\d+)\s*(\w+)\s+ago$/i); // Extract numerical value from string
//   let value = 0;

//   if (match) {
//     value = parseInt(match[1]); // Convert to integer

//     switch (match[2]) {
//       case 'years':
//         value *= 1000000;
//         break;
//       case 'months':
//         value *= 100000;
//         break;
//       case 'days':
//         value *= 10000;
//         break;
//       case 'hours':
//         value *= 1000;
//         break;
//       case 'minutes':
//         value *= 100;
//         break;
//       case 'seconds':
//         value *= 10;
//         break;
//       default:
//         value *= 1; // For 'Today' or any other unknown durations
//         break;
//     }

//     return value;
//   }
//   return 0;
// };

export const formatDateAndTime = (date: Date, includeTime: boolean = false): string => {
  const month = date.toLocaleString('en-US', { month: 'short' });
  const day = date.getDate();
  const year = date.getFullYear();

  const hours = date.getHours();
  const minutes = date.getMinutes();

  const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;

  const formattedDate = `${month} ${day}, ${year} ${includeTime ? formattedTime : ''}`;

  return formattedDate;
};

const formatDurationValue = (date: Date): number => {
  const now = new Date();
  return Math.abs(now.getTime() - date.getTime());
};

interface GroupedItem<T> {
  duration: string;
  items: T[];
}

export const groupItemsByRelativeTime = <T>(items: T[], fieldName: keyof T): GroupedItem<T>[] => {
  const groups: { [key: string]: T[] } = {};

  items.forEach((item) => {
    const relativeTime = formatDateAndTime(new Date(item[fieldName] as any));

    if (groups[relativeTime]) {
      groups[relativeTime].push(item);
    } else {
      groups[relativeTime] = [item];
    }
  });

  const groupedItems: GroupedItem<T>[] = Object.keys(groups).map((duration) => ({
    duration,
    items: groups[duration]
  }));

  // Sort grouped items by duration
  // groupedItems.sort((a, b) => {
  //   const durationValueA = calculateDurationValue(a.duration);
  //   const durationValueB = calculateDurationValue(b.duration);
  //   return durationValueA - durationValueB; // Sort descending
  // });
  groupedItems.sort((a, b) => {
    const dateA = new Date(a.items[0][fieldName] as any);
    const dateB = new Date(b.items[0][fieldName] as any);
    return formatDurationValue(dateA) - formatDurationValue(dateB);
  });

  return groupedItems;
};

export const formatFileSize = (bytes: number, decimals?: number): string => {
  // console.log('bytes', bytes);
  if (bytes === 0) return '';

  const k = 1024;
  const dm = decimals && decimals < 0 ? 0 : 2;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const camelCaseToTitleChange = (text: string) => {
  if (text.length) {
    const result = text.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
};

export const titleCaseToCamelCase = (value: string) => {
  if (value) {
    return value.toLowerCase().replace(/\s+(.)/g, function (match, group1) {
      return group1.toUpperCase();
    });
  }
  return value;
};

export const removeIdCharacterInLabel = (label: string | undefined) => {
  if (!isString(label)) return;
  return label.endsWith('Id') ? label.slice(0, -2).trim() : label;
};

export const mapCategoryTree = (data: any, level = 1) => {
  const type = data.type as string;

  const children = [
    ...(data?.children || []),
    ...(filter(data?.child, (item: any) => !data?.children?.some((c: any) => c.id === item.id)) || [])
  ];

  const tree: GraphNodeData = {
    name: data.title || data.name || data.data?.name,
    data: data,
    attributes: { level, entity: data.data?.type || type.toLowerCase(), id: data.data?.id || data.id },
    children:
      type === 'Product'
        ? []
        : [
            ...filter(children, (child: any) => child.type && data.data).map((child: any) =>
              mapCategoryTree(child, level < 3 ? level + 1 : level)
            )
          ]
  };

  return tree;
};

export const getInitialsString = (str: string) => {
  return map(words(str), (word) => word[0].toUpperCase()).join('');
};

export const addSpacesString = (str: string) => {
  return str.split(/(?=[A-Z])/).join(' ');
};
