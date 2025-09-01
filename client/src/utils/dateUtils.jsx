import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';

import { dateOptions, dateTimeOptions, MMDDYYYY_FORMAT } from '@/constants/app';

export const mapNormalDateToLocal = (date) => {
  const userLocale = navigator.language || 'en-US';
  return date !== 0 ? new Intl.DateTimeFormat(userLocale, dateOptions).format(date) : '-';
};

export const mapUnixDateToLocal = (date) => {
  return date !== 0 ? dayjs.unix(date).format(MMDDYYYY_FORMAT) : '-';
};

export const convertDateToReadableFormat = (date) => {
  const userLocale = navigator.language || 'en-US';
  return date !== 0 ? new Intl.DateTimeFormat(userLocale, dateOptions).format(date) : '-';
};

export const convertDateToReadableFormatWithTime = (date) => {
  const userLocale = navigator.language || 'en-US';
  return date !== 0 ? new Intl.DateTimeFormat(userLocale, dateTimeOptions).format(date) : '-';
};

// converting to unix timestamp
export const mapToUnixDate = (date) => {
  const dt = dayjs(date)?.format(`${MMDDYYYY_FORMAT} 00:00:00`);
  return dayjs(dt).valueOf();
};

// conveting human readable date
export const convertDateToRender = (date) => {
  const userLocale = navigator.language || 'en-US';
  return date !== null ? new Intl.DateTimeFormat(userLocale, dateOptions).format(date) : 'Invalid Date';
};

// conveting human readable date
export const convertDateToRenderWithTime = (date) => {
  const userLocale = navigator.language || 'en-US';
  return date !== null ? new Intl.DateTimeFormat(userLocale, dateTimeOptions).format(date) : 'Invalid Date';
};

// return the date format like "MM-DD-YYYY" or "DD-MM-YYYY" based on the user's locale
export const getDateFormatString = () => {
  const userLocale = navigator.language || 'en-US';
  const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
  const formatter = new Intl.DateTimeFormat(userLocale, options);
  const parts = formatter.formatToParts(new Date());

  const formatMap = {
    day: 'DD',
    month: 'MM',
    year: 'YYYY'
  };

  return parts
    .map((part) => formatMap[part.type] || part.value)
    .join('')
    .replace(/\//g, '-');
};

export const getDatePlusYears = (inputDate, addYrs = 1) => {
  // console.log('🚀 ~ getDatePlusYears ~ inputDate:', inputDate);
  try {
    const date = new Date(inputDate);
    if (isNaN(date.getTime())) throw new Error('Invalid date format');

    date.setFullYear(date.getFullYear() + addYrs);
    // Subtract one day
    // date.setDate(newDate.getDate() - 1);

    // console.log('🚀 ~ getDatePlusYears ~ date:', dayjs(new Date(date.getTime() + date.getTimezoneOffset() * 60000)));

    // GMT date
    return dayjs(new Date(date.getTime() + date.getTimezoneOffset() * 60000));
    // return dayjs(newDate);
  } catch (err) {
    console.error('Error:', err);
  }
};

export const getUtcTimestampInMS = (addYrs = 0, inputDate) => {
  dayjs.extend(utc);

  if (inputDate) {
    if (addYrs > 0) {
      return dayjs.utc(inputDate).add(addYrs, 'year').subtract(1, 'day').valueOf();
    } else {
      return dayjs(inputDate, 'YYYY-MM-DD').utc(true).valueOf();
    }
  } else {
    const now = dayjs.utc().valueOf();
    // console.log({now});
    return now;
  }
};
