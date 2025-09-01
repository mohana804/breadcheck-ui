'use client';
import React, { useEffect, useState } from 'react';

import { RightOutlined } from '@ant-design/icons';
import { Card, Flex, theme } from 'antd';
import { includes, startCase } from 'lodash';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';
import styled from 'styled-components';

import ClauseListPage from '@/components/clm/clause/ClauseListPage';
import ContractWorkspace from '@/components/common/workshop/ContractWorkspace';
import { Text, Title } from '@/components/custom/Typography';
import EsignatureView from '@/components/workshop/EsignatureView';
import WorkshopLayout from '@/components/workshop/WorkshopLayout';
import WorkshopOverview from '@/components/workshop/WorkshopOverview';
import WorkshopTag from '@/components/workshop/WorkshopTag';
import useAppSelector from '@/hooks/useAppSelector';
import { useGetUserPreferencesQuery } from '@/redux/actions';
import { setWorkshopTab } from '@/redux/silces/workshop/workshopSlice';
import { Mode } from '@/types/modal';
import { WorkshopType, WorkspaceType } from '@/types/workshop';

import ContractPage from '../clm/contract/page';
import Templates from '../template/page';

const StyledWorkshopCard = styled(Card)<{ $active: boolean }>`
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
      return props.theme.antd.colorPrimaryBGHover;
    } else return props.theme.antd.colorBackground;
  }} !important;

  &:hover {
    background-color: ${(props) => props.theme.antd.colorPrimaryBGHover} !important;
  }
`;

const StyledWorkspaceCard = styled(Card)<{ $hover: any }>`
  &,
  & * {
    transition: 0.3s;
  }
  border-radius: 8px;
  background-color: ${(props) => props.theme.antd.colorBackground} !important;
  padding: 12px 12px 20px 12px;
  cursor: pointer;
  border-color: ${(props) => props.theme.antd.colorBorder} !important;

  &:hover {
    background-color: ${(props) => {
      if (props.$hover === WorkspaceType.Contract) {
        return props.theme.antd.colorWarning;
      } else if (props.$hover === WorkspaceType.Quote || props.$hover === WorkspaceType.Product) {
        return props.theme.antd.colorPrimary;
      } else if ([WorkspaceType.Subscription, 'Procurement'].includes(props.$hover)) {
        return props.theme.antd.purple6;
      } else if ([WorkspaceType.Pricing, 'Sales'].includes(props.$hover) || props.$hover.includes('Price')) {
        return props.theme.antd.gold6;
      }
    }} !important;
    .icon-workshop > div {
      background-color: white !important;
    }
  }
`;

type WorkshopCardConfig = { icon: React.ReactNode; title: string; description: string; href?: string };

const Workshop: React.FC = () => {
  const { token }: any = theme.useToken();
  const router = useRouter();
  const searchParams = useSearchParams();
  const entity = searchParams?.get('entity');
  const tab = searchParams?.get('tab');
  const dispatch = useDispatch();

  const [title, setTitle] = useState<string>('');
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();
  const [showSubCards, setShowSubCards] = useState<WorkspaceType>();
  const [selectedWorkshop, setSelectedWorkshop] = useState<WorkshopType>(WorkshopType.Subscription);
  const [triggerRefetch, setTriggerRefetch] = useState(0);

  const workshopTab = useAppSelector((state) => state.workshop.workshopTab);
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const { data: preferences } = useGetUserPreferencesQuery({}, { refetchOnMountOrArgChange: true });
  const isCPQUser = !preferences?.customFields?.userType || preferences?.customFields?.userType === 'CPQ User';

  useEffect(() => {
    if (workshopTab) setTitle(startCase(workshopTab));
  }, [workshopTab]);

  useEffect(() => {
    if (entity && tab) {
      dispatch(setWorkshopTab(tab));
      setTitle(startCase(tab));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entity, tab]);

  const WorkshopCard = ({
    icon,
    title,
    type,
    description,
    onClick
  }: {
    icon: any;
    title: string;
    type: WorkshopType;
    description: string;
    onClick: () => any;
  }) => (
    <StyledWorkshopCard
      $active={selectedWorkshop === type}
      className="w-full p-0 bg-white bg-opacity-90 rounded-lg cursor-pointer transition-all"
      onClick={onClick}
    >
      <div className="flex gap-4">
        {icon}
        <div className="flex flex-col w-full">
          <Title level={4} className="text-xl font-normal leading-8 flex justify-between text-nowrap">
            {title} <RightOutlined className="text-sm" />
          </Title>
          <Text className="text-sm font-normal leading-6 text-indigo-500">{description}</Text>
        </div>
      </div>
    </StyledWorkshopCard>
  );

  const WorkspaceCard = ({
    icon,
    title,
    description,
    onClick
  }: {
    icon?: any;
    title: string;
    description?: string;
    onClick: () => any;
  }) => (
    <StyledWorkspaceCard
      $hover={title}
      className="border rounded-lg p-3 cursor-pointer w-full transition-all flex items-center justify-center"
      onClick={onClick}
    >
      <div className="flex flex-col gap-2 items-center justify-center">
        {icon}
        <Title level={4} className="text-xl font-semibold text-opacity-90 text-center text-nowrap">
          {title}
        </Title>
        {description && (
          <Text
            className="text-base font-normal text-opacity-60 text-center px-2"
            style={{ color: token.colorTextDescription }}
          >
            {description}
          </Text>
        )}
      </div>
    </StyledWorkspaceCard>
  );

  const workshopTypeMapping: any = {
    Subscription: {
      icon: <WorkshopTag type={WorkshopType.Subscription} />,
      title: 'Subscription',
      description: 'Pay up-front',
      type: WorkshopType.Subscription
    },
    Consumption: {
      icon: <WorkshopTag type={WorkshopType.Consumption} />,
      title: 'Consumption',
      description: 'Pay as you go',
      type: WorkshopType.Consumption
    },
    Configuration: {
      icon: <WorkshopTag type={WorkshopType.Configuration} />,
      title: 'Configuration',
      description: 'Config as you go',
      type: WorkshopType.Configuration
    }
  };

  const checkWorkshopType = (type: WorkshopType) => {
    const config = workshopTypeMapping[type];

    if (config) {
      return (
        <WorkshopCard
          icon={config.icon}
          title={config.title}
          type={config.type}
          description={config.description}
          onClick={() => {
            setSelectedWorkshop(type);
            if (showSubCards) setShowSubCards(undefined);
          }}
        />
      );
    }

    return null;
  };

  const workspaceTypeMapping: Record<string, WorkshopCardConfig[]> = {
    Subscription: [
      {
        icon: <WorkshopTag type={WorkspaceType.Quote} size={24} />,
        title: 'Quote workspace',
        description: ''
      },
      {
        icon: <WorkshopTag type={WorkspaceType.Contract} size={24} />,
        title: 'Contract workspace',
        description: ''
      },
      {
        icon: <WorkshopTag type={WorkspaceType.Subscription} size={24} />,
        title: 'Subscription workspace',
        description: ''
      }
    ],
    Consumption: [
      {
        icon: <WorkshopTag type={WorkspaceType.Quote} size={24} />,
        title: 'Quote workspace',
        description: ''
      },
      {
        icon: <WorkshopTag type={WorkspaceType.Contract} size={24} />,
        title: 'Contract workspace',
        description: ''
      },
      {
        icon: <WorkshopTag type={WorkspaceType.Subscription} size={24} />,
        title: 'Subscription workspace',
        description: ''
      }
    ],
    Configuration: [
      {
        icon: <WorkshopTag type={WorkspaceType.Product} size={24} />,
        title: 'Product workspace',
        description: ''
      },
      {
        icon: <WorkshopTag type={WorkspaceType.Pricing} size={24} />,
        title: 'Pricing workspace',
        description: ''
      }
    ],
    [WorkspaceType.Pricing]: [
      {
        icon: <WorkshopTag type={WorkspaceType.Pricing} size={24} />,
        title: 'Price Profile',
        description: '',
        href: '/dashboard/setup/priceProfile'
      },
      {
        icon: <WorkshopTag type={WorkspaceType.Pricing} size={24} />,
        title: 'Price Recipe',
        description: '',
        href: '/dashboard/setup/priceRecipe'
      },
      {
        icon: <WorkshopTag type={WorkspaceType.Pricing} size={24} />,
        title: 'Price List',
        description: '',
        href: '/dashboard/setup/priceList'
      }
    ]
  };

  const handleCardClick = (config: WorkshopCardConfig) => {
    if (config.href) {
      router.push(config.href);
    } else {
      switch (config.title) {
        case WorkspaceType.Contract:
          dispatch(setWorkshopTab('workspace')); // Changed to 'workspace'
          break;
        case WorkspaceType.Pricing:
          setShowSubCards(WorkspaceType.Pricing);
          break;
        default:
          console.log({ title });
          setShowSubCards(undefined);
          break;
      }
    }
  };

  const onProcurementUSerClick = (name: string) => {
    console.log('Procurement User Clicked:', name);
    dispatch(setWorkshopTab('workspace'));
    // if (name === 'Procurement') dispatch(setWorkshopTab('overview'));
    // if (name === 'Sales') router.push('/dashboard/clm/contract');
  };

  const checkWorkspaceCardType = (type: string) => {
    const configs = workspaceTypeMapping[type];

    if (configs) {
      return configs.map((config) => (
        <WorkspaceCard
          key={config.title}
          icon={config.icon}
          title={config.title}
          description={config.description}
          onClick={() => handleCardClick(config)}
        />
      ));
    }
    return null;
  };

  return (
    <WorkshopLayout
      title={!includes(['contract', 'overview', 'templates', 'workspace'], workshopTab) ? title : ''}
      currentTab={workshopTab}
      modalState={modalState}
      onCloseModal={() => setModalState(undefined)}
      onRefetch={() => setTriggerRefetch((prev) => prev + 1)}
    >
      {!workshopTab && (
        <div className="size-full flex items-center justify-center px-14">
          <Flex vertical className="text-center mx-auto w-full" gap={24}>
            <Title level={2} className="text-5xl font-normal leading-tight mb-3">
              {isCPQUser ? 'Your Go-To workspace' : `Welcome to your Go-To workspace, ${user.name}`}
            </Title>
            {isCPQUser && (
              <>
                <Text className="text-xl font-normal leading-8 text-center">
                  One place to design, collaborate, and innovate.
                </Text>
                <div className="flex gap-10 p-6" style={{ background: token.colorPrimaryBg }}>
                  {[WorkshopType.Subscription, WorkshopType.Consumption, WorkshopType.Configuration].map((type) =>
                    checkWorkshopType(type)
                  )}
                </div>
                <div className="flex gap-10">{checkWorkspaceCardType(selectedWorkshop)}</div>
                {showSubCards && <div className="flex gap-10">{checkWorkspaceCardType(showSubCards)}</div>}
              </>
            )}

            {!isCPQUser && (
              <Flex gap={10}>
                {['Sales', 'Procurement'].map((name) => (
                  <WorkspaceCard
                    key={name}
                    icon={<WorkshopTag type={name} size={24} />}
                    title={name}
                    onClick={() => onProcurementUSerClick(name)}
                  />
                ))}
              </Flex>
            )}
          </Flex>
        </div>
      )}
      {/* {workshopTab == 'overview' && <WorkshopOverview setModalState={setModalState} triggerRefetch={triggerRefetch} />} */}
      {workshopTab == 'workspace' && <ContractWorkspace />}
      {workshopTab == 'overview' && <WorkshopOverview />}

      {/* {workshopTab == 'contract' && <ContractListPage />} */}

      {workshopTab == 'contract' ? <ContractPage /> : null}
      {workshopTab == 'e-signature-integration' ? <EsignatureView /> : null}
      {workshopTab == 'clause-management' && (
        <ClauseListPage setModalState={setModalState} triggerRefetch={triggerRefetch} />
      )}

      {workshopTab == 'templates' && <Templates />}
    </WorkshopLayout>
  );
};

export default Workshop;
