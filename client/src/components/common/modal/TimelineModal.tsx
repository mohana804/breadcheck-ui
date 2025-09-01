'use client';
import React, { useEffect, useState } from 'react';

import {
  CloseCircleOutlined,
  InfoCircleOutlined,
  IssuesCloseOutlined,
  PauseCircleOutlined,
  PlayCircleOutlined,
  VerticalAlignBottomOutlined,
  VerticalAlignTopOutlined
} from '@ant-design/icons';
import { Flex, theme } from 'antd';
import { filter, isEmpty, map, sortBy } from 'lodash';
import { Timeline, TimelineEvent } from 'qworks-timeline';

import Empty from '@/components/custom/Empty';
import Modal from '@/components/custom/Modal';
import { QSmartRenderType } from '@/constants/renderType';
import { useGetAllSubsPlanTxsQuery } from '@/redux/actions';
import { convertDateToRender } from '@/utils/dateUtils';

import TitleDivider from './TitleDivider';

type Props = {
  open: boolean;
  openedEntity?: QSmartRenderType;
  editedData?: any;
  onClose: () => any;
};

const TimelineModal: React.FC<Props> = ({ open, openedEntity, editedData, onClose }) => {
  const { token } = theme.useToken();
  const [mappedTransactions, setMappedTransactions] = useState<any[]>([]);

  const txsQuery = useGetAllSubsPlanTxsQuery({ page: 0, size: 20 });
  const statusIconMap: any = {
    'In Trail': <PlayCircleOutlined />,
    Renewed: <IssuesCloseOutlined />,
    Downgraded: <VerticalAlignBottomOutlined />,
    Upgraded: <VerticalAlignTopOutlined />,
    'Trial End': <PauseCircleOutlined />,
    Cancelled: <CloseCircleOutlined />
  };

  const colorMap: any = {
    'In Trail': { bg: token.colorInfoBg, text: token.colorInfoText, border: token.colorInfoBorder },
    'Trial End': { bg: token.colorInfoBg, text: token.colorInfoText, border: token.colorInfoBorder },
    Renewed: { bg: token.colorSuccessBg, text: token.colorSuccessText, border: token.colorSuccessBorder },
    Downgraded: { bg: token.colorSuccessBg, text: token.colorSuccessText, border: token.colorSuccessBorder },
    Upgraded: { bg: token.colorSuccessBg, text: token.colorSuccessText, border: token.colorSuccessBorder },
    Cancelled: { bg: token.colorErrorBg, text: token?.colorErrorText, border: token.colorErrorBorder }
  };

  useEffect(() => {
    console.log(editedData);
    if (txsQuery?.isSuccess) {
      const transactions = filter(
        txsQuery?.data?.content,
        (eachTx) => eachTx?.subscriptionId === editedData.subscriptionId && eachTx?.subscriptionPlanId === editedData.id
      );

      if (!isEmpty(transactions)) {
        const sortedData = sortBy(transactions, (t) => t.startDate);
        const mappedData = map(sortedData, (data) => ({
          name: data.status,
          description: data.description,
          endTime: convertDateToRender(data.endDate),
          startTime: convertDateToRender(data.startDate),
          status: data.status
        }));
        setMappedTransactions(mappedData);
      }
    }
  }, [editedData, txsQuery]);

  return (
    <Modal
      width={1250}
      open={open}
      footer={null}
      onCancel={onClose}
      title={
        <>
          {openedEntity}
          <TitleDivider type="vertical" />
          {editedData?.name}
        </>
      }
    >
      {isEmpty(mappedTransactions) ? (
        <Empty type="colorful" />
      ) : (
        <Flex className="items-center justify-center overflow-auto">
          <Timeline>
            {mappedTransactions.map((eachTx, index) => (
              <TimelineEvent
                isCurrent={index == mappedTransactions.length - 1}
                statusIcon={statusIconMap[eachTx.status]}
                color={token.colorText}
                icon={InfoCircleOutlined}
                key={index}
                topic=""
                topicProps={{ style: { color: '#7D63ED', 'font-size': '16px', 'padding-top': '18px' } }}
                time={String(eachTx.endTime)}
                timeProps={{
                  style: {
                    'font-size': '12px',
                    padding: '4px',
                    color: token.colorText
                  }
                }}
                timeCurrentProps={{
                  style: {
                    'font-size': '12px',
                    padding: '4px',
                    'border-radius': '37px',
                    background: '#FFD533'
                  }
                }}
                // time="26/03/2020 09:51"
                direction={index % 2 === 0 ? 'top' : 'top'}
                title={eachTx.name}
                titleProps={{
                  style: {
                    color: colorMap[eachTx.status]?.text,
                    'font-size': '15px',
                    'font-weight': '400',
                    border: 'solid 1px ' + colorMap[eachTx.status]?.border,
                    padding: '2px 8px',
                    borderRadius: '8px',
                    background: colorMap[eachTx.status]?.bg,
                    width: 'fit-content'
                  }
                }}
                description={eachTx.description}
                descriptionProps={{ style: { color: '#0073ea', 'text-align': 'center' } }}
              />
            ))}
          </Timeline>
        </Flex>
      )}
    </Modal>
  );
};

export default TimelineModal;
