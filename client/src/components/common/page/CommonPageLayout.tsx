import React from 'react';

import { Flex, theme } from 'antd';
import styled from 'styled-components';

import PermissionGuard from '@/components/guards/PermissionGuard';
import { hasNoAPIAccess } from '@/helpers/common/api';

import CommonPageHeading, { CommonPageHeadingProps } from './CommonPageHeading';
import ErrorResult from '../ErrorResult';
import Loading from '../loading/Loading';

const Center = styled(Flex)`
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
`;

export type CommonPageLayoutProps = {
  error?: any;
  modals?: React.ReactNode[];
  loading?: 'indicator' | 'spin';
  children: React.ReactNode;
  headingProps?: CommonPageHeadingProps;
  separateContent?: React.ReactNode;
};
const CommonPageLayout: React.FC<CommonPageLayoutProps> = ({
  error,
  modals,
  loading,
  children,
  headingProps,
  separateContent
}) => {
  const { token } = theme.useToken();

  const getContentHeight = () => {
    let carry = 0;

    if (separateContent) {
      carry += 42; // separate height
    }
    if (headingProps) {
      carry += 68; // heading height

      // carry += headingProps.breadcrumb ? 76 : 68;
      // carry += headingProps.desc ? 24 : 0;
    }

    return `calc(100% - ${carry}px)`;
  };

  return (
    <div className="h-full overflow-auto">
      <PermissionGuard entityName={headingProps?.disablePermissions ? undefined : headingProps?.entityName}>
        {headingProps && <CommonPageHeading {...headingProps} isSeparate={!!separateContent} />}

        {headingProps && separateContent && (
          <div className="h-[42px]" style={{ background: token.colorBgContainer }}>
            {separateContent}
          </div>
        )}
        <div
          className={`px-4 py-6 rounded-lg overflow-auto ${!separateContent ? 'rounded-tl-none rounded-tr-none pt-0' : ''}`}
          style={{
            background: token.colorBgBase,
            height: getContentHeight()
          }}
        >
          {loading == 'indicator' && <Loading />}
          {loading == 'spin' && (
            <Center>
              <Loading />
            </Center>
          )}
          {!!error && (
            <Center>
              {hasNoAPIAccess(error) ? (
                <ErrorResult error={{}} errorMessage={error?.data?.code} />
              ) : (
                <ErrorResult error={JSON.stringify(error)} errorMessage="Error while fetching data!" />
              )}
            </Center>
          )}

          {!error && !loading && children}

          {/* MODALS */}
          {modals?.map((modal) => modal)}
        </div>
      </PermissionGuard>
    </div>
  );
};

export default CommonPageLayout;
