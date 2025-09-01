'use client';
import React, { useEffect, useState, Fragment } from 'react';

import { Card, Flex, GlobalToken, Layout, theme } from 'antd';
import { startCase } from 'lodash';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import { Text, Title } from '@/components/custom/Typography';
import WorkshopOverview from '@/components/workshop/tabs/WorkshopOverview';
import WorkshopLayout from '@/components/workshop/WorkshopLayout';
import WorkshopTag from '@/components/workshop/WorkshopTag';
import { mapEntityColors } from '@/helpers/common/icon';
import useAppSelector from '@/hooks/useAppSelector';
import { Mode } from '@/types/modal';
import { NokiaWorkspaceType } from '@/types/workshop';

const { Content } = Layout;

const Wrapper = styled(`div`)`
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 24px;
  gap: 24px;
  margin: 0 auto;

  @media (max-width: 1500px) {
    width: fit-content;
    grid-template-columns: repeat(2, 1fr);
  }
`;

const StyledWorkshopCard = styled(Card)<{ $active: boolean; $color: any }>`
  &,
  & * {
    transition: 0.3s;
  }
  width: 100%;
  padding: 0px;
  border-radius: 8px;
  cursor: pointer;

  background-color: ${(props) => {
    if (props.$active) {
      return props.$color;
    } else return props.theme.antd.colorBackground;
  }} !important;

  .ant-typography {
    color: ${(props) => {
      if (props.$active) {
        return 'white';
      }
    }} !important;
  }

  &:hover {
    background-color: ${(props) => props.$color} !important;
    .ant-typography {
      color: white !important;
    }
  }

  @media (max-width: 1500px) {
    width: 300px;
  }
`;

const Import: React.FC = () => {
  const router = useRouter();
  const { token }: any = theme.useToken();

  const [title, setTitle] = useState<string>('');
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  const [selectedWorkshop, setSelectedWorkshop] = useState<NokiaWorkspaceType>();
  const [triggerRefetch, setTriggerRefetch] = useState(0);

  const workshopTab = useAppSelector((state) => state.workshop.workshopTab);

  // console.log({ workshopTab });

  useEffect(() => {
    if (workshopTab) setTitle(startCase(workshopTab));
  }, [workshopTab]);

  const WorkshopCard = ({
    icon,
    title,
    type,
    description,
    onClick
  }: {
    icon: any;
    title: string;
    type: NokiaWorkspaceType;
    description: string;
    onClick: () => any;
  }) => {
    const active = selectedWorkshop === type;
    const mapColors = mapEntityColors(type);

    return (
      <StyledWorkshopCard
        $active={active}
        $color={token[mapColors.color as keyof GlobalToken]}
        className="p-0 bg-white bg-opacity-90 rounded-lg cursor-pointer transition-all"
        onClick={onClick}
      >
        <div className="flex flex-col gap-2 items-center">
          {icon}
          <Title level={4} className="text-xl font-normal leading-8 flex justify-between text-nowrap">
            {title}
          </Title>
          <Text className="text-sm font-normal leading-6" style={{ color: token.colorTextDescription }}>
            {description}
          </Text>
        </div>
      </StyledWorkshopCard>
    );
  };

  const checkWorkshopType = (type: NokiaWorkspaceType) => {
    switch (type) {
      case NokiaWorkspaceType.Catalog:
      default: {
        return (
          <WorkshopCard
            icon={<WorkshopTag type={NokiaWorkspaceType.Catalog} />}
            title="Catalog"
            type={type}
            description="Organize Products and Prices"
            onClick={() => {
              router.push('/dashboard/import/catalog');
              setSelectedWorkshop(type);
            }}
          />
        );
      }
      // case NokiaWorkspaceType.Flow: {
      //   return (
      //     <WorkshopCard
      //       icon={<WorkshopTag type={NokiaWorkspaceType.Flow} />}
      //       title="Data Import"
      //       type={type}
      //       description="Import and Organize Data"
      //       onClick={() => {
      //         router.push('/dashboard/import/catalog?type=NSC DataSet');
      //         setSelectedWorkshop(type);
      //       }}
      //     />
      //   );
      // }
      case NokiaWorkspaceType.NSC_Data_Import_2: {
        return (
          <WorkshopCard
            icon={<WorkshopTag type={NokiaWorkspaceType.NSC_Data_Import_2} />}
            title="NSC Data"
            type={type}
            description="Import and Organize Data"
            onClick={() => {
              router.push('/dashboard/import/nsc');
              setSelectedWorkshop(type);
            }}
          />
        );
      }
      case NokiaWorkspaceType.SI_Data: {
        return (
          <WorkshopCard
            icon={<WorkshopTag type={NokiaWorkspaceType.SI_Data} />}
            title="SI Data"
            type={type}
            description="Import and Organize Data"
            onClick={() => {
              router.push('/dashboard/import/si');
              setSelectedWorkshop(type);
            }}
          />
        );
      }
      //   case NokiaWorkspaceType.Pricing: {
      //     return (
      //       <WorkshopCard
      //         icon={<WorkshopTag type={NokiaWorkspaceType.Pricing} />}
      //         title="Pricing Strategy"
      //         type={type}
      //         description="Create and Maintain Price Strategies"
      //         onClick={() => {
      //           router.push('/dashboard/setup/priceRecipe');
      //           setSelectedWorkshop(type);
      //         }}
      //       />
      //     );
      //   }
      //   case NokiaWorkspaceType.Offer: {
      //     return (
      //       <WorkshopCard
      //         icon={<WorkshopTag type={NokiaWorkspaceType.Offer} />}
      //         title="Offer Management"
      //         type={type}
      //         description="Create Offers"
      //         onClick={() => {
      //           router.push('/dashboard/cpq/quote');
      //           setSelectedWorkshop(type);
      //         }}
      //       />
      //     );
      //   }
    }
  };

  return (
    <WorkshopLayout
      title={title}
      currentTab={workshopTab}
      modalState={modalState}
      onCloseModal={() => setModalState(undefined)}
      onRefetch={() => setTriggerRefetch((prev) => prev + 1)}
    >
      {!workshopTab && (
        <Content className="p-8">
          <div className="flex flex-col gap-10 mx-auto p-6 w-full">
            <Flex vertical className="text-center mx-auto w-full" gap={24}>
              <Title level={2} className="text-5xl font-normal leading-tight">
                Your Go-To workspace
              </Title>
              <Text className="text-xl font-normal leading-8 text-center">
                One place to design, collaborate, and innovate.
              </Text>
            </Flex>
            <Wrapper>
              {[NokiaWorkspaceType.Catalog, NokiaWorkspaceType.NSC_Data_Import_2, NokiaWorkspaceType.SI_Data].map(
                (type) => (
                  <Fragment key={type}>{checkWorkshopType(type)}</Fragment>
                )
              )}
            </Wrapper>
          </div>
        </Content>
      )}
      {workshopTab == 'overview' && <WorkshopOverview setModalState={setModalState} triggerRefetch={triggerRefetch} />}
    </WorkshopLayout>
  );
};

export default Import;
