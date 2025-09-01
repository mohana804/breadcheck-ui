import React, { useContext, useEffect, useState } from 'react';

import { Col, Flex, GlobalToken, Row, Space, Tag, theme } from 'antd';
import { each, filter, isArray, isEmpty, isNumber, join, orderBy, startCase } from 'lodash';
import { TbCircleLetterC } from 'react-icons/tb';
import styled from 'styled-components';

import { FieldDataTypes, FieldTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { ThemeContext } from '@/contexts/ThemeContext';
import { mapEntityColors, mapEntityIcon } from '@/helpers/common/icon';
import { useGetAllMetabenchObjectsQuery } from '@/redux/actions';
import { THEME } from '@/theme';
import { IMetadata } from '@/types/common';
import { IFieldDefinition } from '@/types/metabench/metabench';
import { removeIdCharacterInLabel } from '@/utils/commonUtils';
import { formatCurrency, getRandomCurrencyCode } from '@/utils/currency';
import { convertDateToReadableFormat, convertDateToReadableFormatWithTime } from '@/utils/dateUtils';
import { mapSelectionValue } from '@/utils/selection';
import { splitKvTagObjects, splitTagObjects } from '@/utils/tag';

import { Text } from '../custom/Typography';
import GenericFormItem from './form/GenericFormItem';

const FieldCol = styled(Col)`
  height: 30px;
  display: flex;
  align-items: center;
  padding-inline: 8px;
`;

export const DetailRendererRow = styled(Flex)`
  padding: ${(props) => props.theme.antd?.paddingSM}px;
  background: #fafafa;
  align-items: stretch; /* Changed from center to stretch */
  min-height: 60px; /* Added minimum height */
`;

export const DetailRendererItem = styled(Flex)`
  flex: 1;
  overflow-x: hidden;
  padding-right: ${(props) => props.theme.antd?.paddingSM}px;
  justify-content: space-between;
  min-height: inherit; /* Inherit minimum height */
`;

type Props = {
  items: IMetadata[];
  numCols?: number;
  objectDetail: any;
  selectionMap: any;
  isShowLink?: boolean;
  objectSettings?: IFieldDefinition[];
};

// Export the renderCurrencyValue function
// eslint-disable-next-line
export const renderCurrencyValue = (value: number, currencyCode: string, token: GlobalToken, transactionUnit?: string) => {
  const formattedValue = formatCurrency(value, currencyCode, transactionUnit);
  return (
    <span
      title={formattedValue}
      style={{
        color: '#146D42',
        backgroundColor: '#CAF0DD',
        fontWeight: 'bold',
        padding: '10px 6px',
        borderRadius: '22px',
        display: 'inline-block',
        minWidth: '120px',
        textAlign: 'left',
        whiteSpace: 'nowrap',
        fontSize: '14px'
      }}
    >
      {formattedValue}
    </span>
  );
};
const DetailRenderer: React.FC<Props> = ({
  items,
  numCols = 2,
  objectDetail,
  selectionMap,
  isShowLink = false,
  objectSettings
}) => {
  const [groupedItems, setGroupedItems] = useState<any[]>([]);
  const { token } = theme.useToken();
  const { theme: currentTheme } = useContext(ThemeContext);
  const allCurrenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });

  useEffect(() => {
    if (!isEmpty(items)) {
      // console.log(
      //   'DetailRenderer items:',
      //   items.find((field) => field.name === 'totalContractValue')
      // );
      // console.log('DetailRenderer objectSettings:', objectSettings);
      let viewableFlds: IMetadata[] = [];
      if (objectSettings) {
        each(objectSettings, (fieldDef) => {
          const metadata = items.find((field) => (field.name as string).toLowerCase() === fieldDef.name?.toLowerCase());
          if (metadata) {
            viewableFlds.push({ ...metadata, label: fieldDef.label });
          } else {
            // console.log(`Field ${fieldDef.name} not found in metadatas`);
          }
        });
        viewableFlds = orderBy(viewableFlds, 'sequenceNumber', 'asc');
      } else {
        viewableFlds = filter(items, (e) => e?.isViewable);
      }
      // const customFlds = filter(items, (e) => e?.fieldType === FieldTypes.custom);
      // const allFlds = [...viewableFlds, ...(customFlds ?? [])];
      const allFlds = [...viewableFlds];
      // Group items into arrays based on itemsPerGroup
      const groupedFlds = [];
      for (let i = 0; i < allFlds.length; i += numCols) {
        let group = allFlds.slice(i, i + numCols);
        // Fill the group with placeholder items if it has less than numCols item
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
  }, [numCols, items, objectSettings]);

  const mapDetailRenderer = ({ fieldMetadata }: { fieldMetadata: IMetadata }) => {
    let data = objectDetail?.[fieldMetadata?.name?.toString()];
    // Parse string currency data (e.g., '$41.14') to a number
    if (typeof data === 'string' && data.startsWith('$')) {
      data = parseFloat(data.replace('$', '')) || 0;
    }

    // Use custom render function if provided in metadata
    if (fieldMetadata.render) {
      return fieldMetadata.render(data);
    }

    if (fieldMetadata?.name?.toString() === 'permissionAllowed') {
      return (
        <Tag
          color={data ? 'success' : 'error'}
          style={{
            width: 'fit-content',
            minWidth: 'auto',
            display: 'inline-block'
          }}
        >
          {data ? 'Yes' : 'No'}
        </Tag>
      );
    }
    // in grouped items, fieldMetadata.name is empty to match number of columns
    // so we need to check if fieldMetadata.name is empty
    if (!fieldMetadata.name) {
      return <></>;
    }

    if (!isNumber(data) && !data) {
      return <span>--</span>;
    }
    if (fieldMetadata?.isRelatedEntity) {
      const relatedId = fieldMetadata.relatedEntityId ? objectDetail?.[fieldMetadata.relatedEntityId] : '';
      return (
        <div
          className="cursor-pointer inline-block"
          onClick={() => window.open(`${fieldMetadata?.pathToObject}/${relatedId}`)}
        >
          {isShowLink ? (
            <span className={currentTheme === THEME.DARK ? 'text-primary-dark' : 'text-primary-light'}>{data}</span>
          ) : (
            data && generateEntityTag(fieldMetadata.relatedEntityType, data)
          )}
        </div>
      );
    }

    if (
      fieldMetadata?.isCurrencyFormat ||
      (typeof fieldMetadata?.name === 'string' && fieldMetadata.name.toLowerCase() === 'totalcontractvalue') ||
      fieldMetadata?.entityType === 'annualRevenue'
    ) {
      const currencyCode = objectDetail?.currencyIsoCode ?? getRandomCurrencyCode();
      return renderCurrencyValue(data, currencyCode, token);
    }

    if (fieldMetadata.name === 'status' && data === 'InProgress') {
      return <span style={{ color: token.colorError }}>{data}</span>;
    }

    if (fieldMetadata?.type === FieldDataTypes.picklistTag) {
      if (fieldMetadata?.isCurrencyCodeField && fieldMetadata?.name === 'currencyIsoCodes') {
        const currencyIds = isArray(data) ? data : [data];
        const codes: string[] = [];
        each(currencyIds, (id: string) => {
          const currency = allCurrenciesQuery?.data?.find((c: any) => c.id === id);
          if (currency) {
            codes.push(currency.currencyDisplayName);
          }
        });
        return join(codes, ',');
      }
    }

    if (fieldMetadata?.name === 'tax') {
      return (
        <div className="custom-cell">
          <span
            style={{
              color: '#ffffff',
              backgroundColor: '#389e0d',
              fontWeight: 'bold',
              padding: '2px 4px',
              borderRadius: token.borderRadiusSM
            }}
          >
            {`${data}%`}
          </span>
        </div>
      );
    }

    switch (fieldMetadata?.type || fieldMetadata?.fieldDataType?.toLowerCase()) {
      case FieldDataTypes.checkbox:
      case FieldDataTypes.switch:
        return (
          <Tag
            color={data ? 'success' : 'error'}
            style={{
              width: 'fit-content',
              minWidth: 'auto',
              display: 'inline-block'
            }}
          >
            {data ? 'Yes' : 'No'}
          </Tag>
        );
      case FieldDataTypes.date:
      case FieldDataTypes.datetime:
        return data && data !== 0 ? convertDateToReadableFormat(data) : '--';
      case FieldDataTypes.time:
        return data && data !== 0 ? convertDateToReadableFormatWithTime(data) : '--';
      case FieldDataTypes.picklist:
      case FieldDataTypes.segment:
        return mapSelectionValue(selectionMap, data);
      case FieldDataTypes.tag:
        return splitTagObjects(data);
      case FieldDataTypes.picklistKey:
        return splitKvTagObjects(data);
      case FieldDataTypes.textArea:
        return (
          <Text style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxWidth: '100%' }}>{data || '--'}</Text>
        );
      default: {
        return <Text ellipsis>{data}</Text>;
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
    <>
      {numCols === 1 && (
        <Row gutter={[8, 8]} className="p-4">
          {items?.map((item, index) => (
            <Col span={12} key={index}>
              <DetailRendererRow className="h-full" gap={8}>
                <FieldCol>{generateEntityIcon(item.entityType)}</FieldCol>
                <DetailRendererItem vertical>
                  <Text level={1} className="node-description">
                    {removeIdCharacterInLabel(item.label ?? startCase(item?.name?.toString()))}
                  </Text>
                  {mapDetailRenderer({ fieldMetadata: item })}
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
                  {item?.fieldType === FieldTypes.custom ? (
                    <Space>
                      <Text level={1} className="node-description">
                        {removeIdCharacterInLabel(item.label ?? startCase(item?.name?.toString()))}
                      </Text>
                      <TbCircleLetterC color="#17c67c" size={16} style={{ marginTop: '2px' }} />
                    </Space>
                  ) : (
                    <Text level={1} className="node-description">
                      {removeIdCharacterInLabel(item.label ?? startCase(item?.name?.toString()))}
                    </Text>
                  )}
                  <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', paddingTop: '8px' }}>
                    {!item?.isDetailEditable ? (
                      mapDetailRenderer({ fieldMetadata: item })
                    ) : (
                      <GenericFormItem hideLabel field={item} />
                    )}
                  </div>
                </DetailRendererItem>
              ))}
            </DetailRendererRow>
          ))}
        </Flex>
      )}
    </>
  );
};

export default DetailRenderer;
