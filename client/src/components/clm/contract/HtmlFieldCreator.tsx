import React, { useRef, useCallback, useEffect } from 'react';

import { stringToColor } from './PreviewFileModal';

const fieldTagStyles = `  .field-id {
    display: inline-block !important;
    position: relative !important;
    z-index: 10 !important;
    cursor: pointer !important;
  }
  .field-id:hover {
    opacity: 0.8;
    transform: scale(1.02);
    transition: all 0.2s ease;
  }
`;

interface HtmlFieldCreatorProps {
  htmlContent: string;
  onContentChange: (content: string) => void; //eslint-disable-line
  fieldIndexes: { [key: string]: number };
  onFieldIndexesChange: (indexes: { [key: string]: number }) => void; //eslint-disable-line
  selectedFieldTag?: string;
  onFieldTagSelect: (tag: string) => void; //eslint-disable-line
}

const HtmlFieldCreator: React.FC<HtmlFieldCreatorProps> = ({
  htmlContent,
  onContentChange,
  fieldIndexes,
  onFieldIndexesChange,
  selectedFieldTag,
  onFieldTagSelect
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const draggedElementRef = useRef<HTMLElement | null>(null);

  const getCaretRangeFromPoint = useCallback((x: number, y: number): Range | null => {
    try {
      if ('caretRangeFromPoint' in document && typeof (document as any).caretRangeFromPoint === 'function') {
        const range = (document as any).caretRangeFromPoint(x, y);
        if (range) return range;
      }

      if ('caretPositionFromPoint' in document && typeof (document as any).caretPositionFromPoint === 'function') {
        const pos = (document as any).caretPositionFromPoint(x, y);
        if (pos) {
          const range = document.createRange();
          range.setStart(pos.offsetNode, pos.offset);
          range.collapse(true);
          return range;
        }
      }

      const element = document.elementFromPoint(x, y);
      if (!element) return null;
      return findClosestTextPosition(element, x, y);
    } catch (error) {
      return null;
    }
  }, []);

  const findClosestTextPosition = (element: Element, x: number, y: number): Range | null => {
    const range = document.createRange();

    if (element.nodeType === Node.TEXT_NODE) {
      const textNode = element as unknown as Text;
      const text = textNode.textContent || '';
      let bestOffset = 0;
      let minDistance = Infinity;

      for (let i = 0; i <= text.length; i++) {
        range.setStart(textNode, i);
        range.setEnd(textNode, i);
        const rect = range.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;

        const distance = Math.abs(rect.left - x) + Math.abs(rect.top - y);
        if (distance < minDistance) {
          minDistance = distance;
          bestOffset = i;
        }
      }

      range.setStart(textNode, bestOffset);
      range.collapse(true);
      return range;
    }

    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, null);

    let closestNode: Text | null = null;
    let closestOffset = 0;
    let minDistance = Infinity;

    let textNode = walker.nextNode() as Text;
    while (textNode) {
      const text = textNode.textContent || '';

      for (let i = 0; i <= text.length; i++) {
        range.setStart(textNode, i);
        range.setEnd(textNode, i);
        const rect = range.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;

        const distance = Math.abs(rect.left - x) + Math.abs(rect.top - y);
        if (distance < minDistance) {
          minDistance = distance;
          closestNode = textNode;
          closestOffset = i;
        }
      }

      textNode = walker.nextNode() as Text;
    }

    if (closestNode) {
      range.setStart(closestNode, closestOffset);
      range.collapse(true);
      return range;
    }

    try {
      range.selectNodeContents(element);
      range.collapse(false);
      return range;
    } catch {
      return null;
    }
  };
  const getUserRecipientOrder = useCallback((userId: string) => {
    const existingUserFields = contentRef.current?.querySelectorAll(`.user-${userId}`);

    if (existingUserFields && existingUserFields.length > 0) {
      const classList = Array.from(existingUserFields[0].classList);
      const recipientClass = classList.find((cls) => cls.startsWith('recipient-'));
      if (recipientClass) {
        return parseInt(recipientClass.replace('recipient-', ''));
      }
    }

    const allFields = contentRef.current?.querySelectorAll('.field-id') || [];
    let maxOrder = 0;

    allFields.forEach((field) => {
      const classList = Array.from(field.classList);
      const recipientClass = classList.find((cls) => cls.startsWith('recipient-'));
      if (recipientClass) {
        const order = parseInt(recipientClass.replace('recipient-', ''));
        if (order > maxOrder) {
          maxOrder = order;
        }
      }
    });

    return maxOrder + 1;
  }, []);

  const createFieldTagForHtml = useCallback(
    (transferData: any, e: React.DragEvent<HTMLDivElement>) => {
      const currentIndex = (fieldIndexes[transferData.fieldType] || 0) + 1;
      onFieldIndexesChange({
        ...fieldIndexes,
        [transferData.fieldType]: currentIndex
      });
      const dataId = `${transferData.fieldType}_${currentIndex}_id`;
      const recipientOrder = getUserRecipientOrder(transferData.userId);
      // const backgroundColor = transferData.type === 'customer' ? token.colorPrimaryBg : token.colorOrangeBG;
      // const borderColor = transferData.type === 'customer' ? token.colorPrimaryBorder : token.colorOrangeBGHover;
      const backgroundColor = stringToColor(transferData.userId || '', transferData.type);
      const borderColor = stringToColor(transferData.userId || '', transferData.type);

      const fieldTag =
        transferData.fieldType === 'signature'
          ? `<span class="field-id ${dataId} recipient-${recipientOrder} user-${transferData.userId}" draggable="true" style="display: flex; flex-direction: row; align-items: center; justify-content: center; background-color: ${backgroundColor}; border: 1px solid ${borderColor}; padding: 8px 8px 4px 8px; border-radius: 3px; margin: 0 2px; cursor: grab; user-select: none; position: relative; z-index: 10;">
          <span style="display: flex; flex-direction: column; align-items:center;">
           <svg fill-rule="evenodd" viewBox="64 64 896 896" focusable="false" data-icon="signature" width="1.5em" height="1.5em" fill="currentColor" aria-hidden="true"><path d="M145.71 752c2 0 4-.2 5.98-.5L319.9 722c1.99-.4 3.88-1.3 5.28-2.8l423.91-423.87a9.93 9.93 0 000-14.06L582.88 114.9C581 113 578.5 112 575.82 112s-5.18 1-7.08 2.9L144.82 538.76c-1.5 1.5-2.4 3.29-2.8 5.28l-29.5 168.17a33.59 33.59 0 009.37 29.81c6.58 6.48 14.95 9.97 23.82 9.97m51.75-85.43l15.65-88.92 362.7-362.67 73.28 73.27-362.7 362.67zm401.37-98.64c27.69-14.81 57.29-20.85 85.54-15.52 32.37 6.1 59.72 26.53 78.96 59.4 29.97 51.22 21.64 102.34-18.48 144.26-17.58 18.36-41.07 35.01-70 50.3l-.3.15.86.26a147.88 147.88 0 0041.54 6.2l1.17.01c61.07 0 100.98-22.1 125.28-67.87a36 36 0 0163.6 33.76C869.7 849.1 804.9 885 718.12 885c-47.69 0-91.94-15.03-128.19-41.36l-1.05-.78-1.36.47c-46.18 16-98.74 29.95-155.37 41.94l-2.24.47a1931.1 1931.1 0 01-139.16 23.96 36 36 0 11-9.5-71.38 1860.1 1860.1 0 00133.84-23.04c42.8-9 83-19.13 119.35-30.34l.24-.08-.44-.69c-16.46-26.45-25.86-55.43-26.14-83.24v-1.3c0-49.9 39.55-104.32 90.73-131.7M671 623.17c-10.74-2.03-24.1.7-38.22 8.26-29.55 15.8-52.7 47.64-52.7 68.2 0 18.2 8.9 40.14 24.71 59.73l.24.3 1.22-.52c39.17-16.58 68.49-34.27 85.93-52.18l.64-.67c18.74-19.57 21.39-35.84 8.36-58.1-9.06-15.47-19.03-22.92-30.18-25.02"></path></svg>
        <span style="font-size: 12px;">DocuSign</span>
          </span>
      
      </span>`
          : `<span class="field-id ${dataId} recipient-${recipientOrder} user-${transferData.userId}" draggable="true" style="background-color: ${backgroundColor}; border: 1px solid ${borderColor}; padding: 2px 4px; border-radius: 3px; margin: 0 2px; cursor: grab; user-select: none; display: inline-block; position: relative; z-index: 10;">${transferData.fieldType}</span>`;

      const container = contentRef.current?.querySelector('div');
      if (!container) {
        return;
      }

      const isFieldTag = (element: Element | null): boolean => {
        return element?.classList?.contains('field-id') || false;
      };

      const findValidInsertionPoint = (range: Range): Range => {
        let container = range.startContainer;

        let currentElement = container.nodeType === Node.TEXT_NODE ? container.parentElement : (container as Element);

        while (currentElement && isFieldTag(currentElement)) {
          const parent = currentElement.parentElement;
          if (parent) {
            const childNodes = Array.from(parent.childNodes);
            const currentIndex = childNodes.indexOf(currentElement);

            const newRange = document.createRange();
            if (currentIndex + 1 < childNodes.length) {
              newRange.setStartBefore(childNodes[currentIndex + 1]);
            } else {
              newRange.setStartAfter(currentElement);
            }
            newRange.collapse(true);
            return newRange;
          }
          currentElement = currentElement.parentElement;
        }

        if (container.nodeType === Node.TEXT_NODE) {
          let parentElement = container.parentElement;
          while (parentElement && isFieldTag(parentElement)) {
            const grandParent = parentElement.parentElement;
            if (grandParent) {
              const childNodes = Array.from(grandParent.childNodes);
              const parentIndex = childNodes.indexOf(parentElement);

              const newRange = document.createRange();
              if (parentIndex + 1 < childNodes.length) {
                newRange.setStartBefore(childNodes[parentIndex + 1]);
              } else {
                newRange.setStartAfter(parentElement);
              }
              newRange.collapse(true);
              return newRange;
            }
            parentElement = parentElement.parentElement;
          }
        }

        return range;
      };

      const originalRange = getCaretRangeFromPoint(e.clientX, e.clientY);

      if (originalRange) {
        try {
          const validRange = findValidInsertionPoint(originalRange);

          const temp = document.createElement('div');
          temp.innerHTML = fieldTag;
          const fieldNode = temp.firstChild;

          if (fieldNode) {
            validRange.insertNode(fieldNode);

            const spaceNode = document.createTextNode(' ');
            validRange.setStartAfter(fieldNode);
            validRange.insertNode(spaceNode);

            onContentChange(container.innerHTML);

            const newRange = document.createRange();
            newRange.setStartAfter(spaceNode);
            newRange.collapse(true);

            const selection = window.getSelection();
            if (selection) {
              selection.removeAllRanges();
              selection.addRange(newRange);
            }
          }
        } catch (error) {
          onContentChange(htmlContent + ' ' + fieldTag);
        }
      } else {
        onContentChange(htmlContent + ' ' + fieldTag);
      }
    },
    [fieldIndexes, htmlContent, onFieldIndexesChange, onContentChange, getCaretRangeFromPoint, getUserRecipientOrder]
  );

  const handleFieldDragStart = useCallback((e: DragEvent) => {
    const target = e.target as HTMLElement;

    if (target && target.classList && target.classList.contains('field-id')) {
      draggedElementRef.current = target;
      if (e.dataTransfer) {
        e.dataTransfer.setData('application/x-field-move', target.outerHTML);
        e.dataTransfer.effectAllowed = 'move';
      }

      target.style.cursor = 'grabbing';
    }
  }, []);
  const handleFieldDragEnd = useCallback((e: DragEvent) => {
    const target = e.target as HTMLElement;
    if (target && target.classList && target.classList.contains('field-id')) {
      target.style.cursor = 'grab';
      draggedElementRef.current = null;
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const fieldMoveData = e.dataTransfer.getData('application/x-field-move');
      if (fieldMoveData && draggedElementRef.current) {
        const container = contentRef.current?.querySelector('div');
        if (!container) return;

        const range = getCaretRangeFromPoint(e.clientX, e.clientY);
        if (range) {
          try {
            const originalFieldHTML = draggedElementRef.current.outerHTML;
            draggedElementRef.current.remove();

            const temp = document.createElement('div');
            temp.innerHTML = originalFieldHTML;
            const fieldNode = temp.firstChild;
            if (fieldNode) {
              range.insertNode(fieldNode);

              const spaceNode = document.createTextNode(' ');
              range.setStartAfter(fieldNode);
              range.insertNode(spaceNode);
              onContentChange(container.innerHTML);

              const newRange = document.createRange();
              newRange.setStartAfter(spaceNode);
              newRange.collapse(true);

              const selection = window.getSelection();
              if (selection) {
                selection.removeAllRanges();
                selection.addRange(newRange);
              }
            }
          } catch (error) {
            console.log('error: ', error);
          }
        }
        return;
      }

      const dragData = e.dataTransfer.getData('application/x-new-element');
      if (!dragData) return;

      try {
        const transferData = JSON.parse(dragData);
        createFieldTagForHtml(transferData, e);
      } catch (error) {
        console.log('error: ', error);
      }
    },
    [createFieldTagForHtml, onContentChange, getCaretRangeFromPoint]
  );

  useEffect(() => {
    if (!document.querySelector('#field-tag-styles')) {
      const style = document.createElement('style');
      style.id = 'field-tag-styles';
      style.textContent = fieldTagStyles;
      document.head.appendChild(style);
    }

    if (!contentRef.current) return;
    const container = contentRef.current;

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement;

      if (target && target.classList && target.classList.contains('field-id')) {
        e.stopPropagation();
        e.stopImmediatePropagation();
        handleFieldDragStart(e);
      }
    };

    const handleDragEnd = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      if (target && target.classList && target.classList.contains('field-id')) {
        handleFieldDragEnd(e);
      }
    };

    container.addEventListener('dragstart', handleDragStart, true);
    container.addEventListener('dragend', handleDragEnd, true);

    const setupFieldTags = () => {
      const fieldTags = container.querySelectorAll('span.field-id');
      //eslint-disable-next-line
      fieldTags.forEach((tag, index) => {
        const element = tag as HTMLElement;
        const elementAny = element as any;
        if (elementAny._mousedownHandler) {
          element.removeEventListener('mousedown', elementAny._mousedownHandler);
        }
        if (elementAny._dragstartHandler) {
          element.removeEventListener('dragstart', elementAny._dragstartHandler);
        }
        if (elementAny._dragendHandler) {
          element.removeEventListener('dragend', elementAny._dragendHandler);
        }
        if (elementAny._mouseupHandler) {
          element.removeEventListener('mouseup', elementAny._mouseupHandler);
        }

        if (!element.hasAttribute('draggable')) {
          element.setAttribute('draggable', 'true');
        }
        element.draggable = true;

        element.style.cursor = 'grab';
        element.style.userSelect = 'none';
        element.style.position = 'relative';
        element.style.zIndex = '10';
        element.style.pointerEvents = 'auto';
        element.style.touchAction = 'none';
        let isDragging = false;
        let dragStartTime = 0;
        //eslint-disable-next-line
        const mousedownHandler = (e: Event) => {
          isDragging = false;
          dragStartTime = Date.now();
        };

        const dragstartHandler = (e: Event) => {
          isDragging = true;
          handleFieldDragStart(e as DragEvent);
        };
        const dragendHandler = (e: Event) => {
          handleFieldDragEnd(e as DragEvent);
          setTimeout(() => {
            isDragging = false;
          }, 50);
        };
        //eslint-disable-next-line
        const clickHandler = (e: Event) => {
          const timeSinceMouseDown = Date.now() - dragStartTime;
          if (!isDragging && timeSinceMouseDown < 300) {
            const classList = Array.from(element.classList);
            const fieldTag = classList.find((cls) => cls !== 'field-id' && cls.endsWith('_id'));
            if (fieldTag) {
              onFieldTagSelect(fieldTag);
            }
          }
        };

        elementAny._mousedownHandler = mousedownHandler;
        elementAny._dragstartHandler = dragstartHandler;
        elementAny._dragendHandler = dragendHandler;
        elementAny._mouseupHandler = clickHandler;
        element.addEventListener('mousedown', mousedownHandler);
        element.addEventListener('dragstart', dragstartHandler);
        element.addEventListener('dragend', dragendHandler);
        element.addEventListener('mouseup', clickHandler);

        element.ondragstart = (e) => {
          handleFieldDragStart(e);
        };

        element.ondragend = (e) => {
          handleFieldDragEnd(e);
        };
      });
    };
    setupFieldTags();
    const timeoutId = setTimeout(setupFieldTags, 100);
    const timeoutId2 = setTimeout(setupFieldTags, 500);

    return () => {
      clearTimeout(timeoutId);
      clearTimeout(timeoutId2);
      container.removeEventListener('dragstart', handleDragStart, true);
      container.removeEventListener('dragend', handleDragEnd, true);
    };
  }, [htmlContent, handleFieldDragStart, handleFieldDragEnd, onFieldTagSelect, selectedFieldTag]);

  return (
    <div
      className="relative h-full overflow-y-auto"
      ref={contentRef}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
    </div>
  );
};

export default HtmlFieldCreator;
