import React, { useMemo, useEffect, useRef, useCallback } from 'react';

import { Form, Select, Spin, Tree } from 'antd';
import { sortBy } from 'lodash';
import styled from 'styled-components';

import { getFontFamilyOptions } from '@/components/inline-edit/extensions/custom-extension/text-style/fontFamilies';
import { useGetMetabenchObjByNameQuery } from '@/redux/actions';

const ROW_HEIGHT = 20;

const Container = styled.div`
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
`;

const SectionTitle = styled.div`
  font-size: 15px;
  font-weight: 600;
  color: #222;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Badge = styled.span`
  background: #e6f7ff;
  color: #1890ff;
  border-radius: 4px;
  padding: 2px 8px;
  font-size: 12px;
  font-weight: 500;
  margin-left: 8px;
`;

const TreePanel = styled.div`
  height: ${30 * ROW_HEIGHT}px;
  overflow: auto;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  padding: 8px;
`;

const DraggableField = styled.div`
  cursor: grab;
  padding: 8px 12px;
  margin: 4px 0;
  border-radius: 6px;
  background: #fff;
  border: 1px solid #e8e8e8;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
  font-size: 14px;
  font-weight: 500;
  color: #333;
  display: flex;
  align-items: center;
  gap: 10px;
  transition:
    box-shadow 0.2s,
    border 0.2s,
    background 0.2s;
  &:hover {
    background: #f5faff;
    border-color: #1890ff;
    box-shadow: 0 2px 8px rgba(24, 144, 255, 0.08);
  }
  &:active {
    cursor: grabbing;
    background: #e6f7ff;
    border-color: #1890ff;
  }
`;

const DragIcon = styled.span`
  color: #bfbfbf;
  font-size: 16px;
`;

const FieldType = styled.span`
  background: #1890ff;
  color: #fff;
  border-radius: 3px;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 6px;
`;

const EmptyText = styled.div`
  color: #aaa;
  text-align: center;
  padding: 24px 0;
  font-size: 13px;
`;

const Instruction = styled.div`
  background: #f6f8fa;
  border: 1px dashed #d0d7de;
  border-radius: 6px;
  padding: 5px;
  margin-bottom: 16px;
  text-align: center;
  color: #656d76;
  font-size: 13px;
`;

const StyledSelect = styled(Select)`
  && {
    border: 2px solid #1890ff !important;
    border-radius: 6px !important;
    box-shadow: none !important;
    background: #fff !important;
  }
`;

interface ClauseFieldPaletteProps {
  onAddField?: (field: { name: string; label: string; value: string; type: string }) => void; // eslint-disable-line
  style?: React.CSSProperties;
  clauseAppliedTo?: string;
  fontPickerProps?: {
    value: string;
    onChange: (value: string) => void; // eslint-disable-line
  };
  formInstance?: any;
  showFontPicker?: boolean;
  enableDropZone?: boolean;
  dropTargetFieldName?: string;
  dropPlaceholder?: string;
  setIsFormDirty?: (dirty: boolean) => void; // eslint-disable-line
}

interface UseDropZoneProps {
  formInstance?: any;
  fieldName: string;
  selector?: string;
  placeholder?: string;
  enabled?: boolean;
  setIsFormDirty?: (dirty: boolean) => void; // eslint-disable-line
}

const useDropZone = ({
  formInstance,
  fieldName,
  selector,
  placeholder = 'Enter text... (Drag fields here)',
  enabled = true,
  setIsFormDirty
}: UseDropZoneProps) => {
  useEffect(() => {
    if (!enabled) return;

    let isDraggingField = false;
    let autoClickInterval: ReturnType<typeof setTimeout> | null = null;

    const setupDropZone = () => {
      const targetSelector = selector || `textarea[id*="${fieldName}"]`;
      const element = document.querySelector(targetSelector) as HTMLTextAreaElement | HTMLInputElement;

      if (element && !element.hasAttribute('data-drop-enabled')) {
        element.setAttribute('data-drop-enabled', 'true');

        const handleDrop = (event: Event) => {
          const e = event as DragEvent;
          e.preventDefault();

          const fieldData = e.dataTransfer?.getData('application/json');

          if (fieldData) {
            try {
              const parsed = JSON.parse(fieldData);

              const dropPosition = element.selectionStart || 0;

              const currentValue = formInstance?.getFieldValue(fieldName) || '';

              const beforeDrop = currentValue.slice(0, dropPosition);
              const afterDrop = currentValue.slice(dropPosition);
              const fieldText = ` ${parsed.fieldValue} `;
              const newValue = beforeDrop + fieldText + afterDrop;

              formInstance?.setFieldValue(fieldName, newValue);
              setIsFormDirty?.(true);
              element.value = newValue;

              const newCursorPos = dropPosition + fieldText.length;

              requestAnimationFrame(() => {
                element.focus();
                if (element.setSelectionRange) {
                  element.setSelectionRange(newCursorPos, newCursorPos);
                }
              });
            } catch (e) {
              console.log('Error parsing drop data:', e);
            }
          }

          element.style.backgroundColor = '';
          element.style.border = '';
          isDraggingField = false;
          if (autoClickInterval) {
            clearInterval(autoClickInterval);
            autoClickInterval = null;
          }
        };

        const handleDragOver = (event: Event) => {
          const e = event as DragEvent;
          e.preventDefault();
          e.dataTransfer!.dropEffect = 'copy';

          if (isDraggingField) {
            const x = e.clientX;
            const y = e.clientY;

            element.focus();
            const currentValue = formInstance?.getFieldValue(fieldName) || '';
            if (element.value !== currentValue) {
              element.value = currentValue;
            }

            try {
              const rect = element.getBoundingClientRect();

              let position = 0;
              let foundPosition = false;

              if (document.caretRangeFromPoint) {
                const range = document.caretRangeFromPoint(x, y);
                if (range && range.startContainer && range.startContainer.nodeType === Node.TEXT_NODE) {
                  const textNode = range.startContainer;
                  const offset = range.startOffset;

                  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, null);

                  let totalOffset = 0;
                  let currentNode;

                  while ((currentNode = walker.nextNode())) {
                    if (currentNode === textNode) {
                      position = totalOffset + offset;
                      foundPosition = true;
                      break;
                    }
                    totalOffset += currentNode.textContent?.length || 0;
                  }
                }
              }

              if (!foundPosition && (document as any).caretPositionFromPoint) {
                const caretPos = (document as any).caretPositionFromPoint(x, y);
                if (caretPos && caretPos.offsetNode) {
                  position = caretPos.offset;
                  foundPosition = true;
                }
              }

              if (!foundPosition) {
                const relativeX = Math.max(0, x - rect.left);
                const relativeY = Math.max(0, y - rect.top);

                const style = window.getComputedStyle(element);
                const fontSize = parseFloat(style.fontSize) || 14;
                const lineHeight = parseFloat(style.lineHeight) || fontSize * 1.2;
                const paddingLeft = parseFloat(style.paddingLeft) || 0;
                const paddingTop = parseFloat(style.paddingTop) || 0;

                const textX = Math.max(0, relativeX - paddingLeft);
                const textY = Math.max(0, relativeY - paddingTop);

                const lines = element.value.split('\n');
                const lineIndex = Math.max(0, Math.min(Math.floor(textY / lineHeight), lines.length - 1));

                position = 0;
                for (let i = 0; i < lineIndex; i++) {
                  position += lines[i].length + 1;
                }

                const currentLine = lines[lineIndex] || '';
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

                  let charIndex = 0;
                  for (let i = 0; i <= currentLine.length; i++) {
                    const textWidth = ctx.measureText(currentLine.substring(0, i)).width;
                    if (textWidth > textX) {
                      charIndex = Math.max(0, i - 1);
                      break;
                    }
                    charIndex = i;
                  }

                  position += charIndex;
                } else {
                  const charWidth = fontSize * 0.6;
                  const charIndex = Math.min(Math.floor(textX / charWidth), currentLine.length);
                  position += charIndex;
                }
              }

              position = Math.max(0, Math.min(position, element.value.length));

              element.setSelectionRange(position, position);
            } catch (error) {
              console.log('Auto-click error:', error);
            }
          }
        };

        const handleDragEnter = (event: Event) => {
          const e = event as DragEvent;
          e.preventDefault();

          const hasApplicationJson = Array.from(e.dataTransfer?.types || []).includes('application/json');
          if (hasApplicationJson) {
            isDraggingField = true;
          }

          element.style.backgroundColor = '#f0f8ff';
          element.style.border = '2px dashed #1890ff';
        };

        const handleDragLeave = (event: Event) => {
          const e = event as DragEvent;
          const rect = element.getBoundingClientRect();
          const x = e.clientX;
          const y = e.clientY;

          if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
            element.style.backgroundColor = '';
            element.style.border = '';

            isDraggingField = false;
            if (autoClickInterval) {
              clearInterval(autoClickInterval);
              autoClickInterval = null;
            }
          }
        };

        element.addEventListener('drop', handleDrop);
        element.addEventListener('dragover', handleDragOver);
        element.addEventListener('dragenter', handleDragEnter);
        element.addEventListener('dragleave', handleDragLeave);

        if ('placeholder' in element) {
          element.placeholder = placeholder;
        }

        return () => {
          element.removeEventListener('drop', handleDrop);
          element.removeEventListener('dragover', handleDragOver);
          element.removeEventListener('dragenter', handleDragEnter);
          element.removeEventListener('dragleave', handleDragLeave);
          element.removeAttribute('data-drop-enabled');
          if (autoClickInterval) {
            clearInterval(autoClickInterval);
          }
        };
      }
    };

    const timer = setTimeout(setupDropZone, 200);

    return () => {
      clearTimeout(timer);
    };
  }, [formInstance, fieldName, selector, placeholder, enabled, setIsFormDirty]);
};

const schemaToTreeData = (properties: any, definitions: any, parentKey = ''): any[] => {
  if (!properties) return [];
  return Object.entries(properties).map(([key, value]: [string, any]) => {
    const nodeKey = parentKey ? `${parentKey}.${key}` : key;
    if (value.type === 'object' && value.properties) {
      return {
        title: key,
        key: nodeKey,
        children: Object.keys(value.properties).map((childKey) => ({
          title: childKey,
          key: nodeKey + ':' + childKey,
          isLeaf: true
        }))
      };
    }
    if (value.type === 'array' && value.items && value.items.type === 'object' && value.items.properties) {
      return {
        title: key,
        key: nodeKey,
        children: Object.keys(value.items.properties).map((childKey) => ({
          title: childKey,
          key: nodeKey + ':' + childKey,
          isLeaf: true
        }))
      };
    }
    if ((value.type === 'object' || value.type === 'array') && value.items && value.items.$ref) {
      const refKey = value.items.$ref.replace('#/definitions/', '');
      const def = definitions?.[refKey];
      if (def && def.properties) {
        return {
          title: key,
          key: nodeKey,
          children: Object.keys(def.properties).map((childKey) => ({
            title: childKey,
            key: nodeKey + ':' + childKey,
            isLeaf: true
          }))
        };
      }
    }
    if (value.$ref) {
      const refKey = value.$ref.replace('#/definitions/', '');
      const def = definitions?.[refKey];
      if (def && def.properties) {
        return {
          title: key,
          key: nodeKey,
          children: Object.keys(def.properties).map((childKey) => ({
            title: childKey,
            key: nodeKey + ':' + childKey,
            isLeaf: true
          }))
        };
      }
    }
    return {
      title: key,
      key: nodeKey,
      isLeaf: true
    };
  });
};

const ClauseFieldPalette: React.FC<ClauseFieldPaletteProps> = ({
  style,
  clauseAppliedTo,
  fontPickerProps,
  formInstance,
  showFontPicker = true,
  enableDropZone = true,
  dropTargetFieldName = 'clauseText',
  dropPlaceholder = 'Enter clause text... (Drag fields here from Insert Fields panel)',
  setIsFormDirty
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const watchedClauseAppliedTo = Form.useWatch('clauseAppliedTo', formInstance);
  const finalClauseAppliedTo = watchedClauseAppliedTo || clauseAppliedTo;

  useDropZone({
    formInstance,
    fieldName: dropTargetFieldName,
    placeholder: dropPlaceholder,
    enabled: enableDropZone,
    setIsFormDirty
  });

  useEffect(() => {
    if (containerRef.current) {
      const formItem = containerRef.current.closest('.ant-form-item') as HTMLElement;
      const formControl = formItem.querySelector('.ant-form-item-control') as HTMLElement;

      if (formControl) {
        formControl.style.display = 'none';
      }

      return () => {
        if (formControl) {
          formControl.style.display = 'none';
        }
      };
    }
  }, []);

  const getMetabenchObject = useGetMetabenchObjByNameQuery({
    pathName: `entity-schema`,
    name: 'Contract'
  });

  let fieldTypes: { label: string; value: string }[] = [];
  if (getMetabenchObject.data && Array.isArray(getMetabenchObject.data)) {
    //eslint-disable-next-line
    fieldTypes = getMetabenchObject.data.map((fieldObj: any) => ({
      label: fieldObj.name ? `${fieldObj.name} (${fieldObj.type})` : fieldObj.type,
      type: fieldObj.type,
      value: fieldObj.id
    }));
  }

  const selectedSchema = useMemo(() => {
    if (!getMetabenchObject.data || !Array.isArray(getMetabenchObject.data)) return null;

    const selectedItem = getMetabenchObject.data.find((item: any) => item.type === finalClauseAppliedTo);

    let schemaObj = selectedItem?.schema;
    if (typeof schemaObj === 'string') {
      try {
        const parsed = JSON.parse(schemaObj);
        schemaObj = Array.isArray(parsed) ? parsed[0] : parsed;
        if (schemaObj && schemaObj.schema) {
          schemaObj = schemaObj.schema;
        }
      } catch (e) {
        schemaObj = null;
      }
    }
    let definitions = schemaObj?.definitions;
    return { properties: schemaObj?.properties, definitions };
  }, [getMetabenchObject.data, finalClauseAppliedTo]);

  const sortTreeData = useCallback(
    (nodes: any[]): any[] =>
      sortBy(nodes, (node) => String(node.title).toLowerCase()).map((node) =>
        node.children ? { ...node, children: sortTreeData(node.children) } : node
      ),
    []
  );

  const treeData = useMemo(() => {
    if (!selectedSchema) return [];
    const unsorted = schemaToTreeData(selectedSchema.properties, selectedSchema.definitions);
    return sortTreeData(unsorted);
  }, [selectedSchema, sortTreeData]);

  const enhancedTreeData = useMemo(() => {
    const makeNodeDraggable = (node: any): any => ({
      ...node,
      title: (
        <DraggableField
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData('text/plain', `<<${node.key}>>`);
            e.dataTransfer.setData(
              'application/json',
              JSON.stringify({
                fieldKey: node.key,
                fieldName: typeof node.title === 'string' ? node.title : node.key,
                fieldValue: `<<${node.key}>>`
              })
            );
            e.dataTransfer.effectAllowed = 'copy';
          }}
        >
          <DragIcon>⋮⋮</DragIcon>
          <span style={{ flex: 1 }}>{typeof node.title === 'string' ? node.title : node.key}</span>
          {node.isLeaf && <FieldType>Field</FieldType>}
        </DraggableField>
      ),
      children: node.children?.map(makeNodeDraggable)
    });

    return treeData.map(makeNodeDraggable);
  }, [treeData]);

  return (
    <Container ref={containerRef} style={style}>
      {showFontPicker && (
        <>
          <SectionTitle>Select Font</SectionTitle>
          {fontPickerProps && (
            <StyledSelect
              value={fontPickerProps.value}
              onChange={(value) => fontPickerProps.onChange(value as string)}
              options={getFontFamilyOptions()}
              style={{ width: '100%', marginBottom: 16 }}
              placeholder="Select font"
              showSearch
            />
          )}
        </>
      )}

      <SectionTitle>
        Insert Fields
        <Badge>Applied To: {finalClauseAppliedTo || 'None'}</Badge>
      </SectionTitle>

      <Instruction>🖱️ Drag fields below to clause text area</Instruction>

      {getMetabenchObject.isLoading ? (
        <Spin />
      ) : selectedSchema ? (
        <TreePanel>
          {treeData.length > 0 ? (
            <Tree treeData={enhancedTreeData} blockNode showLine={false} showIcon={false} selectable={false} />
          ) : (
            <EmptyText>📭 No fields in schema.</EmptyText>
          )}
        </TreePanel>
      ) : (
        <EmptyText>⚠️ No schema found for {finalClauseAppliedTo}.</EmptyText>
      )}
    </Container>
  );
};

export default ClauseFieldPalette;
