import React, { useState, ReactNode } from 'react';

import {
  CalendarOutlined,
  FileTextOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  EyeInvisibleOutlined,
  ProfileOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { Layout, Card, Typography, Button, Tabs, Row, Col, Space, Tooltip } from 'antd';
import styled from 'styled-components';

import { getContractRequiredFieldsByType } from '@/components/clm/contract/helper';
import DetailRenderer from '@/components/common/DetailRenderer';
import { getContractMetadata } from '@/components/common/metadata/clm';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { convertDateToReadableFormat } from '@/utils/dateUtils';

const { Header, Content } = Layout;
const { Text } = Typography;

interface TimelineData {
  date: string;
  title: string;
  status: string;
  color: string;
}

interface StyledProps {
  children: ReactNode;
  [key: string]: any;
}

interface IconTitleProps {
  icon: ReactNode;
  children: ReactNode;
}

interface TimelineItemProps {
  item: TimelineData;
  index: number;
  isLast: boolean;
}

interface DocumentViewerProps {
  children: ReactNode;
  zoom: number;
}

interface TimelineDotProps {
  color: string;
}

const StyledLayout: React.FC<StyledProps> = ({ children, ...props }) => (
  <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }} {...props}>
    {children}
  </Layout>
);

const StyledHeader: React.FC<StyledProps> = ({ children, ...props }) => (
  <Header
    style={{
      background: '#fff',
      padding: '0 24px',
      boxShadow: '0 1px 4px rgba(0,21,41,.08)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid #f0f0f0'
    }}
    {...props}
  >
    {children}
  </Header>
);

const HeaderLeft: React.FC<{ children: ReactNode }> = ({ children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>{children}</div>
);

const HeaderRight: React.FC<{ children: ReactNode }> = ({ children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>{children}</div>
);

const ActionIcon = styled.span<{ color?: string; disabled?: boolean }>`
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
  font-size: 22px;
  color: ${({ color, disabled, theme }) => (disabled ? '#ccc' : color || theme.antd.colorPrimary)};
  transition: color 0.2s;
  display: inline-flex;
  align-items: center;
`;

const MainContent: React.FC<{ children: ReactNode }> = ({ children }) => (
  <Content style={{ padding: '24px', display: 'flex', gap: '24px', overflow: 'auto' }}>{children}</Content>
);

const RightPanel: React.FC<{ children: ReactNode }> = ({ children }) => (
  <div
    style={{ width: '480px', display: 'flex', flexDirection: 'column', gap: '20px', height: '100vh', overflow: 'auto' }}
  >
    {children}
  </div>
);

const LeftPanel: React.FC<{ children: ReactNode }> = ({ children }) => <div style={{ flex: 1 }}>{children}</div>;

const StyledCard: React.FC<StyledProps> = ({ children, ...props }) => (
  <Card style={{ borderRadius: '6px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)', ...props.style }} {...props}>
    {children}
  </Card>
);

const TabsCard: React.FC<StyledProps> = ({ children, ...props }) => (
  <Card bodyStyle={{ padding: 0 }} style={{ borderRadius: '6px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }} {...props}>
    {children}
  </Card>
);

const CardTitle: React.FC<IconTitleProps> = ({ icon, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    {icon}
    {children}
  </div>
);

const TimelineContainer: React.FC<{ items: TimelineData[] }> = ({ items }) => (
  <Row
    gutter={[24, 0]}
    style={{
      textAlign: 'center',
      justifyContent: 'space-between',
      alignItems: 'center',
      display: 'flex'
    }}
  >
    <TimelineItem item={items[0]} index={0} isLast={false} />
    <TimelineConnector />
    <TimelineItem item={items[1]} index={1} isLast={true} />
  </Row>
);

const TimelineItem: React.FC<TimelineItemProps> = ({ item }) => (
  <Col span={8}>
    <div style={{ position: 'relative' }}>
      <TimelineDot color={item.color} />
      <TimelineTitle>{item.title}</TimelineTitle>
      <TimelineDate>{item.date}</TimelineDate>
    </div>
  </Col>
);

const TimelineDot: React.FC<TimelineDotProps> = ({ color }) => (
  <div
    style={{
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      backgroundColor: color === 'blue' ? '#1890ff' : '#faad14',
      margin: '0 auto 8px'
    }}
  />
);

const TimelineTitle: React.FC<{ children: ReactNode }> = ({ children }) => (
  <Text strong style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>
    {children}
  </Text>
);

const TimelineDate: React.FC<{ children: ReactNode }> = ({ children }) => (
  <Text type="secondary" style={{ fontSize: '11px' }}>
    {children}
  </Text>
);

const TimelineConnector: React.FC = () => (
  <div
    style={{
      flex: 1,
      height: '2px',
      backgroundColor: '#d9d9d9',
      alignSelf: 'center',
      margin: '0 8px'
    }}
  />
);

const DocumentPreviewCard: React.FC<StyledProps> = ({ children, ...props }) => (
  <StyledCard
    bodyStyle={{ padding: 0 }}
    style={{
      height: 'calc(100vh - 140px)',
      borderRadius: '6px',
      boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
    }}
    {...props}
  >
    {children}
  </StyledCard>
);

const DocumentViewer: React.FC<DocumentViewerProps> = ({ children, zoom }) => (
  <div
    style={{
      height: '100vh',
      background: '#fafafa',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative'
    }}
  >
    <DocumentPage zoom={zoom}>{children}</DocumentPage>
  </div>
);

const DocumentPage: React.FC<DocumentViewerProps> = ({ children, zoom }) => (
  <div
    style={{
      width: '100%',
      maxWidth: '600px',
      height: '93%',
      background: '#fff',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      borderRadius: '4px',
      overflow: 'auto',
      fontSize: `${12 * (zoom / 100)}px`,
      lineHeight: 1.6
    }}
  >
    {children}
  </div>
);

const DocumentContent: React.FC<{ children: ReactNode }> = ({ children }) => (
  <pre
    style={{
      whiteSpace: 'pre-wrap',
      fontFamily: 'Times New Roman, serif',
      margin: 0,
      fontSize: 'inherit'
    }}
  >
    {children}
  </pre>
);

const ZoomText: React.FC<{ children: ReactNode }> = ({ children }) => (
  <Text style={{ minWidth: '45px', textAlign: 'center' }}>{children}</Text>
);

interface InlineEditPreviewProps {
  contractData?: any;
  previewMode?: boolean;
  togglePreview?: () => void;
  source?: string;
  title?: React.ReactNode;
  onClose?: () => void;
  children?: React.ReactNode;
}

const InlineEditPreview: React.FC<InlineEditPreviewProps> = ({
  contractData,
  previewMode,
  togglePreview,
  source,
  title,
  onClose,
  children
}) => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [zoom, setZoom] = useState<number>(100);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const timelineData: TimelineData[] = [
    {
      date: contractData?.effectiveDate ? convertDateToReadableFormat(contractData.effectiveDate) : '-',
      title: 'Effective Date',
      status: 'completed',
      color: 'blue'
    },
    {
      date: contractData?.expirationDate ? convertDateToReadableFormat(contractData.expirationDate) : '-',
      title: 'Expiration Date',
      status: 'completed',
      color: 'blue'
    }
  ];

  const handleZoomOut = (): void => {
    setZoom(Math.max(50, zoom - 10));
  };

  const handleZoomIn = (): void => {
    setZoom(Math.min(200, zoom + 10));
  };

  return (
    <StyledLayout>
      <StyledHeader>
        <HeaderLeft>
          <div
            style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', color: '#6161ff', fontSize: '17px' }}
          >
            {title}
          </div>
        </HeaderLeft>
        <HeaderRight>
          {previewMode && source !== 'preview' && (
            <Tooltip title="Exit Preview">
              <ActionIcon color="#1677ff" onClick={togglePreview}>
                <EyeInvisibleOutlined />
              </ActionIcon>
            </Tooltip>
          )}
          <Button shape="circle" icon={<CloseOutlined />} size="large" onClick={onClose}></Button>
        </HeaderRight>
      </StyledHeader>

      <Layout>
        <MainContent>
          <LeftPanel>
            <DocumentPreviewCard
              title={<CardTitle icon={<FileTextOutlined />}>Document Preview</CardTitle>}
              extra={
                <Space>
                  <Button type="text" icon={<ZoomOutOutlined />} onClick={handleZoomOut} />
                  <ZoomText>{zoom}%</ZoomText>
                  <Button type="text" icon={<ZoomInOutlined />} onClick={handleZoomIn} />
                </Space>
              }
            >
              <DocumentViewer zoom={zoom}>
                <DocumentContent>{children}</DocumentContent>
              </DocumentViewer>
            </DocumentPreviewCard>
          </LeftPanel>

          <RightPanel>
            <TabsCard>
              <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                style={{ margin: 0 }}
                tabBarStyle={{ margin: 0, paddingLeft: '16px' }}
              >
                <Tabs.TabPane tab="Overview" key="overview" />
              </Tabs>
            </TabsCard>

            <StyledCard title={<CardTitle icon={<CalendarOutlined />}>Important Dates</CardTitle>}>
              <TimelineContainer items={timelineData} />
            </StyledCard>

            <StyledCard title={<CardTitle icon={<ProfileOutlined />}>Contract Details</CardTitle>}>
              <DetailRenderer
                items={[
                  ...getContractMetadata({ entityDef: entityDefQuery?.data }),
                  ...getContractRequiredFieldsByType({ type: contractData?.type })
                ]}
                numCols={3}
                objectDetail={contractData}
                selectionMap={selectOptionsQuery?.data}
              />
            </StyledCard>
          </RightPanel>
        </MainContent>
      </Layout>
    </StyledLayout>
  );
};

export default InlineEditPreview;
