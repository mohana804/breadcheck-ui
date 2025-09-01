import React, { useEffect, useState } from 'react';

import { Col, Flex, Row, Tag, theme } from 'antd';
import { find, isEmpty } from 'lodash';

import Empty from '@/components/custom/Empty';
import Segmented from '@/components/custom/Segmented';
import { Text, Title } from '@/components/custom/Typography';
import ConfigureStatusModal from '@/components/settings/modal/ConfigureStatusModal';
import { ApiPathNames } from '@/constants/entity';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useGetMetabenchApiQuery,
  useGetMetabenchObjectByCustomPathQuery,
  useGetSmartQuoteDetailsByTypeQuery
} from '@/redux/actions';
import { SettingsViewProps } from '@/types/settings';

import ContractScrollSpyModal from '../modal/ContractScrollSpyModal';

type Props = SettingsViewProps & {
  openedModal: string | undefined;
  setOpenedModal: any;
};

const ConfigurationView: React.FC<Props> = ({ selectedTab, type, preferences, openedModal, setOpenedModal }) => {
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const { token } = theme.useToken();
  const allOfferChevronsQuery = useGetMetabenchObjectByCustomPathQuery({
    pathName: `${ApiPathNames.Metabench.chevron_by_name}?isActive=true&entityName=quote`
  });
  const allContractChevronsQuery = useGetMetabenchObjectByCustomPathQuery({
    pathName: `${ApiPathNames.Metabench.chevron_by_name}?isActive=true&entityName=contract`
  });

  const getContractOrgSettingsQuery = useGetSmartQuoteDetailsByTypeQuery({ type: 'organizationsettings', body: {} });
  const objectSettingsQuery = useGetMetabenchApiQuery({
    pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=contract`
  });

  const [allChevrons, setAllChevrons] = useState([]);

  useEffect(() => {
    if (type == 'offer' && allOfferChevronsQuery.isSuccess) {
      setAllChevrons(allOfferChevronsQuery.data);
    } else if (type == 'contract' && allContractChevronsQuery.isSuccess) {
      setAllChevrons(allContractChevronsQuery.data);
    }
  }, [allOfferChevronsQuery, allContractChevronsQuery, type]);

  const groupDataByName = (data: any) => {
    if (!isEmpty(data)) {
      const sortedData = [...data].sort((a, b) => Number(a.sequence) - Number(b.sequence));

      return sortedData.reduce((acc, item) => {
        const { name, entityStatus, id, sequence } = item;

        let group = find(acc, (g: any) => g.name === name);
        if (!group) {
          group = { name, entityName: item.entityName, userId: item.userId, statuses: [] };
          acc.push(group);
        }

        // Only add unique statuses based on entityStatus
        if (!group.statuses.some((status: any) => status.entityStatus === entityStatus)) {
          group.statuses.push({ id, entityStatus, sequence });
        }
        return acc;
      }, []);
    }
    return [];
  };

  const groupedData: any = groupDataByName(allChevrons);

  const onRefetch = () => {
    if (type == 'offer') {
      allOfferChevronsQuery.refetch();
    }
    if (type == 'contract') {
      allContractChevronsQuery.refetch();
    }
  };

  return (
    <>
      {(type == 'offer' || type == 'contract') && openedModal === 'header' && (
        <ConfigureStatusModal
          open={true}
          entity={type == 'offer' ? 'quote' : 'contract'}
          onCancel={() => setOpenedModal(undefined)}
          onRefetch={onRefetch}
          preferences={preferences}
        />
      )}

      {openedModal === 'scrollSpy' && (
        <ContractScrollSpyModal
          onCancel={() => setOpenedModal(undefined)}
          onRefetch={objectSettingsQuery.refetch}
          objectSettings={find(objectSettingsQuery.data, (e) => e.entityAPIName === 'contract')}
        />
      )}

      {(type == 'offer' || type == 'contract') && selectedTab === 'header' && (
        <>
          <Title className="mb-3">Details</Title>
          <Flex gap={12} className="p-2 mb-4" style={{ background: token.colorFillQuaternary }}>
            <Flex vertical gap={4} align="flex-start" flex={1}>
              <Text level={1} style={{ color: token.colorTextDescription }}>
                Display Contract Status Bar
              </Text>
              <Tag color={preferences?.settings?.displayQuoteStatusBar ? 'success' : 'error'}>
                {preferences?.settings?.displayQuoteStatusBar ? 'Yes' : 'No'}
              </Tag>
            </Flex>
          </Flex>

          <Title className="mb-3">Status</Title>
          {isEmpty(groupedData) ? (
            <Empty type="colorful" />
          ) : (
            <Flex
              vertical
              style={{ background: token.colorFillQuaternary, border: `1px solid ${token.colorBorder}` }}
              className="rounded-[6px] px-3 pt-3"
            >
              <Row
                key="header"
                className="px-3 py-4"
                style={{
                  background: 'linear-gradient(180deg, #FFFFFF 15.14%, #ECEFF8 74.4%)',
                  borderBottom: `1px solid ${token.colorBorder}`,
                  alignItems: 'center'
                }}
              >
                <Col span={6}>
                  <Text level={2}>Stage Name</Text>
                </Col>

                <Col span={18}>
                  <Text level={2}>Status</Text>
                </Col>
              </Row>
              {groupedData?.map((item: any, index: any) => (
                <Row
                  key={item.name}
                  className="px-3 py-4"
                  style={{
                    borderBottom: index < groupedData.length - 1 ? `1px solid ${token.colorBorder}` : '',
                    alignItems: 'center'
                  }}
                >
                  <Col span={6}>
                    <Text level={2}>{item?.name}</Text>
                  </Col>

                  <Col span={18}>
                    {item?.statuses?.map((status: any) => (
                      <Tag key={status.id} className="mr-3">
                        {status.entityStatus}
                      </Tag>
                    ))}
                  </Col>
                </Row>
              ))}
            </Flex>
          )}
        </>
      )}

      {type == 'contract' && selectedTab === 'orgSetting' && (
        <>
          <Flex vertical gap={12} className="p-2 mb-4" style={{ background: token.colorFillQuaternary }}>
            <Flex vertical gap={4} align="flex-start" flex={1}>
              <Text level={1} style={{ color: token.colorTextDescription }}>
                Notify Before Contract Expiration Days
              </Text>
              <Tag color="success">
                {getContractOrgSettingsQuery.isSuccess &&
                  (() => {
                    const value = getContractOrgSettingsQuery?.data?.results?.[0]?.settingvalue;
                    if (value) {
                      if (JSON.parse(value)) {
                        return JSON.parse(value).join(',');
                      }
                      if (typeof value === 'string' || typeof value === 'number') {
                        return value;
                      }
                    } else {
                      return '';
                    }
                  })()}{' '}
                Days
              </Tag>
            </Flex>
          </Flex>
        </>
      )}
      {selectedTab == 'Catalog' && (
        <>
          <Title className="mb-3">Catalog Columns</Title>
        </>
      )}
      {selectedTab == 'Bag' && (
        <>
          <Title className="mb-3">Bag Columns</Title>
        </>
      )}

      {selectedTab == 'scrollSpy' && (
        <div>
          <Text>Displayed sections:</Text>
          <Segmented
            size="large"
            className="mt-3"
            options={
              find(objectSettingsQuery.data, (e) => e.entityAPIName === 'contract')?.customFields?.scrollSpy ?? []
            }
          />
        </div>
      )}
    </>
  );
};

export default ConfigurationView;
