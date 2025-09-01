'use client';

import React, { useEffect, useState } from 'react';

import { FolderOutlined, PlusOutlined } from '@ant-design/icons';
import { defaultDropAnimationSideEffects, DragOverlay, DropAnimation } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Flex, Radio, theme } from 'antd';
import { uniqueId } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import styled from 'styled-components';

import Loading from '@/components/common/loading/Loading';
import { Text, Title } from '@/components/custom/Typography';
import { SidebarField } from '@/components/dashboard/DynamicSidebarLeft';
import { Field } from '@/components/dynamic/components/editor/Container';
import { RowContainer } from '@/components/dynamic/components/editor/RowContainer';
import PreviewPage from '@/components/dynamic/components/preview/Preview';
import DynamicLayout from '@/components/dynamic/DynamicLayout';
import useAppDispatch from '@/hooks/useAppDispatch';
import useAppSelector from '@/hooks/useAppSelector';
import useDynamic from '@/hooks/useDynamic';
import { useGetDynamicLayoutByIdQuery } from '@/redux/actions/dynamicAPI';
import { setDataDynamicLayout, setIsShowElements } from '@/redux/silces/dynamic/dynamicSlice';

type Props = { params: Params };

const StyledContainer = styled(Flex)`
  border-color: ${(props) => props.theme.antd.colorBorder};
`;

const StyledDragWidgetContainer = styled(StyledContainer)`
  border-radius: 8px;
  border: 2px dashed ${(props) => props.theme.antd.colorBorder};
`;

const StyledWidget = styled('div')`
  background: ${(props) => props.theme.antd.colorTextDescription};

  &:hover {
    background: ${(props) => props.theme.antd.colorPrimary};
  }
`;

const dropAnimation: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.5'
      }
    }
  })
};

const structureOptions = [
  { id: '1', widths: [100] },
  { id: '2', widths: [50, 50] },
  { id: '3', widths: [100, 100, 100] },
  { id: '4', widths: [25, 25, 25, 25] },
  { id: '5', widths: [40, 60] },
  { id: '6', widths: [60, 40] },
  { id: '7', widths: [25, 25, 50] },
  { id: '8', widths: [50, 25, 25] },
  { id: '9', widths: [25, 50, 25] },
  { id: '10', widths: [20, 20, 20, 20, 20] },
  { id: '11', widths: [16.67, 16.67, 16.67, 16.67, 16.67, 16.67] },
  { id: '12', widths: [20, 60, 20] }
];

const DynamicPage: React.FC<Props> = ({ params }) => {
  const { dynamicId } = params;
  const { token }: any = theme.useToken();
  const dispatch = useAppDispatch();
  const { rows, activeSidebarField, activeField, updateData } = useDynamic();

  const [isShowDragGrid, setShowDragGrid] = useState(false);
  const [hoveredOptionId, setHoveredOptionId] = useState<string | null>(null);

  const isPreview: any = useAppSelector((state) => state.dynamic.isPreview);
  const isShowElements: any = useAppSelector((state) => state.dynamic.isShowElements);

  const { data: dynamicData, isLoading: isLoadingDynamicLayout } = useGetDynamicLayoutByIdQuery(
    { id: dynamicId },
    { skip: !dynamicId }
  );

  useEffect(() => {
    const editedLayout = dynamicData?.layout || [];
    updateData((draft: any) => {
      draft.rows = editedLayout;
    });
    // eslint-disable-next-line
  }, [dynamicData]);

  useEffect(() => {
    if (rows) {
      const currentDynamicData = {
        ...dynamicData,
        layout: rows
      };
      dispatch(setDataDynamicLayout(currentDynamicData));
    }
    // eslint-disable-next-line
  }, [rows]);

  const handleAddStructure = (widths: number[]) => {
    updateData((draft: any) => {
      const newRow = {
        id: uniqueId('row-'),
        canvases: widths.map((index) => ({
          id: uniqueId(`canvas-${index}-`),
          fields: []
        })),
        structureWidths: widths
      };

      draft.rows.push(newRow);
    });

    setShowDragGrid(false);
    setHoveredOptionId(null);

    if (!isShowElements) dispatch(setIsShowElements(true));
  };

  const renderStructureOptions = () => (
    <Flex wrap="wrap" gap={32} justify="center" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)' }}>
      {structureOptions.map((option) => (
        <Flex
          key={option.id}
          className="w-[100px] h-[50px] cursor-pointer"
          gap={2}
          onClick={() => handleAddStructure(option.widths)}
          onMouseEnter={() => setHoveredOptionId(option.id)}
          onMouseLeave={() => setHoveredOptionId(null)}
        >
          {option.widths.map((width, index) => (
            <StyledWidget
              key={index}
              style={{
                background: hoveredOptionId === option.id ? token.colorPrimary : token.colorTextDescription,
                transition: 'background 0.3s',
                width: `${width}%`
              }}
            />
          ))}
        </Flex>
      ))}
    </Flex>
  );

  return (
    <>
      {isLoadingDynamicLayout && <Loading />}
      <DynamicLayout>
        <Flex vertical gap={16} className="w-full h-full overflow-auto section-wrapper">
          {isPreview ? (
            <PreviewPage />
          ) : (
            <>
              <StyledContainer vertical gap={16}>
                <SortableContext strategy={verticalListSortingStrategy} items={rows.map((row: any) => row.id)}>
                  {rows.map((row: any, index: number) => (
                    <RowContainer key={row.id} row={row} index={index} />
                  ))}
                </SortableContext>
              </StyledContainer>
              <StyledDragWidgetContainer justify="center" align="center" className="p-[64px]">
                {!isShowDragGrid ? (
                  <Flex vertical gap={12} justify="center" align="center">
                    <Radio.Group size="large" value="none">
                      <Radio.Button value="add" onClick={() => setShowDragGrid(true)}>
                        <PlusOutlined />
                      </Radio.Button>
                      <Radio.Button value="folder">
                        <FolderOutlined />
                      </Radio.Button>
                    </Radio.Group>
                    <Text level={2}>Drag Widget Here</Text>
                  </Flex>
                ) : (
                  <Flex vertical gap={32} align="center" justify="center">
                    <Title level={4} style={{ color: token.colorTextDescription }}>
                      SELECT YOUR STRUCTURE
                    </Title>
                    {renderStructureOptions()}
                  </Flex>
                )}
              </StyledDragWidgetContainer>
            </>
          )}
        </Flex>
        <DragOverlay dropAnimation={dropAnimation} style={{ color: token.colorTextBg }}>
          {activeSidebarField ? <SidebarField overlay field={activeSidebarField} /> : null}
          {activeField ? <Field overlay field={activeField} /> : null}
        </DragOverlay>
      </DynamicLayout>
    </>
  );
};

export default DynamicPage;
