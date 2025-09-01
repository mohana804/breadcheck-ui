'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { find } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getBillingPreferencesMetadata } from '@/components/common/metadata/billing/billing';
import { getLineItemMetadata } from '@/components/common/metadata/pricing';
import QuoteLayout from '@/components/cpq/quote/QuoteLayout';
import Empty from '@/components/custom/Empty';
import { Text } from '@/components/custom/Typography';
import BillingPreferencesConfigurationModal from '@/components/settings/modal/BillingPreferencesConfigurationModal';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { QuoteRenderType } from '@/constants/renderType';
import useCatalog from '@/hooks/useCatalog';
import {
  useGetAllContractsQuery,
  useGetAllMetabenchObjectsQuery,
  useGetAssetLineItemByQuoteIdQuery,
  useGetClmObjectQuery,
  useGetCpqObjectQuery,
  useGetCrmObjectByIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetPriceListItemsByProductIdsQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { ProductModelType } from '@/types/setup';

const TabDetail: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token: themeToken } = theme.useToken();

  const {
    quoteId,
    tab: [tab, providedId]
  } = params;

  const { bagData } = useCatalog();

  const [allFields, setAllFields] = useState<any>([]);
  const [quoteData, setQuoteData] = useState<any>(null);
  const [childData, setChildData] = useState<any>(null);
  const [productId, setProductId] = useState<string>();
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  const [lineItemId, setLineItemId] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);

  const lineItemEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Pricing.lineitem, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: decodeURIComponent(tab) !== QuoteRenderType.LineItems }
  );
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });
  const allCurrenciesQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.currency_all });
  const plisByProductIdQuery = useGetPriceListItemsByProductIdsQuery(
    { model: ProductModelType.Subscription, productIds: [productId] },
    { skip: productId === null || productId === undefined }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const quoteByIdQuery = useGetCpqObjectQuery({ pathName: `${ApiPathNames.Cpq.quote}/${quoteId}` }, { skip: !quoteId });

  const billingPrefQuery = useGetCrmObjectByIdQuery(
    {
      id: providedId,
      type: ApiPathNames.Crm.billing_preferences
    },
    { skip: !providedId || decodeURIComponent(tab) !== QuoteRenderType.BillingPreferences }
  );

  // Fetch all line items to validate the providedId
  const lineItemsbyQuoteIdQuery = useGetCpqObjectQuery(
    { pathName: `${ApiPathNames.Cpq.quote_line_items}/quote/${quoteId}` },
    {
      skip: !quoteId || decodeURIComponent(tab) !== QuoteRenderType.LineItems
    }
  );
  const lineItemByIdQuery = useGetCpqObjectQuery(
    { pathName: `${ApiPathNames.Cpq.quote_line_items}/${lineItemId}` },
    {
      skip: !lineItemId || decodeURIComponent(tab).toLowerCase() !== QuoteRenderType.LineItems.toLowerCase()
    }
  );
  const assetLineItemsQuery = useGetAssetLineItemByQuoteIdQuery(quoteId, {
    skip: !quoteId || decodeURIComponent(tab) !== QuoteRenderType.AssetLineItems
  });
  const quoteContractLineItemsQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.contract_line_items_by_contractId}${quoteData?.contractId}` },
    {
      skip: !quoteData?.contractId || decodeURIComponent(tab) !== QuoteRenderType.ContractLineItems
    }
  );

  // Determine the correct id from quoteLineItemsQuery
  useEffect(() => {
    if (lineItemsbyQuoteIdQuery?.isSuccess && decodeURIComponent(tab) === QuoteRenderType.LineItems) {
      const lineItem = find(
        lineItemsbyQuoteIdQuery.data,
        (item) => item.lineItemId === providedId || item.id === providedId
      );
      if (lineItem) {
        const correctId = lineItem.id; // Use the 'id' field, not 'lineItemId'
        setLineItemId(correctId);
      }
    }
  }, [lineItemsbyQuoteIdQuery, providedId, tab, router]);

  useEffect(() => {
    if (quoteByIdQuery?.isSuccess) {
      setQuoteData(quoteByIdQuery?.data);
    }
  }, [quoteByIdQuery]);

  useEffect(() => {
    if (lineItemEntityDefQuery?.isSuccess) {
      switch (decodeURIComponent(tab)) {
        case QuoteRenderType.AssetLineItems:
        case QuoteRenderType.ContractLineItems:
        case QuoteRenderType.LineItems: {
          const metadata: any[] = getLineItemMetadata({ entityDef: lineItemEntityDefQuery?.data });
          // const customFlds = entityDefQuery?.data?.fieldDefinitions?.filter((i: any) => i?.fieldType === FieldTypes.custom);
          // setAllFields([...metadata, ...(customFlds ?? [])]);
          setAllFields(metadata);
          break;
        }
        default:
          break;
      }
    }
  }, [lineItemEntityDefQuery, tab]);

  useEffect(() => {
    if (bagData) {
      switch (decodeURIComponent(tab)) {
        case QuoteRenderType.LineItems: {
          let data = find(bagData?.lineItems, (e) => e?.id === providedId);
          if (data) {
            data = {
              ...data,
              // quoteName: quoteData?.name,
              contractName: quoteData?.contractName,
              currencyName: find(allCurrenciesQuery?.data, (item) => item.id === data?.currencyId)?.name,
              priceListItemName: find(plisByProductIdQuery?.data, (item) => item.id === data?.priceListItemId)?.name
            };
            setProductId(data?.productId);
            setChildData(data);
          } else {
            setChildData(null);
          }
          break;
        }
        case QuoteRenderType.AssetLineItems: {
          setChildData(find(assetLineItemsQuery?.data, (e) => e?.id === providedId));
          break;
        }
        case QuoteRenderType.ContractLineItems: {
          setChildData(find(quoteContractLineItemsQuery?.data, (e) => e?.id === providedId));
          break;
        }
        case QuoteRenderType.BillingPreferences: {
          const metadata: any[] = getBillingPreferencesMetadata({});
          setAllFields(metadata);
          setChildData(billingPrefQuery?.data);
          break;
        }
        default:
          break;
      }
    }
  }, [
    lineItemId,
    bagData,
    quoteData,
    lineItemByIdQuery,
    assetLineItemsQuery,
    quoteContractLineItemsQuery,
    allContractsQuery,
    allCurrenciesQuery,
    plisByProductIdQuery,
    billingPrefQuery,
    providedId,
    tab
  ]);

  const handleBack = () => router.push(`/dashboard/cpq/quote/${params.quoteId}?tab=${tab}`);

  const handleAction = (mode: Mode) => {
    if (decodeURIComponent(tab) !== QuoteRenderType.BillingPreferences) {
      setModalState({ data: childData, mode });
    } else {
      setIsEditModalOpen(true);
    }
  };

  return (
    <QuoteLayout
      headingProps={{
        title: childData?.name ?? childData?.productName ?? 'Loading...',
        onBack: handleBack,
        breadcrumb: [
          { title: 'Offers', href: '/dashboard/cpq/quote' },
          { title: searchParams.get('quoteName') ?? 'Quote', href: `/dashboard/cpq/quote/${params.quoteId}` },
          { title: decodeURIComponent(tab), href: `/dashboard/cpq/quote/${params.quoteId}?tab=${tab}` },
          { title: childData?.name ?? childData?.productName ?? 'Detail' }
        ],
        ...(decodeURIComponent(tab) === QuoteRenderType.BillingPreferences && {
          iconButtons: (common) => [common.onEdit(() => handleAction(Mode.Edit))]
        }),
        ...(decodeURIComponent(tab) !== QuoteRenderType.BillingPreferences && {
          iconButtons: (common) => [
            common.onEdit(() => handleAction(Mode.Edit)),
            common.onDelete(() => handleAction(Mode.Delete))
          ]
        })
      }}
      modalState={modalState}
      onCloseModal={() => setModalState(undefined)}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        <div style={{ height: 'calc(100% - 20px)', overflow: 'auto' }}>
          <Text>Detail</Text>
          {!childData && <Empty description="No data found" />}
          <DetailRenderer
            items={allFields}
            numCols={3}
            objectDetail={childData}
            selectionMap={selectOptionsQuery?.data}
          />
          {isEditModalOpen && (
            <BillingPreferencesConfigurationModal
              open={isEditModalOpen}
              entity={EntityNames.Crm.billing_preferences}
              onCancel={() => setIsEditModalOpen(false)}
              query={billingPrefQuery}
              scope="Quote"
              editData={billingPrefQuery?.data}
              referenceId={quoteId}
            />
          )}
        </div>
      </Flex>
    </QuoteLayout>
  );
};

export default TabDetail;
