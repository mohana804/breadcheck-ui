import React from 'react';

import { CaretRightOutlined, CloseOutlined } from '@ant-design/icons';
import { Button, Collapse, Flex, Tag, theme } from 'antd';
import { isEmpty } from 'lodash';

import Empty from '@/components/custom/Empty';
import { Text, Title } from '@/components/custom/Typography';
import { IAttribute, IAttributeValue } from '@/types/setup/attribute';

const SelectedAttributesReview: React.FC<{ selectedOptions: any[]; onClose: () => any }> = ({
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

      <div style={{ height: 'calc(100% - 56px)' }} className="p-4">
        {isEmpty(selectedOptions) ? (
          <Empty type="colorful"></Empty>
        ) : (
          selectedOptions.map((attrGrp) => (
            <Collapse
              key={attrGrp.id}
              defaultActiveKey={[attrGrp.id]}
              className="mb-3 [&_.ant-collapse-header]:bg-white"
              expandIcon={({ isActive }: { isActive?: boolean }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
              items={[
                {
                  key: attrGrp.id,
                  label: attrGrp.name,
                  children: (
                    <Flex vertical>
                      {attrGrp.attributes.map((attr: IAttribute & { attributeValues: IAttributeValue[] }) => (
                        <Flex key={attr.id} className="items-center justify-between py-1">
                          <div>
                            <Tag color="gold">A</Tag>
                            <Text level={2}>{attr.name}</Text>
                          </div>
                          <Text level={2} style={{ color: token.colorPrimary }}>
                            {attr.attributeValues.map((val) => val.name).join(', ')}
                          </Text>
                        </Flex>
                      ))}
                    </Flex>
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

export default SelectedAttributesReview;
