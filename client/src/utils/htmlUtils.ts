import Image from '@tiptap/extension-image';
import { Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

import {
  CustomTable,
  CustomTableCell,
  CustomTableHeader,
  CustomTableRow
} from '../components/inline-edit/extensions/custom-extension/custom-table-extensions';

// export const preprocessTrackChanges = (html: string) => {
//   const parser = new DOMParser();
//   const doc = parser.parseFromString(html, 'text/html');

//   const insAndDel = Array.from(doc.body.querySelectorAll('ins, del'));

//   for (let i = 0; i < insAndDel.length - 1; i++) {
//     const current = insAndDel[i];
//     const next = insAndDel[i + 1];

//     if (
//       (current.tagName === 'INS' || current.tagName === 'DEL') &&
//       (next.tagName === 'INS' || next.tagName === 'DEL') &&
//       current.nextSibling === next
//     ) {
//       const zwsp = doc.createTextNode('\u200B');
//       if (current.parentNode) {
//         current.parentNode.insertBefore(zwsp, next);
//       }
//     }
//   }

//   const spans = Array.from(doc.body.querySelectorAll('span'));
//   for (let i = 0; i < spans.length - 1; i++) {
//     const currentSpan = spans[i];
//     const nextSpan = spans[i + 1];

//     const currentHasInsDel = currentSpan.querySelector('ins, del') !== null;
//     const nextHasInsDel = nextSpan.querySelector('ins, del') !== null;

//     if (currentSpan.nextSibling === nextSpan && currentHasInsDel && nextHasInsDel) {
//       const zwsp = doc.createTextNode('\u200B');
//       if (currentSpan.parentNode) {
//         currentSpan.parentNode.insertBefore(zwsp, nextSpan);
//       }
//     }
//   }

//   return doc.body.innerHTML;
// };

export const preprocessTrackChanges = (html: string) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  //eslint-disable-next-line
  function hasTag(node: ChildNode, tag: 'INS' | 'DEL') {
    if (node.nodeType === Node.ELEMENT_NODE) {
      if ((node as HTMLElement).tagName === tag) return true;
      if ((node as HTMLElement).querySelector(tag.toLowerCase())) return true;
    }
    return false;
  }

  const containers = Array.from(doc.body.querySelectorAll('div, p, span'));
  containers.forEach((container) => {
    const children = Array.from(container.childNodes);
    for (let i = 0; i < children.length - 1; i++) {
      const current = children[i];
      const next = children[i + 1];

      if (hasTag(current, 'INS') && hasTag(next, 'DEL')) {
        container.insertBefore(doc.createTextNode('\u200B'), next);
      }
      if (hasTag(current, 'DEL') && hasTag(next, 'INS')) {
        container.insertBefore(doc.createTextNode('\u200B'), next);
      }
    }
  });

  return doc.body.innerHTML;
};

export const transformClausesWithClass = (htmlString: string) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  const clauseElements = Array.from(doc.querySelectorAll('[class*="docx-cc_"]'));

  clauseElements.forEach((clause) => {
    clause.querySelectorAll('*').forEach((el) => {
      const htmlElem = el as HTMLElement;
      if (
        htmlElem.textContent &&
        htmlElem.textContent.trim().length > 0 &&
        Array.from(htmlElem.children).every((child) => !child.textContent || child.textContent.trim().length === 0)
      ) {
        const isBold =
          htmlElem.tagName.toLowerCase() === 'strong' ||
          htmlElem.tagName.toLowerCase() === 'b' ||
          htmlElem.style.fontWeight === 'bold' ||
          htmlElem.style.fontWeight === '700' ||
          window.getComputedStyle(htmlElem).fontWeight === 'bold' ||
          window.getComputedStyle(htmlElem).fontWeight === '700';

        if (isBold) {
          htmlElem.classList.add('clause-name');
        } else {
          htmlElem.classList.add('clause-text');
        }
      }
    });
  });

  return doc.body.innerHTML;
};

export const processHtmlWithClausesAndTrackChanges = (html: string) => {
  const clauseProcessed = transformClausesWithClass(html);
  return preprocessTrackChanges(clauseProcessed);
};

export const insertZeroWidthSpaceBetweenSpans = (htmlString: string): string => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  const clauseDivs = Array.from(doc.querySelectorAll('div[class^="docx-cc_"]'));

  clauseDivs.forEach((div) => {
    let prevIsSpan = false;

    for (let i = 0; i < div.childNodes.length; i++) {
      const node = div.childNodes[i];
      if (node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).tagName.toLowerCase() === 'span') {
        if (prevIsSpan) {
          div.insertBefore(doc.createTextNode('\u200B'), node);
          i++;
        }
        prevIsSpan = true;
      } else if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim() === '') {
        continue;
      } else {
        prevIsSpan = false;
      }
    }
  });

  return doc.body.innerHTML;
};

export const removeLanguageToolMarks = (html: string) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const spans = doc.querySelectorAll('span.lt, span[class*="lt-"]');
  spans.forEach((span) => {
    const parent = span.parentNode;
    if (parent) {
      while (span.firstChild) {
        parent.insertBefore(span.firstChild, span);
      }
      parent.removeChild(span);
    }
  });
  return doc.body.innerHTML;
};

export const processHtmlThroughTempEditor = async (html: string): Promise<string> => {
  const tempDiv = document.createElement('div');
  tempDiv.style.display = 'none';
  document.body.appendChild(tempDiv);
  try {
    const tempEditor = new Editor({
      element: tempDiv,
      extensions: [
        StarterKit,
        Image.configure({
          inline: false,
          allowBase64: true
        }),
        CustomTable.configure({ resizable: false }),
        CustomTableRow,
        CustomTableHeader,
        CustomTableCell
      ],
      content: html,
      editable: false
    });

    await new Promise((resolve) => setTimeout(resolve, 100));

    const processedHtml = tempEditor.getHTML();

    tempEditor.destroy();
    document.body.removeChild(tempDiv);

    return processedHtml;
  } catch (error) {
    if (tempDiv.parentNode) {
      document.body.removeChild(tempDiv);
    }
    console.log('Error processing HTML through temp editor:', error);
    return html;
  }
};

export const convertImagesToBase64 = async (html: string): Promise<string> => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const images = Array.from(doc.querySelectorAll('img'));

  for (const img of images) {
    if (img.src.startsWith('blob:')) {
      const blob = await fetch(img.src).then((res) => res.blob());
      const reader = new FileReader();

      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onloadend = () => {
          if (reader.result) {
            resolve(reader.result as string);
          } else {
            reject(new Error('Failed to convert blob to Base64'));
          }
        };
        reader.onerror = () => reject(new Error('FileReader error'));
        reader.readAsDataURL(blob);
      });

      img.src = base64;
    }
  }

  return doc.body.innerHTML;
};

export const addFirstEditorInfoToTrackedHtml = (html: string) => {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const elementsWithDataTracked = doc.querySelectorAll('[data-tracked]');

    elementsWithDataTracked.forEach((el) => {
      const dataTrackedStr = el.getAttribute('data-tracked');
      if (dataTrackedStr) {
        try {
          const dataTracked = JSON.parse(dataTrackedStr);

          if (
            (dataTracked.authorID || dataTracked.createdAt || dataTracked.id) &&
            !el.hasAttribute('data-first-editor')
          ) {
            const firstEditorData = {
              authorId: dataTracked.authorID || null,
              createdAt: dataTracked.createdAt || null,
              changeId: dataTracked.id || null
            };
            el.setAttribute('data-first-editor', JSON.stringify(firstEditorData));
          }
        } catch (parseError) {
          if (!el.hasAttribute('data-first-editor')) {
            const firstEditorData = {
              authorId: null,
              createdAt: null,
              changeId: dataTrackedStr
            };
            el.setAttribute('data-first-editor', JSON.stringify(firstEditorData));
          }
        }
      }
    });

    return doc.body.innerHTML;
  } catch (error) {
    return html;
  }
};

export const convertHTML = (html: string) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const serializer = new XMLSerializer();
  const serializedHTML = serializer.serializeToString(doc);

  return serializedHTML;
};

export const processHtmlForSave = async (html: string): Promise<string> => {
  let processHtml = html;
  processHtml = addFirstEditorInfoToTrackedHtml(html);
  processHtml = await convertImagesToBase64(processHtml);
  processHtml = convertHTML(processHtml);
  return processHtml;
};

// HTML utility functions for processing HTML content
// Used for cleaning and preparing HTML for DocuSign E-Sign processing
const convertFieldTagsToAnchors = (htmlContent: string): string => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlContent, 'text/html');

  const fieldTags = doc.querySelectorAll('span.field-id');

  fieldTags.forEach((tag) => {
    const classList = tag.className.split(' ');

    const dataIdClass = classList.find((className) => className !== 'field-id' && className.endsWith('_id'));

    if (dataIdClass) {
      const parts = dataIdClass.split('_');
      if (parts.length >= 3) {
        const fieldType = parts.slice(0, -2).join('_');
        const index = parts[parts.length - 2];

        const anchorText = `\\${fieldType}${index}\\`;
        tag.textContent = anchorText;
      }
    }
  });

  return doc.body.innerHTML;
};

export const removeSvgElements = (html: string): string => {
  const parser = new window.DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  const svgElements = doc.querySelectorAll('svg');
  svgElements.forEach((svg) => svg.remove());

  const rectElements = doc.querySelectorAll('rect');
  rectElements.forEach((rect) => rect.remove());

  return doc.body.innerHTML;
};

export const removePositionStyles = (html: string): string => {
  const parser = new window.DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const all = doc.querySelectorAll('[style]');

  all.forEach((el) => {
    const style = el.getAttribute('style');
    if (!style) return;

    const filtered = style
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s && !/^position\s*:/i.test(s));

    if (filtered.length > 0) {
      el.setAttribute('style', filtered.join('; ') + ';');
    } else {
      el.removeAttribute('style');
    }
  });

  return doc.body.innerHTML;
};

export const removeFieldTagStyles = (html: string): string => {
  const parser = new window.DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const tags = doc.querySelectorAll('span.field-id');

  tags.forEach((el) => {
    el.removeAttribute('style');
  });

  return doc.body.innerHTML;
};

export const cleanHtmlEntities = (html: string): string => {
  let cleaned = html
    .replace(/[\u200B-\u200D\uFEFF\u202A-\u202E\u2000-\u200F\u2028-\u202F\u205F\u2060\u3000]/g, '')

    .replace(/&emsp;/g, '    ')
    .replace(/&ensp;/g, '  ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&thinsp;/g, ' ')
    .replace(/&hairsp;/g, '')
    .replace(/&zwsp;/g, '')
    .replace(/&zwnj;/g, '')
    .replace(/&zwj;/g, '');

  return cleaned;
};

export const applyWhiteColorToFieldTags = (html: string): string => {
  const parser = new window.DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const fieldTags = Array.from(doc.querySelectorAll('span.field-id'));

  fieldTags.forEach((tag) => {
    (tag as HTMLElement).style.color = 'white';
  });

  return doc.body.innerHTML;
};

export const replaceTitleClassWithTextClass = (html: string): string => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const fieldTags = Array.from(doc.querySelectorAll('.field-id'));

  fieldTags.forEach((el) => {
    el.classList.forEach((cls) => {
      const match = cls.match(/^title_(\d+)_id$/);
      if (match) {
        el.classList.remove(cls);
        el.classList.add(`text_${match[1]}_id`);
      }
    });
  });

  return doc.body.innerHTML;
};

export const replaceTitleAnchorsWithText = (html: string): string => {
  return html.replace(/\\title(\d+)\\/g, '\\text$1\\');
};

export const convertImagesToBase64ForESign = async (html: string): Promise<string> => {
  const parser = new window.DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const images = Array.from(doc.querySelectorAll('img'));

  const promises = images.map(async (img) => {
    const src = img.getAttribute('src');
    if (!src || src.startsWith('data:')) return;

    try {
      const response = await fetch(src);
      const arrayBuffer = await response.arrayBuffer();

      let mimeType = response.headers.get('content-type');
      if (!mimeType) {
        const ext = src.split('.').pop()?.toLowerCase();
        mimeType =
          ext === 'jpg' || ext === 'jpeg'
            ? 'image/jpeg'
            : ext === 'png'
              ? 'image/png'
              : ext === 'gif'
                ? 'image/gif'
                : ext === 'webp'
                  ? 'image/webp'
                  : ext === 'svg'
                    ? 'image/svg+xml'
                    : 'image/png';
      }

      const blob = new Blob([arrayBuffer], { type: mimeType });

      return new Promise<void>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          img.setAttribute('src', result);
          resolve();
        };
        reader.onerror = () => reject();
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.log(`Failed to convert image: ${src}`, error);
    }
  });

  await Promise.all(promises.filter(Boolean));
  return doc.body.innerHTML;
};

export const processHtmlForDocuSign = async (html: string): Promise<string> => {
  let processedHtml = html;
  processedHtml = convertFieldTagsToAnchors(processedHtml);
  processedHtml = removeSvgElements(processedHtml);
  processedHtml = removePositionStyles(processedHtml);
  processedHtml = removeFieldTagStyles(processedHtml);
  processedHtml = cleanHtmlEntities(processedHtml);
  processedHtml = applyWhiteColorToFieldTags(processedHtml);
  processedHtml = replaceTitleClassWithTextClass(processedHtml);
  processedHtml = replaceTitleAnchorsWithText(processedHtml);
  processedHtml = await convertImagesToBase64ForESign(processedHtml);
  return processedHtml;
};
