'use client';
import React, { useState } from 'react';

import { Flex, Tabs } from 'antd';

import CommonPageLayout from '@/components/common/page/CommonPageLayout';
import ProfileTabs from '@/components/profile/ProfileTabs';
import { ProfileLayoutType } from '@/types/profile';

const ProfilePage: React.FC = () => {
  const [layoutType, setLayoutType] = useState<ProfileLayoutType>(ProfileLayoutType.MyDetails);

  return (
    <CommonPageLayout headingProps={{ title: 'User Profile' }}>
      <Flex vertical className="h-full">
        <Tabs
          className="[&_.ant-tabs-nav]:m-0 w-fit"
          size="small"
          activeKey={layoutType}
          onChange={(key) => setLayoutType(key as ProfileLayoutType)}
          items={Object.keys(ProfileLayoutType).map((layout) => ({
            id: layout,
            key: layout,
            label: layout === ProfileLayoutType.MyDetails ? 'My Details' : layout
          }))}
        />
        <div style={{ height: 'calc(100% - 28px)', overflow: 'auto', paddingTop: 12 }}>
          <ProfileTabs layoutType={layoutType} />
        </div>
      </Flex>
    </CommonPageLayout>
  );
};

export default ProfilePage;
