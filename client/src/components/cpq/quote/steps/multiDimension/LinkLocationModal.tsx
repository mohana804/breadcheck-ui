import React, { useState } from 'react';

import { CloseOutlined } from '@ant-design/icons';
import { Button, Checkbox, Flex, Tag, theme, Tooltip } from 'antd';
import { isEmpty, some } from 'lodash';

import Empty from '@/components/custom/Empty';
import { SearchBox } from '@/components/custom/Input';
import { Text } from '@/components/custom/Typography';
import { IMDLocation } from '@/types/cpq/multiDimension';

import { getLocationName } from './helper';

type Props = {
  locations: IMDLocation[];
  selectedLocations: IMDLocation[];
  onClose: () => any;
  onSelectLocation: (location: IMDLocation) => any; // eslint-disable-line no-unused-vars
  onLinkLocations: () => any;
};

const LinkLocationModal: React.FC<Props> = ({
  locations,
  selectedLocations,
  onClose,
  onLinkLocations,
  onSelectLocation
}) => {
  const { token } = theme.useToken();
  const [searchLocationText, setSearchLocationText] = useState('');

  return (
    <div className="size-full">
      <Flex className="mb-3 justify-between items-center">
        <Text level={4} strong style={{ color: token.colorPrimary }}>
          Link Location
        </Text>
        <Button icon={<CloseOutlined />} shape="circle" type="text" onClick={onClose} />
      </Flex>

      <Text>Details</Text>

      <div
        className="mt-2 p-4 rounded"
        style={{ border: `1px solid ${token.colorBorder}`, height: 'calc(100% - 121px)' }}
      >
        <Flex gap={8} align="center" className="mb-2">
          <SearchBox
            placeholder="Search something"
            onChange={(e) => setSearchLocationText(e.target.value.toLowerCase())}
          />
          {/* <Button icon={<PlusOutlined />} className="size-8" /> */}
        </Flex>

        <div style={{ height: 'calc(100% - 40px)', overflow: 'auto' }}>
          {isEmpty(locations) ? (
            <Flex className="size-full items-center justify-center">
              <Empty type="colorful" />
            </Flex>
          ) : (
            <Flex vertical gap={8}>
              {locations
                .filter((l) => getLocationName(l).toLowerCase().includes(searchLocationText))
                .map((location) => (
                  <Flex
                    key={getLocationName(location)}
                    className="px-3 h-12 items-center justify-between rounded"
                    style={{ border: `1px solid ${token.colorBorder}` }}
                  >
                    <Tooltip title={getLocationName(location)}>
                      <Checkbox
                        className="location-checkbox"
                        checked={some(selectedLocations, (l) => getLocationName(l) === getLocationName(location))}
                        onChange={() => onSelectLocation(location)}
                      >
                        <Text className="ml-2 text-sm w-[140px]" ellipsis>
                          {getLocationName(location)}
                        </Text>
                      </Checkbox>
                    </Tooltip>
                    <Tag color={location.type == 'hierarchy' ? 'cyan' : 'magenta'}>{location.type}</Tag>
                  </Flex>
                ))}
            </Flex>
          )}
        </div>
      </div>

      <Flex className="pt-4 justify-end">
        <Button type="primary" onClick={onLinkLocations}>
          Ok
        </Button>
      </Flex>
    </div>
  );
};

export default LinkLocationModal;
