'use client';
import React, { useEffect, useState } from 'react';

import { Tabs } from 'antd';

import { ApiPathNames } from '@/constants/entity';
import useAppDispatch from '@/hooks/useAppDispatch';
import useTheme from '@/hooks/useTheme';
import crmAPI, { useGetCrmObjectQuery } from '@/redux/actions/crmAPI';
import { GraphNodeData } from '@/types/graph';

import { mapAccount360, mapAccountHierarchy } from './helper';
import Graph from '../common/graph/Graph';

/* eslint-disable */
enum TreeType {
  Account360 = 'Account360',
  Hierarchy = 'Hierarchy'
}
/* eslint-enable */

const AccountHierarchy: React.FC<{ accountId: string }> = ({ accountId }) => {
  const dispatch = useAppDispatch();
  const { theme } = useTheme();

  const [treeData, setTreeData] = useState<GraphNodeData>();
  const [fetchingAccount360, setFetchingAccount360] = useState<boolean>(true);
  const [account360Data, setAccount360Data] = useState<any>();
  const [layoutType, setLayoutType] = useState<TreeType>(TreeType.Account360);

  const { data: hierarchyByAccountId, isFetching: fetchingHierarchy } = useGetCrmObjectQuery({
    pathName: `${ApiPathNames.Crm.account_hierarchy_by_accountId}?accountId=${accountId}`
  });

  useEffect(() => {
    fetchAccount360();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAccount360 = async () => {
    const account360Resp: any = await dispatch(
      crmAPI.endpoints.postCrmObject.initiate({
        pathName: ApiPathNames.Crm.account_360,
        requestBody: { id: accountId }
      })
    );
    setAccount360Data(account360Resp?.data?.data?.[0]);
    setFetchingAccount360(false);
  };

  useEffect(() => {
    if (layoutType === TreeType.Hierarchy && hierarchyByAccountId) {
      setTreeData(mapAccountHierarchy(hierarchyByAccountId));
    }
    if (layoutType !== TreeType.Hierarchy && account360Data) {
      setTreeData(mapAccount360(account360Data, theme));
    }
  }, [hierarchyByAccountId, account360Data, layoutType, theme]);

  return (
    <div className="h-full w-full">
      <Tabs
        size="small"
        onChange={(key) => setLayoutType(key as TreeType)}
        items={Object.keys(TreeType).map((layout) => ({
          id: layout,
          key: layout,
          label: layout
        }))}
      />
      <div style={{ height: 'calc(100% - 41px)' }}>
        {layoutType === TreeType.Hierarchy && (
          <Graph
            loading={fetchingHierarchy}
            treeData={treeData}
            nodeSize={{ x: 300, y: 160 }}
            orientation="vertical"
            depthFactor={200}
            separation={{ siblings: 2.5, nonSiblings: 2.5 }}
          />
        )}
        {layoutType === TreeType.Account360 && (
          <Graph
            loading={fetchingAccount360}
            treeData={treeData}
            nodeSize={{ x: 300, y: 150 }}
            orientation="horizontal"
            depthFactor={500}
            separation={{ siblings: 1.1, nonSiblings: 1.1 }}
          />
        )}
      </div>
    </div>
  );
};

export default AccountHierarchy;
