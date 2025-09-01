import { ColDef, ICellRendererParams } from 'ag-grid-community';
import { Tag } from 'antd';

import { ProductType } from '@/types/setup';

export const FEATUREX_TEMPLATE_0 = 'FEATUREX_TEMPLATE_PLACEHOLDER_0';
export const FEATUREX_TEMPLATE_1 = 'FEATUREX_TEMPLATE_PLACEHOLDER_1';
export const FEATUREX_TEMPLATE_2 = 'FEATUREX_TEMPLATE_PLACEHOLDER_2';
export const FEATUREX_TEMPLATE_3 = 'FEATUREX_TEMPLATE_PLACEHOLDER_3';
export const STANDALONE_TEMPLATE = 'STANDALONE_TEMPLATE_PLACEHOLDER';
export const BUNDLE_TEMPLATE = 'BUNDLE_TEMPLATE_PLACEHOLDER';
export const PLACEHOLDER = 'PLACEHOLDER';
export const EXAMPLE = 'EXAMPLE';
export const COST_TEMPLATE_0 = 'TEMPLATE_PLACEHOLDER_0';
export const COST_TEMPLATE_1 = 'TEMPLATE_PLACEHOLDER_1';

// Sections in product edit screen
export const INFORMATION = 'Information';
export const MATRICES = 'Matrices';
export const ATTRIBUTES = 'Attributes';
export const PRICING = 'Pricing';
export const FEATURES = 'Features';
export const COST = 'Cost';
export const DIMENSIONS = 'Dimensions';
export const ENTRIES = 'Entries';

export const productTemplates = [
  {
    id: FEATUREX_TEMPLATE_0,
    name: 'Template 00',
    type: ProductType.FeatureX,
    img: '/product/template-featurex-0.png',
    tagColor: 'cyan-inverse'
  },
  {
    id: FEATUREX_TEMPLATE_1,
    // id: '9d594bad-de58-42db-94b6-7a91abb70216',
    name: 'Template 01',
    type: ProductType.FeatureX,
    img: '/product/template-featurex-1.png',
    tagColor: 'cyan-inverse'
  },
  {
    id: FEATUREX_TEMPLATE_2,
    name: 'Template 02',
    type: ProductType.FeatureX,
    img: '/product/template-featurex-2.png',
    tagColor: 'cyan-inverse'
  },
  {
    id: FEATUREX_TEMPLATE_3,
    name: 'Template 03',
    type: ProductType.FeatureX,
    img: '/product/template-featurex-3.png',
    tagColor: 'cyan-inverse'
  },
  {
    id: STANDALONE_TEMPLATE,
    name: 'Standalone',
    type: ProductType.Standalone,
    img: '/product/template-standalone.png',
    tagColor: 'orange-inverse',
    comingSoon: true
  },
  {
    id: BUNDLE_TEMPLATE,
    name: 'Bundle',
    type: ProductType.Bundle,
    img: '/product/template-bundle.png',
    tagColor: 'green-inverse',
    comingSoon: true
  },
  {
    id: COST_TEMPLATE_0,
    name: 'Template 00',
    type: ProductType.Cost,
    img: '/product/template-featurex-0.png',
    tagColor: 'cyan-inverse'
  },
  {
    id: COST_TEMPLATE_1,
    name: 'Template 01',
    type: ProductType.Cost,
    img: '/product/template-featurex-1.png',
    tagColor: 'cyan-inverse'
  }
];

const booleanCellRenderer = (p: ICellRendererParams) => {
  return <Tag color={p.value ? 'green' : 'red'}>{p.value ? 'Yes' : 'No'}</Tag>;
};
const headerClass = 'bg-[#EFEFFF]';
export const templateFeaturexColumnDefs: ColDef[] = [
  { field: 'name', headerClass },
  { field: 'productCode', headerClass },
  { field: 'hasattributes', headerClass, cellRenderer: booleanCellRenderer },
  { field: 'hasPricing', headerClass, cellRenderer: booleanCellRenderer }
];

export const featureXPlaceHolder = {
  product: {
    id: PLACEHOLDER,
    // id: '9d594bad-de58-42db-94b6-7a91abb70216',
    name: 'FeatureX Example',
    hasattributes: false
  },
  priceListItem: {
    productType: ProductType.FeatureX,
    hasPricing: true,
    hasFeatureOffering: true
  }
};

export const featurePlaceholder = {
  product: { id: PLACEHOLDER, name: 'Feature Example', description: 'Feature description', hasattributes: false },
  priceLstItem: {
    listPrice: 100,
    currencyIsoCode: 'USD',
    sellingFrequency: 'monthly',
    productType: ProductType.Feature
  },
  isAddon: false,
  isDefaultAddon: false
};

export const featureOfferingPlaceholder = {
  product: {
    id: PLACEHOLDER,
    name: 'Offering Example',
    description: 'Feature Offering description',
    hasattributes: false
  },
  priceLstItem: {
    listPrice: 100,
    currencyIsoCode: 'USD',
    sellingFrequency: 'monthly',
    productType: ProductType.FeatureOffering
  }
};

export const agentXPlaceHolder = {
  product: {
    id: PLACEHOLDER,
    // id: '9d594bad-de58-42db-94b6-7a91abb70216',
    name: 'Cost Example',
    hasattributes: false
  }
};
