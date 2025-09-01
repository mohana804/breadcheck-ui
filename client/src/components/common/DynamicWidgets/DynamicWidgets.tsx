import React, { useState, useEffect } from 'react';

import { FullscreenOutlined, MenuFoldOutlined, MoreOutlined } from '@ant-design/icons';
import { Card, Flex, Dropdown, Menu, theme } from 'antd';
import { Form } from 'antd';
import Image from 'next/image';
import { DndProvider, useDrop } from 'react-dnd';
import { useDrag } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import styled from 'styled-components';
import { v4 as uuidv4 } from 'uuid';

import CollapseBox from '@/components/common/form/CollapseBox';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import { getInfoCardMetadata } from '@/components/common/metadata/workspace/inforCard';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { FieldDataTypes } from '@/constants/app';
import { THEME } from '@/theme';
import { IMetadata } from '@/types/common';

import { renderWidgetContent } from './widgets';

const StyledCard = styled(Card)`
  background-color: ${(props) => props.theme.antd.colorBackground} !important;
  box-shadow: ${(props) =>
    props.theme.antd.mode === THEME.DARK ? '0px 10px 20px 0px #FFFFFF0F' : '0px 10px 20px 0px #0000000F'};
`;

const WidgetPanel = styled.div<{ $collapsed: boolean }>`
  width: ${(props) => (props.$collapsed ? '0px' : '320px')};
  overflow-y: auto;
  background: ${(props) => props.theme.antd.colorBackground};
  border-radius: 8px;
  padding: ${(props) => (props.$collapsed ? '0px' : '16px')};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition:
    width 0.2s,
    padding 0.2s;
  box-shadow: ${(props) =>
    props.theme.antd.mode === THEME.DARK ? '0px 10px 20px 0px #FFFFFF0F' : '0px 10px 20px 0px #0000000F'};
`;

const CanvasPanel = styled.div<{ $isPreviewMode: boolean }>`
  flex: 1;
  overflow: auto;
  background: ${(props) => props.theme.antd.colorBackground};
  border: ${(props) => (props.$isPreviewMode ? 'unset' : `1px solid ${props.theme.antd.colorBorder}`)};
  border-radius: 8px;
  display: flex;
  justify-content: center;
  position: relative;
  padding: ${(props) => (props.$isPreviewMode ? 'unset' : '16px')};
`;

const WidgetCard = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f5f6fa;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.03);
`;

const DropZone = styled.div<{ $active: boolean }>`
  width: 100%;
  border: ${(props) => `2px dashed ${props.$active ? props.theme.antd.colorPrimary : props.theme.antd.colorBorder}`};
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
  transition: border 0.2s;
  padding: 16px;
`;

const LayoutContainer = styled(Flex)<{ $collapsed: boolean; $isPreviewMode: boolean }>`
  flex: 1;
  padding: 16px;
  border-radius: 8px;
  border: ${(props) => (props.$isPreviewMode ? `1px solid ${props.theme.antd.colorBorder}` : 'unset')};
  background: ${(props) => (props.$isPreviewMode ? props.theme.antd.colorBackground : props.theme.antd.colorBoxShadow)};
  gap: ${(props) => (props.$collapsed ? '0px' : '16px')};
  transition: gap 0.2s;
  height: 100%;
  overflow: hidden;
  position: relative;
`;

const PreviewSidebarItem = styled(Flex)`
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  &:hover {
    background: ${(props) => props.theme.antd.colorPrimaryBg};
  }
`;

const WidgetListTitle = styled.div`
  font-weight: 600;
  font-size: 18px;
  margin-bottom: 16px;
`;

const DraggableWidgetWrapper = styled.div<{ $isDragging: boolean }>`
  opacity: ${(props) => (props.$isDragging ? 0.5 : 1)};
  cursor: move;
`;

const CanvasWidgetWrapper = styled(Card)<{
  $isDragging: boolean;
  $isOver: boolean;
  $canDrop: boolean;
}>`
  cursor: move;
  opacity: ${(props) => (props.$isDragging ? 0.3 : 1)};
  border: ${(props) => (props.$isOver && props.$canDrop ? `2px dashed ${props.theme.antd.colorPrimary}` : 'none')};
  border-radius: 8px;
  background: ${(props) => (props.$isDragging ? '#fafbff' : 'transparent')};
  transition: border 0.2s;

  & > .ant-card-body {
    padding: 0px;
  }
`;

const WidgetDropCanvasContainer = styled(Flex)`
  width: 100%;
  height: fit-content;
`;

const WidgetName = styled.div`
  font-weight: 500;
`;

const WidgetDescription = styled.div`
  font-size: 12px;
  color: #888;
  margin-top: 4px;
`;

const WidgetPanelDropdownIcon = styled.div<{ $collapsed: boolean }>`
  position: absolute;
  transform: ${(props) => (props.$collapsed ? 'translate(-10px, -38%)' : 'translate(290px, -100%)')};
  z-index: 2;
  border-radius: 100%;
  cursor: pointer;
  padding: 4px;
  transition: transform 0.2s;
  background: ${(props) => props.theme.antd.colorPrimaryBg};
`;

const WidgetCardDropdownIcon = styled.div<{ $active: boolean }>`
  border-radius: 8px;
  cursor: pointer;
  padding: 4px;
  width: 32px;
  height: 32px;
  display: flex;
  justify-content: center;
  color: ${(props) => (props.$active ? props.theme.antd.colorTextBtn : props.theme.antd.colorTextBg)};
  background: ${(props) => (props.$active ? props.theme.antd.colorPrimary : 'transparent')};
  transition: background 0.2s color 0.2s;
`;

export type Widget = {
  key: string;
  name: string;
  description?: string;
  icon: string;
  category?: string;
};

type DragItem = {
  type: 'widget';
  widget: Widget;
  fromCanvas?: boolean;
  index?: number;
};

type Options = {
  label: string;
  value: string;
};

type CanvasWidgetInstance = {
  id: string;
  type: string;
  data: {
    id: string;
    title?: string;
    visibility?: string;
    description?: string;
    [key: string]: any; // Allow any additional data from API
  };
  mode: 'edit' | 'view';
};

interface DynamicWidgetsProps {
  widgetList: Widget[];
  widgetPanelOptions: Options[];
  defaultWidgetPanelValue?: string;
  renderWidgetFilters?: () => React.ReactNode;
  onWidgetPanelChange?: (value: string) => void; // eslint-disable-line
  isPreviewMode?: boolean;
  onWidgetsChange?: (widgets: CanvasWidgetInstance[]) => void; // eslint-disable-line
  initialWidgets?: CanvasWidgetInstance[];
}

function DraggableWidgetCard({ widget, children }: { widget: Widget; children: React.ReactNode }) {
  const [{ isDragging }, drag] = useDrag({
    type: 'widget',
    item: { type: 'widget', widget },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  });
  return (
    <DraggableWidgetWrapper ref={drag as unknown as React.Ref<HTMLDivElement>} $isDragging={isDragging}>
      {children}
    </DraggableWidgetWrapper>
  );
}

function CanvasWidget({
  widget,
  index,
  moveWidget,
  onDropNewWidget,
  children
}: {
  widget: Widget;
  index: number;
  moveWidget: (from: number, to: number) => void; // eslint-disable-line
  onDropNewWidget: (widget: Widget, to: number) => void; // eslint-disable-line
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [{ isOver, canDrop }, drop] = useDrop<DragItem, void, { isOver: boolean; canDrop: boolean }>({
    accept: 'widget',
    drop: (item) => {
      if (item.fromCanvas) {
        if (typeof item.index === 'number' && item.index !== index) {
          moveWidget(item.index, index);
        }
      } else {
        onDropNewWidget(item.widget, index);
      }
    },
    canDrop: (item) => {
      if (item.fromCanvas && typeof item.index === 'number') {
        return item.index !== index;
      }
      return true;
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
      canDrop: monitor.canDrop()
    })
  });
  const [{ isDragging }, drag] = useDrag({
    type: 'widget',
    item: { type: 'widget', widget, fromCanvas: true, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  });
  drag(drop(ref));
  return (
    <CanvasWidgetWrapper ref={ref} $isDragging={isDragging} $isOver={isOver} $canDrop={canDrop}>
      {children}
    </CanvasWidgetWrapper>
  );
}

// eslint-disable-next-line no-unused-vars
function CanvasDropZone({ onDropNewWidget }: { onDropNewWidget: (widget: Widget, to: number) => void }) {
  // eslint-disable-line
  const [{ isOver, canDrop }, drop] = useDrop<DragItem, void, { isOver: boolean; canDrop: boolean }>({
    accept: 'widget',
    drop: (item) => {
      onDropNewWidget(item.widget, -1);
    },
    collect: (monitor) => ({
      isOver: monitor.isOver({ shallow: true }),
      canDrop: monitor.canDrop()
    })
  });
  return (
    <DropZone ref={drop as unknown as React.Ref<HTMLDivElement>} $active={isOver && canDrop}>
      <div style={{ color: '#bfbfbf', textAlign: 'center', width: '100%' }}>
        <Empty type="illustration" description="Drag widget here" />
      </div>
    </DropZone>
  );
}

function getDataBindingMetadata(): IMetadata[] {
  return [
    {
      name: 'fieldName',
      label: 'Field Name',
      isViewable: true,
      isEditable: false,
      type: 'text',
      minWidth: 200,
      flex: 1,
      cellClass: 'font-bold'
    },
    {
      name: 'mappedField',
      label: 'Mapped Field',
      isViewable: true,
      isEditable: false,
      type: 'text',
      minWidth: 200,
      flex: 1
    }
  ];
}

const dataBindingData = [
  { key: '1', fieldName: 'Contract Value', mappedField: 'contract_total_value' },
  { key: '2', fieldName: 'Expiry Date', mappedField: 'contract_end_date' },
  { key: '3', fieldName: 'Status', mappedField: 'status' },
  { key: '4', fieldName: 'Signatory', mappedField: 'signatory' }
];

const sampleTableData = [
  {
    key: '1',
    quoteId: 'QT-001',
    customerName: 'John Doe',
    amount: 5000,
    status: 'Pending',
    createdDate: new Date(2024, 2, 20)
  },
  {
    key: '2',
    quoteId: 'QT-002',
    customerName: 'Jane Smith',
    amount: 7500,
    status: 'Approved',
    createdDate: new Date(2024, 2, 19)
  },
  {
    key: '3',
    quoteId: 'QT-003',
    customerName: 'Mike Johnson',
    amount: 3200,
    status: 'Rejected',
    createdDate: new Date(2024, 2, 18)
  }
];

function WidgetDropCanvas({
  widgets,
  onDrop,
  moveWidget,
  renderExtra,
  handleSaveWidget,
  handleCancelWidget
}: {
  widgets: CanvasWidgetInstance[];
  onDrop?: (widget: Widget, to: number) => void; // eslint-disable-line
  moveWidget?: (from: number, to: number) => void; // eslint-disable-line
  renderExtra: (idx: number) => React.ReactNode; // eslint-disable-line
  handleSaveWidget: (idx: number, values: any) => void; // eslint-disable-line
  handleCancelWidget: (idx: number) => void; // eslint-disable-line
}) {
  const { token } = theme.useToken();
  if (widgets.length === 0) {
    return onDrop ? <CanvasDropZone onDropNewWidget={onDrop} /> : null;
  }

  return (
    <WidgetDropCanvasContainer vertical gap={16}>
      {widgets.map((w, idx) => (
        <React.Fragment key={w.type + idx}>
          {moveWidget && onDrop ? (
            <CanvasWidget
              widget={{ key: w.type, name: w.type, icon: '' }}
              index={idx}
              moveWidget={moveWidget}
              onDropNewWidget={onDrop}
            >
              {w.mode === 'edit' ? (
                <StyledCard>
                  <Form layout="vertical" initialValues={w.data} onFinish={(values) => handleSaveWidget(idx, values)}>
                    <CollapseBox title="Details" showOnLeft noBorderBox>
                      <FormItemsRenderer fields={getInfoCardMetadata()} />
                    </CollapseBox>
                    <CollapseBox title="Data Binding" showOnLeft noBorderBox>
                      <Table
                        table={{
                          rowData: dataBindingData,
                          columnDefs: mapTableColumns({ fields: getDataBindingMetadata() }),
                          suppressRowClickSelection: true,
                          domLayout: 'autoHeight',
                          headerHeight: 48,
                          rowHeight: 48
                        }}
                      />
                    </CollapseBox>
                    <Flex justify="end" gap={8} style={{ marginTop: 16 }}>
                      <Button onClick={() => handleCancelWidget(idx)}>Cancel</Button>
                      <Button type="primary" htmlType="submit">
                        Save
                      </Button>
                    </Flex>
                  </Form>
                </StyledCard>
              ) : (
                renderWidgetContent({
                  type: w.type,
                  data: w.data,
                  token,
                  extra: renderExtra(idx)
                })
              )}
            </CanvasWidget>
          ) : (
            renderWidgetContent({
              type: w.type,
              data: w.data,
              token,
              extra: renderExtra(idx)
            })
          )}
        </React.Fragment>
      ))}
      {onDrop && <CanvasDropZone onDropNewWidget={onDrop} />}
    </WidgetDropCanvasContainer>
  );
}

export const DynamicWidgets: React.FC<DynamicWidgetsProps> = ({
  widgetList,
  widgetPanelOptions,
  defaultWidgetPanelValue = 'overview',
  renderWidgetFilters,
  onWidgetPanelChange,
  isPreviewMode = false,
  onWidgetsChange,
  initialWidgets
}) => {
  const [canvasWidgets, setCanvasWidgets] = useState<CanvasWidgetInstance[]>([]);
  const [activeDropdownIdx, setActiveDropdownIdx] = useState<number | null>(null);
  const [panelCollapsed, setPanelCollapsed] = useState(false);

  // Initialize widgets when initialWidgets changes
  useEffect(() => {
    if (initialWidgets && initialWidgets.length > 0) {
      setCanvasWidgets(initialWidgets);
    }
  }, [initialWidgets]);

  // Group widgets by category
  const groupedWidgets = widgetList.reduce(
    (acc, widget) => {
      const category = widget.category || 'Uncategorized';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(widget);
      return acc;
    },
    {} as Record<string, Widget[]>
  );

  const handleDropWidget = (widget: Widget, to: number) => {
    setCanvasWidgets((prev) => {
      const widgetId = uuidv4();
      const instance: CanvasWidgetInstance = {
        id: widgetId,
        type: widget.key,
        data: {
          id: widgetId,
          title: widget.name,
          visibility: 'Public',
          description: widget.description,
          // Add any additional data needed for the widget type
          ...(widget.key === 'barChart' && {
            chartData: [
              { type: 'Category A', value: 30 },
              { type: 'Category B', value: 50 },
              { type: 'Category C', value: 20 }
            ]
          }),
          ...(widget.key === 'pieChart' && {
            chartData: [
              { type: 'Category A', value: 30 },
              { type: 'Category B', value: 50 },
              { type: 'Category C', value: 20 }
            ]
          }),
          ...(widget.key === 'tableGrid' && {
            tableData: sampleTableData
          })
        },
        mode: 'edit' as const
      };
      const newWidgets = to === -1 ? [...prev, instance] : [...prev.slice(0, to), instance, ...prev.slice(to)];
      onWidgetsChange?.(newWidgets);
      return newWidgets;
    });
  };

  const moveWidget = (from: number, to: number) => {
    setCanvasWidgets((prev) => {
      if (from === to) return prev;
      const updated = [...prev];
      const [removed] = updated.splice(from, 1);
      updated.splice(to, 0, removed);
      onWidgetsChange?.(updated);
      return updated;
    });
  };

  const handleAddWidget = (widget: Widget) => {
    const widgetId = uuidv4();
    setCanvasWidgets((prev) => {
      const newWidgets = [
        ...prev,
        {
          id: widgetId,
          type: widget.key,
          data: {
            id: widgetId,
            title: widget.name,
            description: widget.description,
            visibility: 'Public',
            ...(widget.key === 'barChart' && {
              chartData: [
                { type: 'Category A', value: 30 },
                { type: 'Category B', value: 50 },
                { type: 'Category C', value: 20 }
              ]
            }),
            ...(widget.key === 'pieChart' && {
              chartData: [
                { type: 'Category A', value: 30 },
                { type: 'Category B', value: 50 },
                { type: 'Category C', value: 20 }
              ]
            }),
            ...(widget.key === 'timeSeriesChart' && {
              chartData: [
                { date: '2024-01-01', value: 750 },
                { date: '2024-01-05', value: 760 },
                { date: '2024-01-10', value: 780 }
              ]
            }),
            ...(widget.key === 'tableGrid' && {
              tableData: sampleTableData
            })
          },
          mode: 'edit' as const
        }
      ];
      onWidgetsChange?.(newWidgets);
      return newWidgets;
    });
  };

  const deleteWidget = (idx: number) => {
    setCanvasWidgets((prev) => {
      const newWidgets = prev.filter((_, i) => i !== idx);
      onWidgetsChange?.(newWidgets);
      return newWidgets;
    });
  };

  const renderExtra = (idx: number) => {
    if (isPreviewMode) return null;

    const menu = (
      <Menu>
        <Menu.Item key="delete" danger onClick={() => deleteWidget(idx)}>
          Delete
        </Menu.Item>
      </Menu>
    );
    return (
      <Flex gap={16} className="cursor-pointer">
        <FullscreenOutlined />
        <Dropdown
          key={idx}
          overlay={menu}
          trigger={['click']}
          placement="bottomRight"
          onVisibleChange={(visible) => setActiveDropdownIdx(visible ? idx : null)}
        >
          <WidgetCardDropdownIcon $active={activeDropdownIdx === idx}>
            <MoreOutlined />
          </WidgetCardDropdownIcon>
        </Dropdown>
      </Flex>
    );
  };

  const handleSaveWidget = (idx: number, values: any) => {
    setCanvasWidgets((prev) => {
      const newWidgets = prev.map((w, i) => {
        if (i === idx) {
          return {
            ...w,
            data: {
              ...w.data,
              ...values
            },
            mode: 'view' as const
          };
        }
        return w;
      });
      onWidgetsChange?.(newWidgets);
      return newWidgets;
    });
  };

  const handleCancelWidget = (idx: number) => {
    setCanvasWidgets((prev) => {
      const newWidgets = prev.filter((_, i) => i !== idx);
      onWidgetsChange?.(newWidgets);
      return newWidgets;
    });
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <LayoutContainer $collapsed={panelCollapsed} $isPreviewMode={isPreviewMode}>
        <WidgetPanel $collapsed={panelCollapsed}>
          <WidgetPanelDropdownIcon $collapsed={panelCollapsed}>
            <MenuFoldOutlined onClick={() => setPanelCollapsed((prev) => !prev)} />
          </WidgetPanelDropdownIcon>
          {!panelCollapsed &&
            (isPreviewMode ? (
              <Flex vertical gap={4}>
                {widgetPanelOptions.map((option) => (
                  <PreviewSidebarItem key={option.value} onClick={() => onWidgetPanelChange?.(option.value)}>
                    {option.label}
                  </PreviewSidebarItem>
                ))}
              </Flex>
            ) : (
              <>
                <Flex justify="space-between" align="start">
                  <WidgetListTitle>Add a widget</WidgetListTitle>
                  <GenericFormItem
                    field={{
                      size: 'small',
                      name: 'widgetPanel',
                      type: FieldDataTypes.picklist,
                      hide: false,
                      isEditable: true,
                      rules: [{ required: true }],
                      isViewable: true,
                      options: widgetPanelOptions,
                      defaultValue: defaultWidgetPanelValue,
                      onChange: onWidgetPanelChange,
                      span: 6
                    }}
                    hideLabel
                  />
                </Flex>
                {renderWidgetFilters?.()}
                {Object.entries(groupedWidgets).map(([category, widgets]) => {
                  const renderWidgets = widgets.map((widget) => (
                    <DraggableWidgetCard key={widget.key} widget={widget}>
                      <WidgetCard>
                        <Flex vertical>
                          <Image src={widget.icon} alt={widget.name} width={80} height={40} />
                          <Button
                            className="w-full"
                            size="small"
                            type="primary"
                            onClick={() => handleAddWidget(widget)}
                          >
                            Add
                          </Button>
                        </Flex>
                        <div style={{ flex: 1 }}>
                          <WidgetName>{widget.name}</WidgetName>
                          <WidgetDescription>{widget.description}</WidgetDescription>
                        </div>
                      </WidgetCard>
                    </DraggableWidgetCard>
                  ));

                  if (category === 'Uncategorized') {
                    return renderWidgets;
                  }
                  return (
                    <CollapseBox key={category} title={category} titleLevel={5} noBorderBox>
                      {renderWidgets}
                    </CollapseBox>
                  );
                })}
              </>
            ))}
        </WidgetPanel>
        <CanvasPanel $isPreviewMode={isPreviewMode}>
          <WidgetDropCanvas
            widgets={canvasWidgets}
            onDrop={isPreviewMode ? undefined : handleDropWidget}
            moveWidget={isPreviewMode ? undefined : moveWidget}
            renderExtra={renderExtra}
            handleSaveWidget={handleSaveWidget}
            handleCancelWidget={handleCancelWidget}
          />
        </CanvasPanel>
      </LayoutContainer>
    </DndProvider>
  );
};
