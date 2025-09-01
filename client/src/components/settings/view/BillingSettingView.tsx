import React from 'react';

import styled from 'styled-components';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getBillingPreferencesMetadata, getTaxInvoicesMetadata } from '@/components/common/metadata/billing/billing';

const IntegrationDataDiv = styled.div`
  .ant-tabs-tab-btn {
    font-size: 1rem;
  }
  .ant-row {
    margin: 8px 0;

    .ant-col {
      padding: 16px;
      font-size: 0.9rem;
      .ant-flex {
        line-height: 16px;
        .icon {
          font-size: 1rem;
        }
      }

      &.value-wrap {
        background: #f7f7f7;
        word-wrap: break-word;
        span {
          padding: 8px;
        }
      }
    }
  }
`;

const BillingSettingView: React.FC<any> = ({ selectedTab, query }) => {
  return (
    <IntegrationDataDiv>
      <DetailRenderer
        items={selectedTab === 'billingPreferences' ? getBillingPreferencesMetadata({}) : getTaxInvoicesMetadata()}
        numCols={3}
        objectDetail={query?.data?.[0]}
        selectionMap={{}}
      />
    </IntegrationDataDiv>
  );
};

export default BillingSettingView;
