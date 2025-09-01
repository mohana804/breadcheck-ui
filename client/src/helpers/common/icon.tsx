import React, { CSSProperties } from 'react';

import {
  AccountBookOutlined,
  AlignLeftOutlined,
  AppstoreOutlined,
  AuditOutlined,
  BookOutlined,
  BuildOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CheckSquareOutlined,
  CodeSandboxOutlined,
  CommentOutlined,
  ContactsOutlined,
  ControlOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  DeploymentUnitOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  FieldNumberOutlined,
  FieldTimeOutlined,
  FileDoneOutlined,
  FileImageOutlined,
  FileOutlined,
  FileProtectOutlined,
  FileTextOutlined,
  FundViewOutlined,
  GlobalOutlined,
  GoldOutlined,
  GroupOutlined,
  LinkOutlined,
  NodeExpandOutlined,
  NodeIndexOutlined,
  NumberOutlined,
  OneToOneOutlined,
  PartitionOutlined,
  PicCenterOutlined,
  PlayCircleOutlined,
  ProjectOutlined,
  PushpinOutlined,
  QuestionCircleOutlined,
  RiseOutlined,
  RocketOutlined,
  ShoppingOutlined,
  SisternodeOutlined,
  StarOutlined,
  StockOutlined,
  SubnodeOutlined,
  TableOutlined,
  TagsOutlined,
  UngroupOutlined,
  UnorderedListOutlined,
  UserOutlined,
  UserSwitchOutlined,
  UsergroupAddOutlined
} from '@ant-design/icons';
import { GlobalToken } from 'antd';
import { includes } from 'lodash';
import Image from 'next/image';
import { GrCurrency } from 'react-icons/gr';

import { Text } from '@/components/custom/Typography';
import { approval_status } from '@/constants/app';
import { EntityNames } from '@/constants/entity';
import { CrmType } from '@/constants/enums';
import { THEME } from '@/theme';
import { NokiaWorkspaceType, WorkshopType, WorkspaceType } from '@/types/workshop';

// returned colors are key of theme token (antd theme)
export const mapEntityColors = (
  entity: string
  // | string
) => {
  switch (entity) {
    case 'product':
    case 'Product':
    case 'dashboard':
    case 'customerBundle':
    case 'customerbundle':
    case 'CustomerBundle':
    case 'CustomerBundleOption':
      return { color: 'colorPrimary', bg: 'colorPrimaryBg', bgHover: 'colorPrimaryBorder', borderColor: 'transparent' };
    case EntityNames.Crm.account:
    case CrmType.campaigns:
    case EntityNames.Crm.campaign:
    case 'feature':
    case 'legalEntity':
    case 'optionGroup':
    case 'OptionGroup':
    case WorkspaceType.Quote:
    case WorkspaceType.Product:
    case NokiaWorkspaceType.Catalog:
      return { color: 'colorPrimary', bg: 'colorPrimaryBg', bgHover: 'colorPrimaryBorder' };
    case 'lineItem':
    case 'clause':
    case 'clauseLibrary':
    case CrmType.accounts:
      return { bg: 'blue1', color: 'blue', bgHover: 'blue2' };
    case 'contracts':
      return { bg: 'volcano1', color: 'volcano6', bgHover: 'volcano2' };
    case 'catalog':
    case 'catalogs':
    case 'account':
    case NokiaWorkspaceType.Offer:
      return { bg: 'purple1', color: 'purple6', bgHover: 'purple2' };
    case 'bundle':
    case EntityNames.Crm.address:
    case CrmType.address:
    case 'strategy':
    case 'featureGroup':
    case 'clauses':
    case NokiaWorkspaceType.Flow:
      return { bg: 'green1', color: 'green6', bgHover: 'green2' };
    case NokiaWorkspaceType.NSC_Data_Import_2:
      return { bg: 'lime1', color: 'lime6', border: 'lime5' };
    case NokiaWorkspaceType.SI_Data:
    case 'quote':
    case 'smartQuote':
    case 'smartQuotes':
    case 'smartQ':
    case 'SmartQ':
      return { bg: 'cyan1', color: 'cyan6', border: 'cyan5' };
    case approval_status.approved:
      return { bg: 'green1', color: 'green6', border: 'green5' };
    case approval_status.draft:
    case WorkspaceType.Pricing:
    case 'Sales':
    case 'category':
      return { bg: 'gold1', color: 'gold6', border: 'gold5', bgHover: 'gold2' };
    case approval_status.pending:
    case 'cosmos':
    case 'subscription':
    case WorkspaceType.Subscription:
    case 'Procurement':
      return { bg: 'purple1', color: 'purple6', border: 'purple5' };
    case 'consumption':
    case EntityNames.Crm.lead:
    case CrmType.leads:
      return { bg: 'blue1', color: 'blue6', border: 'blue5' };
    case 'sql':
      return { bg: 'magenta1', color: 'magenta6', border: 'magenta5' };
    case EntityNames.Crm.note:
    case CrmType.notes:
    case 'option':
    case 'dataset':
      return { bg: 'colorFillSecondary', color: 'colorText', bgHover: 'colorFill' };
    case 'order':
    case 'time':
    case 'profile':
    case 'location':
    case 'standalone':
    case 'priceListItem':
    case 'multiDimension':
    case 'template':
    case 'discount_percent':
    case CrmType.opportunities:
    case EntityNames.Crm.opportunity:
    case EntityNames.Crm.opportunity_team:
    case 'revenueEntitlement':
      return { bg: 'orange1', color: 'orange6' };
    case EntityNames.Crm.contact:
    case CrmType.contacts:
    case 'attribute':
    case WorkspaceType.Contract:
      return { bg: 'colorWarningBg', color: 'colorWarning', bgHover: 'white' };
    case 'opportunityNumber':
    case 'numberOfLeads':
    case 'numberOfOpportunities':
    case 'numberOfEmployees':
    case 'title':
    case 'parentAccountName':
    case 'Recipe':
      return { bg: 'colorPrimary', color: 'colorTextBtn' };
    case 'accountName':
    case 'accountNumber':
    case 'ownerName':
    case 'PricePoint':
      return { bg: 'blue6', color: 'colorTextBtn' };
    case 'accountType':
    case 'startDate':
    case 'endDate':
    case 'campaignType':
    case 'opportunityType':
      return { bg: 'gold6', color: 'colorTextBtn' };
    case 'accountSource':
      return { color: 'red6' };
    case 'leadSource':
      return { bg: 'red6', color: 'colorTextBtn' };
    case 'expectedRevenue':
    case 'annualRevenue':
    case 'amountAllOpportunities':
      return { bg: 'yellow6', color: 'colorTextBtn' };
    case 'employeesCount':
      return { bg: 'purple6', color: 'colorTextBtn' };
    case 'opportunityStage':
    case 'status':
      return { bg: 'colorSuccess', color: 'colorTextBtn' };
    case 'parentAccount':
      return { bg: 'magenta1', color: 'magenta6', border: 'magenta5' };
    case 'firstName':
    case 'lastName':
      return { bg: 'cyan6', color: 'colorTextBtn' };
    case WorkshopType.Subscription:
      return { bg: 'colorPrimary' };
    case WorkshopType.Consumption:
      return { bg: 'colorSuccess' };
    case WorkshopType.Configuration:
      return { bg: 'cyan6' };
    case 'featureX':
    case 'featurex':
    case 'parentCampaignName':
    case 'campaignName':
    case 'campaign':
      return { bg: 'cyan1', color: 'cyan6', border: 'cyan5', bgHover: 'cyan2' };
    case 'success':
    case 'contract':
      return { bg: 'green1', color: 'green6', border: 'green3' };
    case 'fail':
      return { bg: 'red1', color: 'red6', border: 'red3' };
    case 'running':
      return { bg: 'geekblue1', color: 'geekblue6', border: 'geekblue3' };
    case 'aborted':
      return { bg: 'yellow1', color: 'yellow6', border: 'yellow3' };
    case 'canceled':
      return { border: 'grey5' };
    case 'industry':
      return { bg: 'pink6' };
    case 'contact':
      return { bg: 'volcano1', color: 'volcano6' };
    default:
      return { color: 'colorTextBg' };
  }
};

const AttributeIcon: React.FC<{ style: React.CSSProperties }> = ({ style }) => <Text style={style}>A</Text>;
const FeatureGroupIcon: React.FC<{ style: React.CSSProperties }> = ({ style }) => <Text style={style}>F</Text>;

export const mapEntityIcon = ({
  entity,
  size = 16,
  token,
  color,
  styles,
  theme,
  countGroups
}: {
  entity: string;
  size?: number;
  token?: GlobalToken;
  color?: string;
  theme?: THEME;
  styles?: CSSProperties;
  countGroups?: number;
}) => {
  const style = {
    fontSize: size,
    color: color || (token ? (token[mapEntityColors(entity).color as keyof GlobalToken] as string) : undefined),
    ...styles
  };
  // console.log(entity);

  switch (entity) {
    case 'approval':
      return <FileDoneOutlined style={style} />;
    case 'dashboard':
    case 'dashboards':
      return <DashboardOutlined style={style} />;
    case 'template':
    case 'templates':
      return <BuildOutlined style={style} />;
    case CrmType.accounts:
    case EntityNames.Crm.account:
    case 'legalEntity':
    case 'accountName':
    case 'parentAccount':
    case 'parentAccountName':
    case 'ownerName':
    case 'users':
      return <UserOutlined style={style} />;
    case CrmType.campaigns:
    case EntityNames.Crm.campaign:
    case 'campaignName':
    case 'parentCampaignName':
      return <RiseOutlined style={style} />;
    case 'feature':
      return <StarOutlined style={style} />;
    case 'product':
    case WorkspaceType.Product:
      return <CodeSandboxOutlined style={style} />;
    case 'optionGroup':
    case 'OptionGroup':
      return <SisternodeOutlined style={style} />;
    case 'category':
    case 'subscriptions':
    case 'subscription':
    case WorkspaceType.Subscription:
      return <PartitionOutlined style={style} />;
    case 'contract':
    case 'contracts':
    case WorkspaceType.Contract:
    case 'Procurement':
    case 'Additional Information':
      return <FileTextOutlined style={style} />;
    case 'featurex':
    case 'featureX':
      return <DeploymentUnitOutlined style={style} />;
    case CrmType.opportunities:
    case EntityNames.Crm.opportunity:
    case EntityNames.Crm.opportunity_team:
      return <GlobalOutlined style={style} />;
    case 'quote':
    case 'quoteBid':
    case WorkspaceType.Quote:
      return <NodeExpandOutlined style={style} />;
    case 'bundle':
    case 'Bundle':
    case 'customerBundle':
    case 'CustomerBundle':
      return <GoldOutlined style={style} />;
    case EntityNames.Crm.address:
    case CrmType.address:
      return <PushpinOutlined style={style} />;
    case 'Adjustments':
    case 'strategy':
      return <ControlOutlined style={style} />;
    case 'featureGroup':
      return <FeatureGroupIcon style={style} />;
    case EntityNames.Crm.note:
    case CrmType.notes:
      return <FileOutlined style={style} />;
    case 'CustomerBundleOption':
    case 'option':
      return <SubnodeOutlined style={style} />;
    case 'dataset':
      return <DatabaseOutlined style={style} />;
    case 'order':
      return <ShoppingOutlined style={style} />;
    case 'standalone':
      return <UngroupOutlined style={style} />;
    case 'Associated Groups':
      return <GroupOutlined style={style} />;
    case 'Associated Roles':
    case 'Associated Users':
    case 'Associated Approvers':
    case 'Associated Account Managers':
    case 'Associated Customer Teams':
      return <UserSwitchOutlined style={style} />;
    case 'priceListItem':
    case WorkspaceType.Pricing:
    case 'Sales':
      return <GrCurrency style={style} />;
    case EntityNames.Crm.lead:
    case CrmType.leads:
    case 'accountSource':
    case 'leadSource':
    case 'General':
      return <AppstoreOutlined style={style} />;
    case 'Conditions':
      return <NodeIndexOutlined style={style} />;
    case 'Contract & Comments':
      return <CommentOutlined style={style} />;
    case EntityNames.Crm.contact:
    case CrmType.contacts:
    case 'accountManager':
      return <ContactsOutlined style={style} />;
    case 'attribute':
      return <AttributeIcon style={style} />;
    case 'opportunityNumber':
    case 'accountNumber':
      return <NumberOutlined style={style} />;
    case 'accountType':
    case 'campaignType':
    case 'opportunityType':
      return <OneToOneOutlined style={style} />;
    case 'employeesCount':
      return <UsergroupAddOutlined style={style} />;
    case 'annualRevenue':
    case 'expectedRevenue':
    case 'amountAllOpportunities':
    case 'currencyIsoCode':
      return <DollarOutlined style={style} />;
    case 'industry':
      return (
        <Image
          alt="factory"
          src={theme === THEME.LIGHT ? '/icons/factory-light.svg' : '/icons/factory-dark.svg'}
          width={20}
          height={20}
          style={style}
        />
      );
    case 'opportunityStage':
      return <FundViewOutlined style={style} />;
    case 'startDate':
    case 'endDate':
      return <CalendarOutlined style={style} />;
    case 'status':
      return <StockOutlined style={style} />;
    case 'numberOfLeads':
    case 'numberOfOpportunities':
    case 'numberOfEmployees':
      return <FieldNumberOutlined style={style} />;
    case 'title':
      return <CheckCircleOutlined style={style} />;
    case 'firstName':
    case 'lastName':
      return <AccountBookOutlined style={style} />;
    case 'lineItem':
    case 'clmMenu':
    case 'smartContract':
    case 'smartContracts':
    case 'smartContractsMenu':
      return (
        <Image
          alt="button"
          src={'/icons/menu/smart-contract.svg'}
          width={size || 20}
          height={size || 20}
          style={style}
        />
      );
    case 'smartQuote':
    case 'smartQuotes':
    case 'smartCPQ':
    case 'smartCpq':
    case 'smartCpqMenu':
    case 'CPQ':
    case 'cpq':
    case 'SmartQ':
    case 'smartQ':
      return (
        <Image alt="button" src={'/icons/menu/smart-quotes.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'basics':
    case 'basic':
    case 'Basic':
    case 'basicMenu':
      return <Image alt="button" src={'/icons/menu/group.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'datasetsMenu':
      return (
        <Image alt="button" src={'/icons/menu/dataset.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'clauses':
    case 'clause':
      return <FileProtectOutlined style={style} />;
    case WorkshopType.Subscription:
      return <Image alt="factory" src={'/icons/ads-click.svg'} width={size || 20} height={size || 20} style={style} />;
    case WorkshopType.Consumption:
      return <Image alt="factory" src={'/icons/ssid-chart.svg'} width={size || 20} height={size || 20} style={style} />;
    case WorkshopType.Configuration:
      return (
        <Image alt="factory" src={'/icons/display-settings.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'rocket':
    case 'multiDimension':
    case 'Dimensions':
      return <RocketOutlined style={style} />;
    case 'time':
      return <FieldTimeOutlined style={style} />;
    case 'location':
      return <EnvironmentOutlined style={style} />;
    case 'heading':
      return <Image alt="heading" src={'/dynamic/heading.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'textEditor':
      return <AlignLeftOutlined style={style} />;
    case 'list':
      return <UnorderedListOutlined style={style} />;
    case 'table':
      return <TableOutlined style={style} />;
    case 'icon':
      return <StarOutlined style={style} />;
    case 'image':
      return <FileImageOutlined style={style} />;
    case 'video':
      return <PlayCircleOutlined style={style} />;
    case 'button':
      return <Image alt="button" src={'/dynamic/button.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'designSpacer':
      return <PicCenterOutlined style={style} />;
    case 'columns':
      return <Image alt="columns" src={'/dynamic/columns.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'dropdown':
      return (
        <Image alt="dropdown" src={'/dynamic/dropdown.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'textInput':
      return (
        <Image alt="text-input" src={'/dynamic/text-input.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'urlField':
      return <LinkOutlined style={style} />;
    case 'dateInputField':
      return <CalendarOutlined style={style} />;
    case 'checkbox':
      return <CheckSquareOutlined style={style} />;
    case 'tag':
      return <TagsOutlined style={style} />;
    case 'formClause':
    case 'Associated Policies':
      return <FileDoneOutlined style={style} />;
    case 'Associated Territories':
      return <AuditOutlined style={style} />;
    case 'catalog':
    case 'catalogs':
    case 'Catalog':
      return <BookOutlined style={style} />;
    case 'Recipe':
      return (
        <Image alt="button" src={'/icons/price-recipe.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'PricePoint':
    case 'profile':
      return (
        <Image
          alt="button"
          src={'/icons/price-point.svg'}
          width={size || 20}
          height={size || 20}
          style={{
            ...style,
            filter: 'invert(82%) sepia(41%) saturate(7494%) hue-rotate(351deg) brightness(101%) contrast(96%)'
          }}
        />
      );
    case 'ManualAdjustment':
      return <Image alt="button" src={'/icons/discount.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'dashboardMenu':
      return (
        <Image alt="button" src={'/icons/menu/dashboard.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'accountMenu':
    case 'account':
      return (
        <Image alt="button" src={'/icons/menu/account.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'opportunityMenu':
    case 'opportunity':
      return (
        <Image alt="button" src={'/icons/menu/opportunity.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'quoteMenu':
      return <Image alt="button" src={'/icons/menu/quote.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'revenueEntitlementMenu':
    case 'revenueEntitlement':
      return (
        <Image
          alt="button"
          src={'/icons/menu/subscriptions.svg'}
          width={size || 20}
          height={size || 20}
          style={style}
        />
      );
    case 'clauseMenu':
    case 'clauseLibrary':
      return <Image alt="button" src={'/icons/menu/clause.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'contractMenu':
      return (
        <Image alt="button" src={'/icons/menu/contracts.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'templateMenu':
      return (
        <Image
          alt="button"
          src={'/icons/menu/contract-template.svg'}
          width={size || 20}
          height={size || 20}
          style={style}
        />
      );
    case 'campaignMenu':
    case 'campaign':
      return (
        <Image alt="button" src={'/icons/menu/campaign.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'approvalMenu':
    case 'approvals':
      return (
        <Image alt="button" src={'/icons/menu/approval.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'contactMenu':
    case 'contact':
      return (
        <Image alt="button" src={'/icons/menu/contact.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case 'leadMenu':
    case 'lead':
      return <Image alt="button" src={'/icons/menu/leads.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'cdsMenu':
      return <Image alt="button" src={'/icons/menu/cds.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'nscMenu':
    case 'nsc':
      return <Image alt="button" src={'/icons/menu/nsc.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'pdsMenu':
    case 'pds':
      return <Image alt="button" src={'/icons/menu/pds.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'reportsMenu':
    case 'reports':
    case NokiaWorkspaceType.Flow:
    case NokiaWorkspaceType.NSC_Data_Import_2:
      return (
        <Image alt="button" src={'/icons/menu/reports.svg'} width={size || 20} height={size || 20} style={style} />
      );
    case NokiaWorkspaceType.Catalog:
      return <Image alt="button" src={'/icons/catalog.svg'} width={size || 20} height={size || 20} style={style} />;
    case NokiaWorkspaceType.Pricing:
      return <Image alt="button" src={'/icons/pricing.svg'} width={size || 20} height={size || 20} style={style} />;
    case NokiaWorkspaceType.Offer:
      return <Image alt="button" src={'/icons/offer.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'oneToOneCFE':
    case NokiaWorkspaceType.SI_Data:
      return <Image alt="button" src={'/icons/oneToOne.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'manyToOneCFE':
      return <Image alt="button" src={'/icons/manyToOne.svg'} width={size || 20} height={size || 20} style={style} />;
    case 'crmMenu':
      return <ProjectOutlined style={style} />;
    default:
      // eslint-disable-next-line no-case-declarations
      const iconMap: any = {
        1: '/icons/menu/group.svg',
        2: '/icons/menu/smart-contract.svg',
        3: '/icons/menu/smart-quotes.svg',
        4: '/icons/menu/dataset.svg'
      };
      // console.log('countGroups', countGroups);

      return includes(entity, 'Menu') && countGroups ? (
        <Image
          alt="button"
          src={iconMap[countGroups] || iconMap[1]}
          width={size || 20}
          height={size || 20}
          style={style}
        />
      ) : (
        <QuestionCircleOutlined style={style} />
      );
  }
};
