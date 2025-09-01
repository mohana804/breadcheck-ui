'use client';
import React, { useEffect, useState } from 'react';

import { DeleteOutlined, UpOutlined } from '@ant-design/icons';
import { Button, Flex, theme, Modal as AntModal } from 'antd';
import { filter, flatMapDeep, isEmpty, map, some } from 'lodash';

import useCatalog from '@/hooks/useCatalog';
import { ILineItem } from '@/types/catalog';
import { formatCurrency } from '@/utils/currency';

import { mapBagItems } from './helper';
import MinibagItem from './MinibagItem';
import { Text, Title } from '../../custom/Typography';

type Props = {
  size?: 'small' | 'default';
  onGotoBag?: () => any;
  refreshBag?: () => any;
};

const Minibag: React.FC<Props> = ({ ...props }) => {
  const { size, onGotoBag, refreshBag } = props;
  const { token }: any = theme.useToken();
  const { bagData, deleting, deleteBagItems } = useCatalog();

  const [expand, setExpand] = useState(false);
  const [expandItems, setExpandItems] = useState<string[]>([]);
  const [bagItems, setBagItems] = useState<
    {
      lineItem: ILineItem;
      children: {
        lineItem: ILineItem;
        children: ILineItem[];
      }[];
    }[]
  >([]);
  const [bagItemsCount, setBagItemsCount] = useState<number>(0);
  const [selectedItems, setSelectedItems] = useState<ILineItem[]>([]);

  useEffect(() => {
    if (bagData) {
      const { bagItems: _bagItems, count } = mapBagItems(bagData.bagItems);
      setBagItems(_bagItems);
      setBagItemsCount(count);
    }
  }, [bagData]);

  const handleCheckbox = (item: ILineItem) => {
    const itemSelected = some(selectedItems, (_item: ILineItem) => _item.id === item.id);
    if (itemSelected) {
      setSelectedItems(filter(selectedItems, (_item: ILineItem) => _item.id != item.id));
    } else {
      setSelectedItems((prev) => [...prev, item]);
    }
  };

  const cleanBag = async () => {
    if (bagData) {
      const flattedTlItems = flatMapDeep(bagData.tlLineItems, (locations, timePeriodName) => {
        return map(locations, (tlItems, locationName) =>
          map(tlItems, (item) => ({ ...item, timePeriodName, locationName }))
        );
      });
      await deleteBagItems([...bagData.lineItems, ...flattedTlItems]);
    }
  };

  const handleDeleteSelectedItems = () => {
    if (isEmpty(selectedItems)) {
      AntModal.confirm({
        title: 'Delete Confirmation',
        content: 'Are you sure you want to delete the all bag items?',
        okText: 'Yes',
        cancelText: 'No',
        onOk() {
          cleanBag();
        }
      });
    } else {
      deleteBagItems([
        ...selectedItems,
        ...filter(bagData?.lineItems, (item) =>
          some(selectedItems, (selected) => selected.productId === item.parentProductId)
        )
      ]);
    }
  };

  //const isDeleteActionDisabled = () => isEmpty(selectedItems);

  const handleExpand = (item: ILineItem) => {
    setExpandItems((prev) => {
      return prev.includes(item.id) ? prev.filter((id) => id != item.id) : [...prev, item.id];
    });
  };

  return isEmpty(bagData?.bagItems) ? (
    <></>
  ) : (
    <div
      className={`${size == 'small' ? 'w-[300px]' : 'w-[360px]'} rounded-lg overflow-hidden`}
      style={{ boxShadow: '0px 10px 20px 0px ' + token.colorBoxShadow, background: token.colorTextBtn }}
    >
      <Flex
        className={`w-full px-6 py-3 justify-between items-center`}
        style={{ background: token.orange6, color: token.colorTextBtn }}
      >
        <Title level={5} style={{ fontWeight: 500, color: 'inherit' }}>
          Mini Bag ({bagItemsCount})
        </Title>
        <Flex>
          <Button
            type="text"
            icon={<DeleteOutlined style={{ fontSize: 18 }} />}
            loading={deleting}
            //disabled={isDeleteActionDisabled()}
            onClick={handleDeleteSelectedItems}
            style={{ color: token.colorTextBtn }}
          />
          <Button
            type="text"
            icon={
              <UpOutlined
                rotate={expand ? 180 : 0}
                style={{ fontSize: 20, transition: '0.3s', color: token.colorTextBtn }}
              />
            }
            onClick={() => setExpand((prev) => !prev)}
          />
        </Flex>
      </Flex>

      <Flex
        style={{ height: expand ? 230 : 0, overflow: expand ? 'auto' : 'hidden' }}
        vertical
        className={`${expand ? 'px-3 pt-3' : ''} w-full transition-all gap-1`}
      >
        {bagItems.map((item) => (
          <>
            <MinibagItem
              key={item.lineItem.id}
              parent={!isEmpty(item.children)}
              bagData={bagData}
              item={item.lineItem}
              isTlLineItems={bagData?.isMultiDimension}
              onCheckbox={handleCheckbox}
              onExpand={handleExpand}
            />
            <div
              style={{
                background: token.colorBgCard,
                paddingLeft: 12,
                paddingTop: 8,
                height: expandItems.includes(item.lineItem.id) ? 'auto' : 0,
                overflow: expandItems.includes(item.lineItem.id) ? 'visible' : 'hidden'
              }}
            >
              {item.children.map((child) => (
                <>
                  <MinibagItem
                    key={child.lineItem.id}
                    parent={!isEmpty(child.children)}
                    bagData={bagData}
                    item={child.lineItem}
                    isTlLineItems={bagData?.isMultiDimension}
                    onCheckbox={handleCheckbox}
                    onExpand={handleExpand}
                  />
                  <div
                    style={{
                      background: token.colorBgCard,
                      paddingLeft: 12,
                      paddingTop: 8,
                      height: expandItems.includes(child.lineItem.id) ? 'auto' : 0,
                      overflow: expandItems.includes(child.lineItem.id) ? 'visible' : 'hidden'
                    }}
                  >
                    {child.children.map((grandChild) => (
                      <MinibagItem
                        key={grandChild.id}
                        item={grandChild}
                        bagData={bagData}
                        onCheckbox={handleCheckbox}
                      />
                    ))}
                  </div>
                </>
              ))}
            </div>
          </>
        ))}
      </Flex>

      {expand && (
        <Flex className="h-[90] w-full px-6 py-4 items-center justify-between">
          <div>
            <Text>Total Amount</Text>
            <Title level={5} style={{ fontWeight: 500, color: token.orange6 }}>
              {/* {formatCurrency(sum(bagData?.bagItems.map((item) => item.floorPrice)), currencyCode)} */}
              {/* {sum(bagData?.bagItems.map((item) => item.floorPrice))} */}
              {formatCurrency(bagData?.summary?.netAmount, bagData?.bagItems?.[0]?.currencyIsoCode)}
            </Title>
          </div>

          <Button
            style={{ background: token.orange6, color: token.colorTextBtn }}
            onClick={() => {
              if (refreshBag) refreshBag();
              onGotoBag?.();
            }}
          >
            Go to Bag
          </Button>
        </Flex>
      )}
    </div>
  );
};

export default Minibag;
