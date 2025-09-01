import { useEffect, useState } from 'react';

import * as Icons from '@ant-design/icons';
import { Select as AntSelect, Button, Input } from 'antd';
import { uniqueId } from 'lodash';
import styled from 'styled-components';

import { inputDefaultShadow, inputErrorShadow, inputPrimaryShadow, inputWarningShadow } from '@/theme/shadows';

import Loading from '../common/loading/Loading';

const StyledSelect = styled(AntSelect)`
  .ant-select-selector {
    border-color: transparent !important;
    box-shadow: ${inputDefaultShadow} !important;
    &:hover,
    &:has(input:focus) {
      box-shadow: ${inputPrimaryShadow} !important;
    }
  }

  &.ant-select-status-warning > .ant-select-selector {
    box-shadow: ${inputWarningShadow} !important;
  }
  &.ant-select-status-error > .ant-select-selector {
    box-shadow: ${inputErrorShadow} !important;
    &:hover,
    &:has(input:focus) {
      box-shadow: ${inputErrorShadow} !important;
    }
  }

  &.ant-select-multiple.ant-select-lg > .ant-select-selector {
    height: 40px;
  }
`;

const ICONS_PER_PAGE = 10;

const IconSelect = (props: any) => {
  const { selectedIcon, setSelectedIcon } = props;

  const [icons, setIcons] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [allIcons, setAllIcons] = useState<any>([]);

  useEffect(() => {
    const loadAllIcons = () => {
      const iconKeys: any = Object.keys(Icons);
      const iconList = iconKeys.map((key: any) => ({ key, Icon: (Icons as any)[key] }));
      setAllIcons(iconList);
    };

    loadAllIcons();
  }, []);

  const loadIcons = () => {
    setLoading(true);
    const filteredIcons = allIcons.filter((icon: any) => icon.key.toLowerCase().includes(searchKeyword.toLowerCase()));
    const start = page * ICONS_PER_PAGE;
    const end = start + ICONS_PER_PAGE;
    const newIcons = filteredIcons.slice(start, end);
    setIcons((prev: any) => [...prev, ...newIcons]);
    setLoading(false);
    if (newIcons.length < allIcons.length) {
      setHasMore(true);
    } else {
      setHasMore(false);
    }
  };

  useEffect(() => {
    if (allIcons.length > 0) {
      loadIcons();
    }
    // eslint-disable-next-line
  }, [allIcons]);

  useEffect(() => {
    setPage(0);
    setIcons([]);
    setHasMore(true);
  }, [searchKeyword]);

  useEffect(() => {
    if (hasMore) {
      loadIcons();
    }
    // eslint-disable-next-line
  }, [page, searchKeyword, hasMore]);

  const handleLoadMore = () => {
    if (hasMore && !loading) {
      setPage((prev) => prev + 1);
    }
  };

  const handleChange = (value: any) => {
    setSelectedIcon(value);
  };

  const handleSearch = (value: any) => {
    setSearchKeyword(value);
  };

  return (
    <StyledSelect
      value={selectedIcon}
      size="large"
      placeholder={'Please Select'}
      virtual={false}
      onChange={handleChange}
      dropdownRender={(menu: any) => (
        <>
          <Input placeholder="Search..." onChange={(e) => handleSearch(e.target.value)} style={{ margin: '8px' }} />
          {menu}
          <div style={{ padding: '8px', textAlign: 'center' }}>
            {loading ? (
              <Loading />
            ) : hasMore ? (
              <Button onClick={handleLoadMore} type="link">
                Load More
              </Button>
            ) : (
              <span>No more icons</span>
            )}
          </div>
        </>
      )}
    >
      {icons.map(({ key, Icon }: any) => (
        <AntSelect.Option key={uniqueId(key)} value={key} label={key}>
          <Icon style={{ fontSize: 20, marginRight: 8 }} />
          {key}
        </AntSelect.Option>
      ))}
    </StyledSelect>
  );
};

export default IconSelect;
