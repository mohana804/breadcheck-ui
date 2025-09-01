/* eslint-disable */
import { useEffect, useState } from 'react';

type ClauseItem = { id: string; clauseText: string; clauseName: string };
type CompareResult = { id1: string; id2: string; clauseNameMatch: boolean; clauseTextMatch: boolean };
export type MatchedClause = {
  idClauseDocument: string;
  idClauseContract: string;
  clauseTextDocument: string;
  clauseTextContract: string;
  clauseNameDocument: string;
  clauseNameContract: string;
};

export const wildcardMatch = (pattern: string, target: string) => {
  const normalizedPattern = pattern.replace(/[\s\n\r]+/g, '');
  const normalizedTarget = target.replace(/[\s\n\r]+/g, '');

  if (normalizedPattern === normalizedTarget) return true;

  const escaped = pattern
    .replace(/<<text>>/g, '___WILDCARD___')
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/___WILDCARD___/g, '(.+)');
  const regexStr = '^' + escaped + '$';
  const regex = new RegExp(regexStr, 'i');

  return regex.test(target);
};

export const useCompareDocxCC = (
  containerRef: React.RefObject<HTMLElement>,
  externalArray: ClauseItem[] | undefined,
  editor?: any,
  open?: boolean
): {
  plainTexts: ClauseItem[];
  compareResults: CompareResult[];
  matchedItems: MatchedClause[];
} => {
  const [plainTexts, setPlainTexts] = useState<ClauseItem[]>([]);
  const [compareResults, setCompareResults] = useState<CompareResult[]>([]);
  const [hasData, setHasData] = useState(false);
  const [matchedItems, setMatchedItems] = useState<MatchedClause[]>([]);

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;

    const scanDOM = () => {
      let proseMirrorEl: HTMLElement | null = null;
      if (editor?.view?.dom) {
        proseMirrorEl = editor.view.dom as HTMLElement;
      } else if (containerRef.current) {
        proseMirrorEl = containerRef.current.querySelector('.ProseMirror');
      }
      if (!proseMirrorEl) return;

      const elements = proseMirrorEl.querySelectorAll('[class^="docx-cc_"]');
      if (elements.length === 0) return;

      const results: ClauseItem[] = [];
      elements.forEach((el) => {
        const match = el.className.match(/docx-cc_([a-zA-Z0-9-]+)/);
        const id = match ? match[1] : '';
        let text = '';
        let clauseName = '';

        function getText(node: Node) {
          if (node.nodeType === Node.TEXT_NODE) {
            text += node.textContent || '';
          } else if (node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).tagName !== 'STRONG') {
            Array.from(node.childNodes).forEach(getText);
          }
        }
        Array.from(el.childNodes).forEach(getText);

        const firstStrong = el.querySelector('strong');
        if (firstStrong) {
          let strongText = firstStrong.textContent || '';
          strongText = strongText.trim();
          if (strongText.endsWith(':')) {
            strongText = strongText.slice(0, -1).trim();
          }
          clauseName = strongText;
        }

        results.push({ id, clauseText: text.trim(), clauseName: clauseName.trim() });
      });

      if (results.length > 0) {
        setPlainTexts(results);

        const compare: CompareResult[] = [];
        results.forEach((item1) => {
          (externalArray ?? []).forEach((item2) => {
            compare.push({
              id1: item1.id,
              id2: item2.id,
              clauseNameMatch: wildcardMatch(item1.clauseName, item2.clauseName),
              clauseTextMatch: wildcardMatch(item1.clauseText, item2.clauseText)
            });
          });
        });
        setCompareResults(compare.filter((item) => item.clauseNameMatch && item.clauseTextMatch));

        const matched: MatchedClause[] = [];
        results.forEach((internal) => {
          (externalArray ?? []).forEach((external) => {
            if (
              wildcardMatch(internal.clauseName, external.clauseName) &&
              wildcardMatch(internal.clauseText, external.clauseText)
            ) {
              matched.push({
                idClauseDocument: internal.id,
                idClauseContract: external.id,
                clauseTextDocument: internal.clauseText,
                clauseTextContract: external.clauseText,
                clauseNameDocument: internal.clauseName,
                clauseNameContract: external.clauseName
              });
            }
          });
        });
        setMatchedItems(matched);

        setHasData(true);
        if (interval) clearInterval(interval);
      }
    };

    setHasData(false);
    scanDOM();
    interval = setInterval(() => {
      if (!hasData) scanDOM();
      else if (interval) clearInterval(interval);
    }, 300);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [containerRef, externalArray, editor, open]);

  return { plainTexts, compareResults, matchedItems };
};
