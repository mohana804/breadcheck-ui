'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';

import axios from 'axios';
import { renderAsync } from 'docx-preview';
import { useSearchParams } from 'next/navigation';
import styled from 'styled-components';

import InlineEditModal from '@/components/clm/contract/InlineEditModal';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  docGen_uri,
  useGetContractAgreementByIdQuery,
  useGetDocGenObjectQuery,
  usePostClmObjectMutation
} from '@/redux/actions';
import { getLocalStorage, setLocalStorage } from '@/utils/localStorage';

interface OnlineEditPageProps {
  params: { agreementId: string; token: string };
}

const SuccessMessage = styled.div`
  text-align: center;
  padding: 40px;
  background: ${({ theme }) => theme.antd.colorBgElevated};
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.antd.colorBorder};
`;

const SuccessTitle = styled.h2`
  color: ${({ theme }) => theme.antd.colorTextSecondary};
  font-size: 24px;
  margin-bottom: 24px;
`;

const ActionButton = styled.button`
  background: ${({ theme }) => theme.antd.colorPrimary};
  color: white;
  border: none;
  padding: 12px 24px;
  font-size: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-top: 16px;

  &:hover {
    background: ${({ theme }) => theme.antd.colorPrimaryHover};
  }

  &:active {
    background: ${({ theme }) => theme.antd.colorPrimaryActive};
  }
`;

const OnlineEditPage: React.FC<OnlineEditPageProps> = ({ params }) => {
  const { agreementId, token } = params;
  const searchParams = useSearchParams();
  const email = searchParams?.get('email') || '';
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const styleRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(true);
  const [isHtmlLoading, setIsHtmlLoading] = useState(true);
  const [html, setHtml] = useState('');
  const [tokenError, setTokenError] = useState(false);
  const [checkinSuccess, setCheckinSuccess] = useState(false);
  const [hasCriticalError, setHasCriticalError] = useState(false);
  const [linkRequested, setLinkRequested] = useState(false);

  const { data: contractAgreementByIdQuery, error: agreementError } = useGetContractAgreementByIdQuery(
    {
      pathName: ApiPathNames.Clm.contract_agreements,
      id: agreementId
    },
    { skip: !agreementId || !token }
  );

  const { data: agreementsByContractIdQuery, error: agreementsError } = useGetDocGenObjectQuery(
    { pathName: `${ApiPathNames.DocGen.agreement_by_contract}/${contractAgreementByIdQuery?.contractId}` },
    { skip: !contractAgreementByIdQuery?.contractId }
  );

  const [requestNewLink] = usePostClmObjectMutation();

  useEffect(() => {
    if (!bodyRef.current) bodyRef.current = document.createElement('div');
    if (!styleRef.current) styleRef.current = document.createElement('div');
  }, []);

  const getDocxToHtml = useCallback(async (): Promise<string | null> => {
    try {
      const token = getLocalStorage('accessToken');
      const url = `${docGen_uri}/docx-to-html/${agreementId}`;
      const response = await axios({
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: 'GET',
        url
      });
      const contentHtml = response?.data?.data;
      return contentHtml;
    } catch (error: any) {
      console.log('error: ', error);
    }
    return null;
  }, [agreementId]);

  const renderDocx = async (arrayBuffer: any) => {
    try {
      if (!bodyRef.current) {
        bodyRef.current = document.createElement('div');
      }
      if (!styleRef.current) {
        styleRef.current = document.createElement('div');
      }

      await renderAsync(arrayBuffer, bodyRef.current, styleRef.current, {
        className: 'docx',
        inWrapper: false,
        renderChanges: true
      });
      const content = bodyRef.current.innerHTML;
      return content;
    } catch (error) {
      console.error(error);
    }
  };

  const getHTMLFile = useCallback(
    async (id: string, file: any): Promise<string | null> => {
      try {
        const response = await axios({
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          method: 'GET',
          responseType: 'blob',
          url: `${docGen_uri}/download-agreement/${id}`
        });

        if (file.fileType === 'docx') {
          let htmlContent = '';
          const htmlFromApi = await getDocxToHtml();
          if (htmlFromApi) {
            htmlContent = htmlFromApi;
          } else {
            const renderedContent = await renderDocx(response.data);
            htmlContent = renderedContent || '';
          }
          return htmlContent ?? null;
        }

        return null;
      } catch (error: any) {
        if (error?.response?.status === 401 || error?.response?.status === 403) {
          setTokenError(true);
        }
        return null;
      }
    },
    [token, getDocxToHtml]
  );

  const handleRequestNewLink = async () => {
    // Log the request for analytics/monitoring
    console.log('User requested new link for agreement:', {
      agreementId,
      email,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      currentUrl: window.location.href
    });

    const response = await requestNewLink({
      pathName: 'contracts/request-new-link',
      requestBody: {
        emailId: email,
        documentId: agreementId
      }
    }).unwrap();

    console.log(response);
    setLinkRequested(true);
    dispatchResponseMessage({
      entity: 'Online Edit',
      messageType: 'info',
      name: '',
      infoMessage: <>Link request submitted. Please wait while we genarate a new access link</>
    });
  };

  useEffect(() => {
    setLocalStorage('accessToken', token);
    setMounted(true);
  }, [token]);

  useEffect(() => {
    const fetchHtml = async () => {
      setIsHtmlLoading(true);
      if (contractAgreementByIdQuery && contractAgreementByIdQuery.id) {
        const htmlContent = await getHTMLFile(contractAgreementByIdQuery.id, contractAgreementByIdQuery);
        setHtml(htmlContent || '');
      } else if (agreementError && agreementId) {
        const htmlContent = await getHTMLFile(agreementId, { fileType: 'docx' });
        setHtml(htmlContent || '');
      }
      setIsHtmlLoading(false);
    };
    fetchHtml();
  }, [contractAgreementByIdQuery, agreementError, agreementId, getHTMLFile]);

  useEffect(() => {
    if (tokenError || agreementError || agreementsError) {
      setHasCriticalError(true);
    }
  }, [tokenError, agreementError, agreementsError]);

  if (!mounted) return null;

  return (
    <>
      {hasCriticalError ? (
        <SuccessMessage>
          <SuccessTitle>This link has expired. Please request a new link.</SuccessTitle>
          {!linkRequested && <ActionButton onClick={handleRequestNewLink}>Request New Link</ActionButton>}
        </SuccessMessage>
      ) : checkinSuccess ? (
        <SuccessMessage>
          <SuccessTitle>Check-in successful!</SuccessTitle>
        </SuccessMessage>
      ) : isHtmlLoading ? (
        <SuccessMessage>
          <SuccessTitle>Loading document...</SuccessTitle>
        </SuccessMessage>
      ) : html ? (
        <InlineEditModal
          open={open}
          onClose={() => setOpen(false)}
          editedData={{
            ...(contractAgreementByIdQuery
              ? {
                  documentId: contractAgreementByIdQuery.id,
                  contractId: contractAgreementByIdQuery.contractId,
                  fileName: contractAgreementByIdQuery.file?.name,
                  fileInfo: contractAgreementByIdQuery
                }
              : { agreementId }),
            html: html
          }}
          onRefetchData={() => setCheckinSuccess(true)}
          agreements={agreementsByContractIdQuery}
          token={token}
          onError={() => setHasCriticalError(true)}
          onCheckinSuccess={() => setCheckinSuccess(true)}
          disableComments={false}
          editMode="online-edit"
          onlineEditEmail={email}
        />
      ) : null}
    </>
  );
};

export default OnlineEditPage;
