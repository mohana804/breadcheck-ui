'use client';
import React from 'react';

import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';

import PageHeading from '@/components/common/page/PageHeading';
import PermissionGuard from '@/components/guards/PermissionGuard';
import { EntityNames } from '@/constants/entity';

type IactionType = {
  action?: () => void;
  name: React.ReactNode;
  icon: React.ReactNode;
};

type Props = {
  children: React.ReactNode;
  breadcrumb?: ItemType[];
  detailName?: string;

  onBack?: () => any;
  primaryAction?: IactionType;
  outlineAction?: IactionType;
};

const ShipmentTrackerJobLayout: React.FC<Props> = ({ children, ...props }) => {
  const { primaryAction, outlineAction, breadcrumb } = props;

  return (
    <>
      <div style={{ overflow: 'hidden', height: '100%' }}>
        <PermissionGuard entityName={EntityNames.Common.partnershipmenttracker}>
          <PageHeading
            breadcrumb={breadcrumb}
            entityName={EntityNames.Common.partnershipmenttracker}
            {...(primaryAction && {
              primaryButton: {
                icon: primaryAction?.icon,
                name: primaryAction?.name
              }
            })}
            {...(outlineAction && {
              outlineButton: {
                icon: outlineAction?.icon,
                name: outlineAction?.name
              }
            })}
            title="Shipment Tracker Jobs"
            //onClickPrimary={primaryAction?.action}
            //onClickOutline={outlineAction?.action}
          />
          <div style={{ height: `calc(100% - ${breadcrumb ? '140px' : '65px'})` }}>{children}</div>
        </PermissionGuard>
      </div>
    </>
  );
};

export default ShipmentTrackerJobLayout;
