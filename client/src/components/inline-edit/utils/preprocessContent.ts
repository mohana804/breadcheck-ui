import { insertZeroWidthSpaceBetweenSpans, processHtmlWithClausesAndTrackChanges } from '@/utils/htmlUtils';

export const preprocessContent = (rawContent: string) => {
  return processHtmlWithClausesAndTrackChanges(insertZeroWidthSpaceBetweenSpans(rawContent));
};
