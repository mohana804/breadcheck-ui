import React from 'react';

import {
  DeleteOutlined,
  MinusSquareFilled,
  PlusSquareFilled,
  RightOutlined,
  SettingOutlined,
  UpOutlined
} from '@ant-design/icons';
import { Flex, theme, Tooltip } from 'antd';
import { isEmpty, uniqBy } from 'lodash';
import styled from 'styled-components';

import { Button } from '@/components/common2';
import Checkbox from '@/components/custom/Checkbox';
import { Text, Title } from '@/components/custom/Typography';
import useBag from '@/contexts/bag/BagContext';
import { LineItem } from '@/contexts/bag/type';
import useDebounce from '@/hooks/useDebounce';
import { formatCurrency } from '@/utils/currency';

export type MiniBagProps = React.HTMLAttributes<HTMLDivElement> & {};
const MiniBag: React.FC<MiniBagProps> = ({ ...miniBagAttributes }) => {
  const { token } = theme.useToken();
  const { bagData, deleteLineItems } = useBag();

  // STATES
  const [expand, setExpand] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [selected, setSelected] = React.useState<LineItem[]>([]);

  // QUERIES
  // EFFECTS
  // METHODS
  const onCheckbox = (item: LineItem, checked: boolean) => {
    if (checked) setSelected([...selected, item]);
    else setSelected((prev) => prev.filter((_item) => _item.id === item.id));
  };

  const onDeleteSelected = async () => {
    setLoading(true);
    await deleteLineItems(selected);
    setLoading(false);
  };

  const bagItemsCount = uniqBy(bagData?.flattedLineItems, 'productId').filter((item) => item.hasPricing).length;
  if (!bagData || bagItemsCount == 0) return null;
  return (
    <div
      {...miniBagAttributes}
      className="absolute rounded-lg overflow-hidden shadow-lg w-[300px]"
      style={{
        right: 8,
        bottom: 8,
        ...miniBagAttributes.style
      }}
    >
      <Flex className={`w-full px-3 py-2 justify-between items-center`} style={{ background: token.orange6 }}>
        <Title style={{ fontWeight: 500 }} className="text-white">
          Mini Bag ({bagItemsCount})
        </Title>
        <Flex>
          <Button
            type="text"
            icon={<DeleteOutlined style={{ fontSize: 18 }} />}
            loading={loading}
            onClick={onDeleteSelected}
            size="small"
            style={isEmpty(selected) ? { cursor: 'not-allowed' } : {}}
            className="text-white border-none "
          />
          <Button
            type="text"
            size="small"
            icon={<UpOutlined rotate={expand ? 180 : 0} style={{ fontSize: 18, transition: '0.3s' }} />}
            onClick={() => setExpand((prev) => !prev)}
            className="text-white"
          />
        </Flex>
      </Flex>

      <Flex
        style={{ maxHeight: expand ? 300 : 0, overflow: expand ? 'auto' : 'hidden' }}
        vertical
        className={`${expand ? 'pt-3' : ''} w-full transition-all gap-1 bg-white`}
      >
        <span>
          {bagData.relationPricedLineItems.map((ele) => (
            <>
              <MiniBagItem item={ele.lineItem} onCheck={onCheckbox} childItems={ele.children} />
            </>
          ))}
        </span>
      </Flex>
    </div>
  );
};

export default MiniBag;

type MiniBagItemProps = {
  item: LineItem;
  childItems?: { lineItem: LineItem; children?: { lineItem: LineItem }[] }[];
  onCheck: (item: LineItem, checked: boolean) => void; // eslint-disable-line
};
const MiniBagItem: React.FC<MiniBagItemProps> = ({ item, childItems, onCheck }) => {
  const { token } = theme.useToken();
  const { bagData, configureLineItem, repriceLineItems, deleteLineItems } = useBag();

  // STATES
  const [expand, setExpand] = React.useState(false);
  const [quantity, setQuantity] = React.useState(item.quantity);

  const debounceQuantity = useDebounce(quantity) as number;

  // EFFECTS
  React.useEffect(() => {
    // console.log(debounceQuantity);
    if (debounceQuantity !== item.quantity) {
      if (debounceQuantity > 0) {
        repriceLineItems({
          lineItems: [{ ...item, quantity: debounceQuantity }],
          currencyIsoCode: item?.currencyIsoCode || 'EUR'
        });
      } else {
        deleteLineItems(bagData!.flattedLineItems.filter((lineItem) => lineItem.parentProductId === item.productId));
      }
    }
    // eslint-disable-next-line
  }, [debounceQuantity]);

  const uniqChilItems = uniqBy(childItems, 'lineItem.productId');
  return (
    <>
      <Flex className="items-center px-3">
        {!isEmpty(uniqChilItems) && (
          <Button
            type="text"
            size="small"
            icon={<RightOutlined rotate={expand ? 90 : 0} />}
            onClick={() => setExpand((prev) => !prev)}
          />
        )}
        <Checkbox onChange={(e) => onCheck(item, e.target.checked)} />
        <Button size="small" type="text" icon={<SettingOutlined />} onClick={() => configureLineItem(item)} />
        <div className="flex-1 overflow-hidden">
          <Tooltip color="black" title={item.productName}>
            <Text ellipsis>{item.productName}</Text>
          </Tooltip>
          <Flex align="center" justify="space-between">
            <Text style={{ color: token.colorTextDescription }}>
              {formatCurrency(item.netPrice, item?.currencyIsoCode)}
            </Text>
            {!bagData!.isMultiDimensionBag && (
              <Flex gap={8}>
                <QuantityIcon onClick={() => setQuantity((prev) => (prev > 0 ? prev - 1 : prev))}>
                  <MinusSquareFilled />
                </QuantityIcon>
                <Flex className={`w-5 justify-center items-center`}>{quantity}</Flex>
                <QuantityIcon onClick={() => setQuantity((prev) => prev + 1)}>
                  <PlusSquareFilled />
                </QuantityIcon>
              </Flex>
            )}
          </Flex>
        </div>
      </Flex>
      <div
        style={{
          maxHeight: expand ? '999px' : 0,
          overflow: expand ? 'visible' : 'hidden',
          background: '#efefefa3',
          transition: '0.3s',
          paddingTop: 4,
          paddingLeft: 32
        }}
      >
        {uniqChilItems?.map(({ lineItem, children }) => (
          <MiniBagItem key={lineItem.id} item={lineItem} childItems={children} onCheck={onCheck} />
        ))}
      </div>
    </>
  );
};

const QuantityIcon = styled('div')`
  font-size: 18px;
  cursor: pointer;

  svg {
    color: ${(props) => props.theme.antd.colorIcon} !important;
  }
`;
