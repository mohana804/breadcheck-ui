'use client';

import React, { useEffect, useState } from 'react';

import { DownloadOutlined } from '@ant-design/icons';
import { Button, Spin } from 'antd';
import axios from 'axios';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import ContractLayout from '@/components/clm/contract/Layout';
import Collapse from '@/components/custom/Collapse';
import { Title } from '@/components/custom/Typography';
import { docGen_uri } from '@/redux/actions/clmAPI';
import { getLocalStorage } from '@/utils/localStorage';

const DocContentWrapper = styled.div`
  padding: 12px;
  background: #f5f5f5;
  border-radius: 6px;
`;

const LoadingWrapper = styled.div`
  text-align: center;
  padding: 20px;
`;

const LoadingText = styled.div`
  margin-top: 8px;
  color: #666;
`;

const EmptyContent = styled.div`
  text-align: center;
  padding: 20px;
  color: #999;
`;

const DocumentDetailPage: React.FC<{ params: Params }> = ({ params }) => {
  const router = useRouter();
  const { documentId } = params;

  const [documentName, setDocumentName] = useState<string>('Document');
  const [documentContent, setDocumentContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDocumentContent = async () => {
      setIsLoading(true);
      try {
        const token = getLocalStorage('accessToken');
        const url = `${docGen_uri}/docx-to-html/${documentId}`;
        const response = await axios({
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          method: 'GET',
          url
        });
        const contentHtml = await response?.data?.data;
        setDocumentContent(contentHtml);
        // You might want to fetch the document name from an API as well
        // For now, we'll just use a placeholder
        setDocumentName(`Document ${documentId.substring(0, 8)}...`);
      } catch (error) {
        console.error('Error fetching document content:', error);
        setDocumentContent('');
      } finally {
        setIsLoading(false);
      }
    };

    if (documentId) {
      fetchDocumentContent();
    }
  }, [documentId]);

  const handleBack = () => router.push(`/dashboard/clm/contract`);

  const handleDownload = async () => {
    const token = getLocalStorage('accessToken');
    axios({
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'GET',
      responseType: 'blob',
      url: `${docGen_uri}/download-agreement/${documentId}`
    }).then((response: any) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${documentName}.docx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    });
  };

  return (
    <ContractLayout
      headingProps={{
        title: documentName,
        onBack: handleBack
      }}
      contractType={''}
      onCloseModal={() => {}}
      onRefetchData={() => {}}
    >
      <div className="h-full overflow-auto">
        <Collapse
          isBoxStyle={true}
          defaultActiveKey={'doc-preview'}
          expandIconPosition={'end'}
          items={[
            {
              key: 'doc-preview',
              label: (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '100%'
                  }}
                >
                  <Title>{documentName}</Title>
                  <Button
                    type="text"
                    icon={<DownloadOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload();
                    }}
                    className="mr-2"
                  >
                    Download
                  </Button>
                </div>
              ),
              children: (
                <DocContentWrapper>
                  {isLoading ? (
                    <LoadingWrapper>
                      <Spin />
                      <LoadingText>Loading document content...</LoadingText>
                    </LoadingWrapper>
                  ) : documentContent ? (
                    <div dangerouslySetInnerHTML={{ __html: documentContent }} />
                  ) : (
                    <EmptyContent>No content available</EmptyContent>
                  )}
                </DocContentWrapper>
              )
            }
          ]}
        />
      </div>
    </ContractLayout>
  );
};

export default DocumentDetailPage;
