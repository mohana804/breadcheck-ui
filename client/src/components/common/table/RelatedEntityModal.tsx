import React, { useEffect, useState } from 'react';

import { ExportOutlined } from '@ant-design/icons';
import { Skeleton } from 'antd';
import filter from 'lodash-es/filter';
import Link from 'next/link';

import { getUserMetadata } from '@/components/common/metadata/admin';
import { getContractMetadata } from '@/components/common/metadata/clm';
import {
  getAccountMetadata,
  getCampaignMetadata,
  getContactMetadata,
  getLeadMetadata,
  getOppMetadata
} from '@/components/common/metadata/crm';
import { getQuoteMetadata } from '@/components/common/metadata/pricing';
import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import { ApiPathNames } from '@/constants/entity';
import { CrmType } from '@/constants/enums';
import { RouteNames } from '@/constants/route';
import { useGetCpqObjectQuery, useGetCrmObjectByIdQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { IMetadata } from '@/types/common';

import DetailRenderer from '../DetailRenderer';

type Props = {
  id: string;
  open: boolean;
  onCancel: () => any;
  type: string;
};

const RelatedEntityModal: React.FC<Props> = ({ id, open, onCancel, type }) => {
  const [relatedEntityLink, setRelatedEntityLink] = useState('/dashboard');
  const [items, setItems] = useState<IMetadata[]>([]);
  const [entityData, setEntityData] = useState<any>(null);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const { data, isFetching: fetchingData } = useGetCrmObjectByIdQuery(
    { id, type },
    { skip: !open || !type || !id || !(type in CrmType) }
  );
  const { data: quoteByIdData, isFetching: fetchingQuote } = useGetCpqObjectQuery(
    { pathName: `${ApiPathNames.Cpq.quote}/${id}` },
    { skip: !open || !type || !id || type in CrmType }
  );

  useEffect(() => {
    if (type) {
      if (type in CrmType) {
        setEntityData(data);
      }
      switch (type) {
        case CrmType.accounts: {
          setRelatedEntityLink(`${RouteNames.Crm.account}/${id}`);
          const mapped: any[] = filter(
            getAccountMetadata({ selectionMap: selectOptionsQuery?.data }),
            (eachFld) => eachFld?.isViewableOnModal
          );
          setItems(mapped);
          break;
        }
        case CrmType.campaigns: {
          setRelatedEntityLink(`${RouteNames.Crm.campaign}/${id}`);
          const mapped: any[] = filter(
            getCampaignMetadata({ selectionMap: selectOptionsQuery?.data }),
            (eachFld) => eachFld?.isViewableOnModal
          );
          setItems(mapped);
          break;
        }
        case CrmType.contacts: {
          setRelatedEntityLink(`${RouteNames.Crm.contact}/${id}`);
          const mapped: any[] = filter(
            getContactMetadata({ selectionMap: selectOptionsQuery?.data }),
            (eachFld) => eachFld?.isViewableOnModal
          );
          setItems(mapped);
          break;
        }
        case CrmType.leads: {
          setRelatedEntityLink(`${RouteNames.Crm.lead}/${id}`);
          const mapped: any[] = filter(
            getLeadMetadata({ selectionMap: selectOptionsQuery?.data }),
            (eachFld) => eachFld?.isViewableOnModal
          );
          setItems(mapped);
          break;
        }
        case CrmType.opportunities: {
          setRelatedEntityLink(`${RouteNames.Crm.opportunity}/${id}`);
          const mapped: any[] = filter(
            getOppMetadata({ selectionMap: selectOptionsQuery?.data }),
            (eachFld) => eachFld?.isViewableOnModal
          );
          setItems(mapped);
          break;
        }
        case 'contract': {
          setRelatedEntityLink(`${RouteNames.Clm.contract}/${id}`);
          const mapped: any[] = filter(
            getContractMetadata({ selectionMap: selectOptionsQuery?.data }),
            (eachFld) => eachFld?.isViewableOnModal
          );
          setItems(mapped);
          break;
        }
        case 'quote': {
          setRelatedEntityLink(`${RouteNames.Cpq.quote}/${id}`);
          const mapped: any[] = filter(
            getQuoteMetadata({ selectionMap: selectOptionsQuery?.data }),
            (eachFld) => eachFld?.isViewableOnModal
          );
          setItems(mapped);
          setEntityData(quoteByIdData);
          break;
        }
        case 'user': {
          setRelatedEntityLink(`${RouteNames.Rbac.user}/${id}`);
          const mapped: any[] = filter(
            getUserMetadata({ selectionMap: selectOptionsQuery?.data }),
            (eachFld) => eachFld?.isViewableOnModal
          );
          setItems(mapped);
          break;
        }
        default:
          setItems([]);
      }
    }
  }, [data, id, quoteByIdData, selectOptionsQuery, type]);

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      title={entityData?.name ?? 'Related Entity'}
      footer={null}
      headerButtons={[
        <Link key={1} href={relatedEntityLink} target="_blank">
          <Button key={1} shape="circle" icon={<ExportOutlined />} size="large" />
        </Link>
      ]}
      width={600}
    >
      <div className="mt-2">
        {fetchingData || fetchingQuote ? (
          <Skeleton active />
        ) : (
          <DetailRenderer
            items={items}
            numCols={1}
            objectDetail={entityData}
            selectionMap={selectOptionsQuery?.data}
            isShowLink={true}
          />
        )}
      </div>
    </Modal>
  );
};

export default RelatedEntityModal;
