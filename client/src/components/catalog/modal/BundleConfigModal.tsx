'use client';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { PartitionOutlined, TableOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { each, filter, find, includes, isEmpty, map, reduce, uniqBy } from 'lodash';
import styled from 'styled-components';

import Loading from '@/components/common/loading/Loading';
import StepButtons from '@/components/common/StepButtons';
import Modal from '@/components/custom/Modal';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import useCatalog from '@/hooks/useCatalog';
import { useGetPriceListItemsByProductIdsQuery, useGetSetupObjectQuery } from '@/redux/actions';
import priceListItemAPI from '@/redux/actions/setup/priceListItemAPI';
import setupAPI from '@/redux/actions/setupAPI';
import { IPriceListItem } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct, ProductType } from '@/types/setup/product';

import ConfigBundleTableView, { ConfigBundleTableViewRef } from '../view/configBundle/ConfigBundleTableView';

const ActiveButton = styled(Button)<{ $active: boolean }>`
  ${(props) => {
    if (props.$active) return `color: white; background-color: ${props.theme.antd.colorPrimary}`;
  }}
`;

export type DataFormat = {
  product: IProduct;
  template: IGroupTemplate;
  optionGroups: {
    template: IGroupTemplate;
    options: { product: IProduct; priceListItem: IPriceListItem }[];
    properties: any;
  }[];
  priceListItem: IPriceListItem;
};

const bundleTypes = [ProductType.Bundle.toLowerCase(), ProductType.CustomerBundle.toLowerCase()];

const BundleConfigModal: React.FC = () => {
  const dispatch = useAppDispatch();
  const { addingToBag, configedProduct, configedLineItem, addProdsToBag, setConfigedProduct, setConfigedLineItem } =
    useCatalog();

  const configItemType = (configedProduct?.priceListItem.productType ?? configedLineItem?.productType)?.toLowerCase();

  const tableViewRef = useRef<ConfigBundleTableViewRef | null>(null);
  const [data, setData] = useState<DataFormat>();
  const [viewType, setViewType] = useState<'table' | 'graph'>('table');

  const templatesByProductIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupTemplate_by_productId}/${configedProduct?.product.id}` },
    { skip: (!configedLineItem && !configedProduct) || !includes(bundleTypes, configItemType) }
  );
  const groupTemplateAssociationsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${templatesByProductIdQuery.data?.[0].id}` },
    { skip: isEmpty(templatesByProductIdQuery.data), refetchOnMountOrArgChange: true }
  );
  const bundlePriceListItemQuery = useGetPriceListItemsByProductIdsQuery({
    productIds: [configedProduct?.product.id || configedLineItem?.productId]
  });

  const prepareData = useCallback(async () => {
    if (
      groupTemplateAssociationsQuery.data &&
      bundlePriceListItemQuery.isSuccess &&
      templatesByProductIdQuery.isSuccess
    ) {
      const allOptionIds: string[] = [];
      const ogTemplateIds = map(groupTemplateAssociationsQuery.data.optionGroups, (og) => {
        allOptionIds.push(...map(og.options, (op) => op.id));
        return og.groupTemplateId;
      });

      const promises = ogTemplateIds.map(async (id) => {
        const response = await dispatch(
          setupAPI.endpoints.getSetupObject.initiate({
            pathName: ApiPathNames.Setup.groupProperties_by_groupTemplate + `/${id}`
          })
        );

        return response.data;
      });

      const optionPLIsQuery = await dispatch(
        priceListItemAPI.endpoints.getPriceListItemsByProductIds.initiate({ productIds: allOptionIds })
      );
      let ogPropertiesResponse = await Promise.all(promises);
      ogPropertiesResponse = filter(ogPropertiesResponse, (resData) => !isEmpty(resData));
      let _data: DataFormat = {
        template: templatesByProductIdQuery.data[0],
        product: templatesByProductIdQuery.data[0].product,
        priceListItem: configedProduct ? configedProduct.priceListItem : bundlePriceListItemQuery.data?.[0],
        optionGroups: map(ogPropertiesResponse, (resData) => {
          const properties = resData[0];
          const ogAssociation = find(
            groupTemplateAssociationsQuery.data.optionGroups,
            (og) => og.groupTemplateId === properties.groupTemplate.id
          );
          const options = map(ogAssociation.options, (op) => {
            const priceListItem = find(optionPLIsQuery.data, (pli) => pli.productId === op.id);
            return { product: op, priceListItem };
          });

          return { template: properties.groupTemplate, options, properties: properties };
        })
      };
      console.log({ _data });
      setData(_data);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    configedProduct,
    configedLineItem,
    groupTemplateAssociationsQuery,
    bundlePriceListItemQuery,
    templatesByProductIdQuery
  ]);

  useEffect(() => {
    prepareData();
  }, [prepareData]);

  const handleCancel = () => {
    if (configedProduct) setConfigedProduct(undefined);
    if (configedLineItem) setConfigedLineItem(undefined);
  };

  const handleSaveOptions = async () => {
    if (!tableViewRef.current) return;

    if (!data) return;

    const selectedOptionsObject = tableViewRef.current.getSelectedOptions();
    let selectOptions: { product: IProduct; priceListItem: IPriceListItem; id: string; attributeGroupMaps?: any[] }[] =
      [];
    let isValidAddToBag = true;
    each(selectedOptionsObject, (options, ogTemplateId) => {
      let notifMessage: string = '';
      const ogData = find(data.optionGroups, (og) => og.template.id === ogTemplateId);
      selectOptions.push(...options);

      if (ogData) {
        const { minOptions, maxOptions, minTotalQuantity, maxTotalQuantity } = ogData.properties;
        const optionsCount = options.length;
        const ogName = ogData.template.name;
        const totalQuantity = reduce(options, (acc, op) => acc + Number(op.priceListItem.defaultQuantity ?? 1), 0);

        if (optionsCount < minOptions && minOptions !== 0) {
          notifMessage = ogData.template.name + ': Minimum number of Options to be selected is ' + minOptions;
        } else if (optionsCount > maxOptions && maxOptions !== 0) {
          notifMessage = ogName + ': Maximum number of Options to be selected is ' + maxOptions;
        } else if (totalQuantity < minTotalQuantity && minTotalQuantity !== 0) {
          notifMessage = ogName + ': Quantity is less than ' + minTotalQuantity;
        } else if (totalQuantity > maxTotalQuantity && maxTotalQuantity !== 0) {
          notifMessage = ogName + ': Quantity is greater than  ' + maxTotalQuantity;
        }
      }

      if (notifMessage) {
        dispatchResponseMessage({
          response: '',
          entity: '',
          messageType: 'error',
          name: '',
          errorMessage: <>{notifMessage}</>
        });
        isValidAddToBag = false;
      }
    });

    selectOptions = uniqBy(selectOptions, 'id');

    if (isValidAddToBag) {
      const { product: parentProduct, priceListItem: parentPLI } = data;
      const addedProds = [
        { product: parentProduct, priceListItem: parentPLI },
        ...selectOptions.map((op) => ({
          ...op,
          product: { ...op.product, parentProductId: parentProduct.id, mainParentId: parentProduct.id }
        }))
      ];

      if (!isEmpty(addedProds)) await addProdsToBag(addedProds);
      handleCancel();
    }
  };

  return (
    <Modal
      zIndex={2100}
      open={!!configItemType && includes(bundleTypes, configItemType)}
      width={1250}
      title="Config Bundle"
      footer={null}
      onCancel={handleCancel}
      headerButtons={[
        <ActiveButton
          $active={viewType === 'table'}
          key="table"
          shape="circle"
          icon={<TableOutlined />}
          size="large"
          onClick={() => setViewType('table')}
        />,
        <ActiveButton
          $active={viewType === 'graph'}
          key="graph"
          shape="circle"
          icon={<PartitionOutlined />}
          size="large"
          onClick={() => setViewType('graph')}
        />
      ]}
    >
      {(addingToBag ||
        groupTemplateAssociationsQuery.isFetching ||
        bundlePriceListItemQuery.isFetching ||
        templatesByProductIdQuery.isFetching) && <Loading />}
      <div className="mb-3" style={{ height: 'calc(100vh - 238px)' }}>
        {viewType == 'table' && data && (
          <ConfigBundleTableView
            ref={tableViewRef}
            optionGroups={data.optionGroups}
            attributeGroupAssociations={groupTemplateAssociationsQuery.data.attributeGroups}
          />
        )}
      </div>
      <StepButtons loading={addingToBag} onNext={handleSaveOptions} onCancel={handleCancel} nextText="Add To Bag" />
    </Modal>
  );
};

export default BundleConfigModal;
