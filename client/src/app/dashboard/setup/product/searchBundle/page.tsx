'use client';
import React, { useState } from 'react';

import { SearchOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { isEmpty } from 'lodash';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import Loading from '@/components/common/loading/Loading';
import Collapse from '@/components/custom/Collapse';
import Empty from '@/components/custom/Empty';
import { SearchBox } from '@/components/custom/Input';
import { Title } from '@/components/custom/Typography';
import ProductBundleItem from '@/components/setup/product/ProductBundleItem';
import ProductLayout from '@/components/setup/product/ProductLayout';
import { ProductRenderType } from '@/constants/renderType';
import { useSearchBundleMutation } from '@/redux/actions';

const SearchBundle: React.FC = () => {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [searchBundle, { data, isLoading }] = useSearchBundleMutation();

  const handleBack = () => {
    router.push('/dashboard/setup/product');
  };

  const handleSearch = (input: string) => {
    setSearchText(input);
    searchBundle({ user_input: input });
  };

  return (
    <ProductLayout
      breadcrumb={[{ title: 'Products', href: '/dashboard/setup/product' }, { title: 'Search Bundle' }]}
      detailName={'Products'}
      mode={undefined}
      openedFormType={ProductRenderType.Product}
      editedData={[]}
      onBack={handleBack}
      onCloseModal={() => {}}
    >
      <Flex vertical align={'center'} style={{ height: 'calc(100% - 30px)', overflow: 'hidden' }}>
        <SearchBox
          placeholder="Search something"
          size="large"
          enterButton={
            <>
              <SearchOutlined className="mr-2" />
              Search
            </>
          }
          onSearch={handleSearch}
        />
        {isLoading ? (
          <Flex className="size-full items-center justify-center">
            <Loading />
          </Flex>
        ) : (
          <div className="size-full">
            {!searchText && (
              <Image src={'/searchBundle.svg'} alt="Search Bundle" className="w-full" width={400} height={400} />
            )}
            {searchText && (
              <>
                <Title level={5} style={{ fontWeight: 500 }} className="py-6">
                  {isEmpty(data) ? 'No result' : `All search results with “${searchText}”`}
                </Title>
                {!data || isEmpty(data) ? (
                  <Empty type="colorful" />
                ) : (
                  <div style={{ height: 'calc(100% - 130px)', overflow: 'auto' }}>
                    <Collapse
                      items={data.map((item: any) => ({
                        key: item['Bundle Name'],
                        label: item['Bundle Name'],
                        children: <ProductBundleItem data={item} searchText={searchText} />
                      }))}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </Flex>
    </ProductLayout>
  );
};

export default SearchBundle;
