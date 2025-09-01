import React, { useContext, useEffect, useState } from 'react';

import { Card, Col, Flex, GlobalToken, Row, Space, Tag, theme } from 'antd';
import { filter, isEmpty, startCase } from 'lodash';
import { TbCircleLetterC } from 'react-icons/tb';
import styled from 'styled-components';

import { Text } from '@/components/custom/Typography';
import { FieldDataTypes, FieldTypes } from '@/constants/app';
import { ThemeContext } from '@/contexts/ThemeContext';
import { mapEntityColors, mapEntityIcon } from '@/helpers/common/icon';
import { THEME } from '@/theme';
import { IMetadata } from '@/types/common';
import { removeIdCharacterInLabel } from '@/utils/commonUtils';
import { formatCurrency } from '@/utils/currency';
import { convertDateToReadableFormat } from '@/utils/dateUtils';
import { mapSelectionValue } from '@/utils/selection';
import { splitTagObjects, splitKvTagObjects } from '@/utils/tag';

const FieldCol = styled(Col)`
  height: 30px;
  display: flex;
  align-items: center;
  padding-inline: 8px;
`;

const StyledCard = styled(Card)`
  background-color: ${(props) => props.theme.antd.colorBackground} !important;
`;

export const DetailRendererRow = styled(Flex)`
  padding: ${(props) => props.theme.antd?.paddingSM}px;
  background: transparent;
  border-radius: 8px;
  align-items: center;
`;

export const DetailRendererItem = styled(Flex)`
  flex: 1;
  overflow-x: hidden;
  padding-right: ${(props) => props.theme.antd?.paddingSM}px;
  justify-content: space-between;
`;

type Props = {
  items: IMetadata[];
  numCols?: number;
  objectDetail: any;
  selectionMap: any;
  isShowLink?: boolean;
};

const DetailRenderer: React.FC<Props> = ({ items, numCols = 2, objectDetail, selectionMap, isShowLink = false }) => {
  const [groupedItems, setGroupedItems] = useState<any[]>([]);
  const { token }: any = theme.useToken();
  const { theme: currentTheme } = useContext(ThemeContext);

  useEffect(() => {
    if (!isEmpty(items)) {
      const viewableFlds = filter(items, (e) => e?.isViewable);
      // const customFlds = filter(items, (e) => e?.fieldType === FieldTypes.custom);
      // const allFlds = [...viewableFlds, ...(customFlds ?? [])];
      const allFlds = [...viewableFlds];
      // Group items into arrays based on itemsPerGroup
      const groupedFlds = [];
      for (let i = 0; i < allFlds.length; i += numCols) {
        let group = allFlds.slice(i, i + numCols);
        // Fill the group with placeholder items if it has less than numCols items
        while (group.length < numCols) {
          group.push({
            name: '',
            type: FieldDataTypes.empty,
            hide: true,
            isEditable: true,
            isViewable: false,
            span: 1
          });
        }
        groupedFlds.push(group);
      }
      setGroupedItems(groupedFlds);
    }
  }, [numCols, items]);

  const mapDetailRenderer = ({ fieldMetadata }: { fieldMetadata: IMetadata }) => {
    const data = objectDetail?.[fieldMetadata?.name?.toString()];
    if (fieldMetadata?.isRelatedEntity) {
      const relatedId = fieldMetadata.relatedEntityId ? objectDetail?.[fieldMetadata.relatedEntityId] : '';
      return (
        <div className="cursor-pointer" onClick={() => window.open(`${fieldMetadata?.pathToObject}/${relatedId}`)}>
          {isShowLink ? (
            <span className={currentTheme === THEME.DARK ? 'text-primary-dark' : 'text-primary-light'}>{data}</span>
          ) : data ? (
            generateEntityTag(fieldMetadata.relatedEntityType, data)
          ) : (
            <span></span>
          )}
        </div>
      );
    }

    if (fieldMetadata.name === 'status' && data === 'InProgress') {
      return <span style={{ color: token.colorError }}>{data}</span>;
    }

    if (fieldMetadata?.entityType === 'annualRevenue') {
      return formatCurrency(data);
    }

    switch (fieldMetadata?.type || fieldMetadata?.fieldDataType?.toLowerCase()) {
      case FieldDataTypes.checkbox:
        return data ? <Tag color="success">Yes</Tag> : <Tag color="error">No</Tag>;
      case FieldDataTypes.date:
      case FieldDataTypes.datetime:
        return data && data !== 0 ? convertDateToReadableFormat(data) : '';
      case FieldDataTypes.picklist:
      case FieldDataTypes.picklistTag:
        return mapSelectionValue(selectionMap, data);
      case FieldDataTypes.tag:
        return splitTagObjects(data);
      case FieldDataTypes.picklistKey:
        return splitKvTagObjects(data);

      default: {
        // if(fieldMetadata?.name?.includes("currency")) {
        //   return {}
        // }
        return <>{data || <span>-</span>}</>;
      }
    }
  };

  const generateEntityTag = (entityType: any, data: any) => {
    const icon = mapEntityIcon({ entity: entityType, size: 20, token, theme: currentTheme });
    const mapColors = mapEntityColors(entityType);
    return (
      <Flex
        style={{ background: token[mapColors.bg as keyof GlobalToken] as string }}
        className="max-w-max gap-2 px-2 py-1 rounded"
      >
        {icon}
        <Text ellipsis level={2}>
          {data}
        </Text>
      </Flex>
    );
  };

  const generateEntityIcon = (entityType: any) => {
    const icon = mapEntityIcon({ entity: entityType, size: 20, token, theme: currentTheme });
    const mapColors = mapEntityColors(entityType);
    return (
      <Flex
        style={{ background: token[mapColors.bg as keyof GlobalToken] as string }}
        className="max-w-max gap-2 px-2 py-2 rounded-lg"
      >
        {icon}
      </Flex>
    );
  };

  return (
    <Card>
      {numCols === 1 && (
        <Row gutter={[8, 8]} style={{ background: token.colorBgGray }} className="p-4">
          {items?.map((item, index) => (
            <Col span={12} key={index}>
              <DetailRendererRow className="h-full" gap={8}>
                <FieldCol>{generateEntityIcon(item.entityType)}</FieldCol>
                <DetailRendererItem vertical>
                  <Text level={1}>{removeIdCharacterInLabel(item.label ?? startCase(item?.name?.toString()))}</Text>
                  <Text ellipsis>{mapDetailRenderer({ fieldMetadata: item })}</Text>
                </DetailRendererItem>
              </DetailRendererRow>
            </Col>
          ))}
        </Row>
      )}
      {numCols > 1 && (
        <Flex vertical gap={2}>
          {groupedItems.map((group, index) => (
            <DetailRendererRow key={index}>
              {group.map((item: any, idx: string) => (
                <DetailRendererItem key={idx} vertical>
                  {item.label ? (
                    <StyledCard>
                      <Space direction="vertical">
                        {item?.fieldType === FieldTypes.custom ? (
                          <Space>
                            <Text level={1} type="secondary">
                              {removeIdCharacterInLabel(item.label ?? startCase(item?.name?.toString()))}
                            </Text>
                            <TbCircleLetterC color="#17c67c" size={16} style={{ marginTop: '2px' }} />
                          </Space>
                        ) : (
                          <Text level={1} type="secondary">
                            {removeIdCharacterInLabel(item.label ?? startCase(item?.name?.toString()))}
                          </Text>
                        )}
                        <Text ellipsis>{mapDetailRenderer({ fieldMetadata: item }) || '-'}</Text>
                      </Space>
                    </StyledCard>
                  ) : (
                    <Card style={{ background: 'transparent !important' }}></Card>
                  )}
                </DetailRendererItem>
              ))}
            </DetailRendererRow>
          ))}
        </Flex>
      )}
    </Card>
  );
};

export default DetailRenderer;
