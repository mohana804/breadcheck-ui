import React, { useEffect, useState } from 'react';

import { MinusSquareFilled, PlusSquareFilled, SettingOutlined, RightOutlined } from '@ant-design/icons';
import { Button, Checkbox, Flex, Tooltip, theme } from 'antd';
import { filter, find, isEmpty, sum } from 'lodash';
import styled from 'styled-components';

import { Text } from '@/components/custom/Typography';
import { SelectionNames } from '@/constants/selection';
import { BagDataType } from '@/contexts/CatalogContext';
import useCatalog from '@/hooks/useCatalog';
import useDebounce from '@/hooks/useDebounce';
import { useGetSelectOptionsQuery } from '@/redux/actions';
import { ILineItem } from '@/types/catalog';
import { ProductType } from '@/types/setup';
import { getFlatLineItems } from '@/utils/bagUtils';
import { formatCurrency } from '@/utils/currency';

const BagItem = styled(Flex)`
  gap: 8px;
  align-items: center;
  padding: 4px 12px;
  background: ${(props) => props.theme.antd.colorMiniBagItem};

  &:hover {
    cursor: ponter;
    background: ${(props) => props.theme.antd.colorMiniBagItemHover};
  }

  .ant-checkbox-checked .ant-checkbox-inner {
    background: ${(props) => props.theme.antd.orange6} !important;
    border-color: ${(props) => props.theme.antd.orange6} !important;
  }
`;

const QuantityIcon = styled('div')`
  font-size: 18px;
  cursor: pointer;

  svg {
    color: ${(props) => props.theme.antd.colorIcon} !important;
  }
`;

type Props = {
  bagData?: BagDataType;
  item: ILineItem;
  parent?: boolean;
  onExpand?: (item: ILineItem) => any; // eslint-disable-line
  isTlLineItems?: boolean;
  onCheckbox: (item: ILineItem) => any; // eslint-disable-line
};

const MinibagItem: React.FC<Props> = ({ bagData, item, isTlLineItems, onCheckbox, parent, onExpand }) => {
  const { token }: any = theme.useToken();
  const { setConfigedLineItem, repriceLineItems, deleteBagItems } = useCatalog();

  const [expanded, setExpanded] = useState(false);
  const [quantity, setQuantity] = useState(item.quantity);
  const [totalNetpriceOfTLDims, setTotalNetpriceOfTLDims] = useState<any>(0);

  const debounceQuantity = useDebounce(quantity) as number;

  const [currencyValue, setCurrencyValue] = useState<any>(null);
  const selectionsQuery: any = useGetSelectOptionsQuery({});
  
    useEffect(() => {
      if (selectionsQuery.data && item?.transactionUnit) {
        const findTransactionUnit = find(selectionsQuery.data?.[SelectionNames.Setup.Pli.Subs.transaction_unit], i => i.selectValue === item.transactionUnit );
        if (findTransactionUnit?.displayName) {
          setCurrencyValue(findTransactionUnit.displayName);
        }
      } 
    }, [selectionsQuery.data, item?.transactionUnit]);

  useEffect(() => {
    if (bagData?.isMultiDimension && !isEmpty(bagData?.tlLineItems)) {
      const lineItems = getFlatLineItems({ bagData, isMDQ: true });
      const bundleTypeLines: any = filter(
        lineItems,
        (e) => e?.productType === ProductType.CustomerBundle && item?.productName === e?.productName
      );
      const total = sum(bundleTypeLines?.map((item: any) => item.netPrice));
      setTotalNetpriceOfTLDims(total);
    }
  }, [bagData, item]);

  useEffect(() => {
    // console.log(debounceQuantity);
    if (debounceQuantity !== item.quantity) {
      if (debounceQuantity > 0) {
        repriceLineItems({
          lineItems: [{ ...item, quantity: debounceQuantity }],
          currencyIsoCode: item?.currencyIsoCode || 'EUR'
        });
      } else {
        //deleteBagItems([item]);
        deleteBagItems([...filter(bagData?.lineItems, (lineItem) => lineItem.mainParentId === item.mainParentId)]);
      }
    }
    // eslint-disable-next-line
  }, [debounceQuantity]);

  return (
    <BagItem>
      <Checkbox onChange={() => onCheckbox(item)} />
      {parent && (
        <Button
          type="text"
          icon={<RightOutlined rotate={expanded ? 90 : 0} style={{ fontSize: 20, color: token.colorIconMiniBag }} />}
          onClick={() => {
            onExpand?.(item);
            setExpanded((prev) => !prev);
          }}
        />
      )}
      <Button
        type="text"
        icon={<SettingOutlined style={{ fontSize: 20, color: token.colorIconMiniBag }} />}
        onClick={() => setConfigedLineItem(item)}
      />
      <div className="flex-1 overflow-hidden">
        <Tooltip color="black" title={item.productName}>
          <Text ellipsis>{item.productName}</Text>
        </Tooltip>
        <Flex align="center" justify="space-between">
          <Text style={{ color: token.colorTextDescription }}>
            {formatCurrency(isTlLineItems ? totalNetpriceOfTLDims : item.netPrice, item?.currencyIsoCode, currencyValue)}{' '}
          </Text>
          {!isTlLineItems && (
            <Flex gap={8}>
              <QuantityIcon onClick={() => setQuantity((prev) => (prev > 0 ? prev - 1 : prev))}>
                <MinusSquareFilled />
              </QuantityIcon>
              <Flex className={`w-5 justify-center items-center text-[${token.colorTextBg}]`}>{quantity}</Flex>
              <QuantityIcon onClick={() => setQuantity((prev) => prev + 1)}>
                <PlusSquareFilled />
              </QuantityIcon>
            </Flex>
          )}
        </Flex>
      </div>
    </BagItem>
  );
};

export default MinibagItem;
