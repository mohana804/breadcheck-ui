import React from 'react';

import { CaretRightOutlined, CloseOutlined } from '@ant-design/icons';
import { Button, Collapse, Flex, Tree, theme } from 'antd';
import { isEmpty } from 'lodash';

import Empty from '@/components/custom/Empty';
import { Title } from '@/components/custom/Typography';

import { getSelectedConfigOptionTreeData } from '../helper';

const SelectedOptionsReview: React.FC<{ selectedOptions: any[]; onClose: () => any }> = ({
  selectedOptions,
  onClose
}) => {
  const { token } = theme.useToken();

  return (
    <div className="size-full" style={{ borderLeft: `1px solid ${token.colorBorder}` }}>
      <Flex
        className="h-14 px-3 py-2 justify-between items-center"
        style={{ borderBottom: `1px solid ${token.colorBorder}` }}
      >
        <Title level={5}>Selected Options</Title>
        <Button shape="circle" type="text" icon={<CloseOutlined />} onClick={onClose} />
      </Flex>

      <div style={{ height: 'calc(100% - 56px)' }} className="p-4 overflow-auto">
        {isEmpty(selectedOptions) ? (
          <Empty type="colorful"></Empty>
        ) : (
          selectedOptions.map((OG) => (
            <Collapse
              key={OG.id}
              defaultActiveKey={[OG.id]}
              className="mb-3 [&_.ant-collapse-header]:bg-white"
              expandIcon={({ isActive }: { isActive?: boolean }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
              items={[
                {
                  key: OG.id,
                  label: OG.name,
                  children: (
                    <Tree
                      showLine
                      defaultExpandAll
                      treeData={getSelectedConfigOptionTreeData(OG, OG.selectedOptions)}
                      filterTreeNode={() => true}
                    />
                  )
                }
              ]}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default SelectedOptionsReview;
