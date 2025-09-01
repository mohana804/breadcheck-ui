import { useCallback } from 'react';

import dayjs from 'dayjs';

export const useSyncContractFields = () => {
  const handleSubmitWithFields = useCallback(
    //eslint-disable-next-line
    async (html: string, upsertContract: (payload: any) => Promise<any>, contractData: any) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const result: Record<string, string | number | null | (string | number | null)[]> = {};
      const processedKeys = new Set<string>();

      const allEls = doc.querySelectorAll('[class*="contract-field-insert-"]');

      allEls.forEach((el) => {
        const className = Array.from(el.classList).find((cls) => cls.startsWith('contract-field-insert-'));
        if (className) {
          const key = className.replace('contract-field-insert-', '');

          if (!processedKeys.has(key)) {
            processedKeys.add(key);

            let value: string | number | null = el.textContent || '';

            if (
              key === 'contractStartDate' ||
              key === 'contractEndDate' ||
              key === 'effectiveDate' ||
              key === 'expirationDate'
            ) {
              if (typeof value === 'string' && value.trim()) {
                let dateValue;
                if (/^\d{1,2}\/\d{1,2}\/\d{2}$/.test(value.trim())) {
                  dateValue = dayjs(value.trim(), 'MM/DD/YY');
                } else if (/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
                  dateValue = dayjs(value.trim(), 'YYYY-MM-DD');
                } else {
                  dateValue = dayjs(value.trim());
                }

                if (dateValue.isValid()) {
                  value = dateValue.valueOf();
                }
              }
            }
            if (key === 'netContractValue' || key === 'totalContractValue') {
              if (typeof value === 'string') {
                const num = Number(value.replace(/,/g, '').trim());
                value = !isNaN(num) ? num : null;
              }
            }

            result[key] = value;
          }
        }
      });

      const payload = { ...contractData, ...result };

      try {
        const response: any = await upsertContract(payload);

        allEls.forEach((el) => {
          Array.from(el.classList).forEach((cls) => {
            if (cls.startsWith('contract-field-insert-')) {
              el.classList.remove(cls);
            }
          });
        });

        const cleanedHtml = doc.body.innerHTML;

        return {
          result: response,
          cleanedHtml,
          success: true,
          error: null
        };
      } catch (error) {
        return {
          result: null,
          cleanedHtml: html,
          success: false,
          error: error
        };
      }
    },
    []
  );

  return handleSubmitWithFields;
};
