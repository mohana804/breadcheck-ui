'use client';
import React, { useEffect, useState } from 'react';

import { Flex } from 'antd';
import { isEmpty, startCase } from 'lodash';

import { mapEntityColors } from '@/helpers/common/icon';
import { IPriceListItem } from '@/types/setup/priceListItem';
import { IProduct, ProductType } from '@/types/setup/product';

import { CatalogListProdCard } from './CatalogProdCard';

const CatalogBoardCol: React.FC<{
  type: ProductType;
  token: any;
  readOnly?: boolean;
  numCols?: number;
  products: { product: IProduct; priceListItem: IPriceListItem }[];
}> = ({ type, token, products, numCols = 1, readOnly = false }) => {
  const [groupedProds, setGroupedProds] = useState<{ product: IProduct; priceListItem: IPriceListItem }[][]>([]);

  useEffect(() => {
    if (!isEmpty(products)) {
      // Group items into arrays based on itemsPerGroup
      const groupedFlds: { product: IProduct; priceListItem: IPriceListItem }[][] = [];
      for (let i = 0; i < products.length; i += numCols) {
        let group: { product: IProduct; priceListItem: IPriceListItem }[] = products.slice(i, i + numCols);
        groupedFlds.push(group);
      }
      setGroupedProds(groupedFlds);
    }
  }, [numCols, products]);

  const entityColor = mapEntityColors(type.toLowerCase());

  return (
    <div
      className="relative max-h-full w-full p-3 pt-0 rounded overflow-auto"
      style={{
        background: token[entityColor.bg as string]
      }}
    >
      <div
        className="pb-4 pt-3 sticky top-0 z-10"
        style={{
          background: token[entityColor.bg as string],
          color: token.colorTextBg
        }}
      >
        <p
          className="inline-block px-2 py-1 text-xs mr-2"
          style={{
            background: token[entityColor.color as string],
            color: '#fff',
            borderRadius: '4px 4px 4px 0'
          }}
        >
          {startCase(type)}
        </p>
        {products.length}
      </div>
      <Flex vertical gap={16} className="pb-2 w-full">
        {groupedProds.map((group, index) => (
          <Flex key={index} gap={16}>
            {group.map((prod) => (
              <div key={prod.product.id} className={numCols > 1 ? 'w-[300px]' : 'w-full'}>
                <CatalogListProdCard prod={prod} readOnly={readOnly} />
              </div>
            ))}
          </Flex>
        ))}
      </Flex>
    </div>
  );
};

export default CatalogBoardCol;
