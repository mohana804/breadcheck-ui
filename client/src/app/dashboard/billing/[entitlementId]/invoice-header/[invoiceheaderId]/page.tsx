'use client';

import React, { useEffect, useState } from 'react';

import { Flex, theme, message } from 'antd';
import axios from 'axios';
import { useRouter, useSearchParams } from 'next/navigation';
import { IoMdDownload } from 'react-icons/io';
import { VscPreview } from 'react-icons/vsc';

import AdminLayout from '@/components/admin/AdminLayout';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getInvoiceHeaderMetadata, getInvoiceLineItemMetadata } from '@/components/common/metadata/billing/billing';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetSmartQuoteDataByTypeQuery, useUpsertSmartQuoteMutation } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { getLocalStorage } from '@/utils/localStorage';

import PreviewInvoiceModal from './PreviewInvoiceModal';
import SendInvoiceModal from './SendInvoiceModal';

const docGen_uri: string = (process.env.NEXT_PUBLIC_DOCGEN_URI as string) || '';

const InvoiceHeaderDetail = ({ params }: { params: { entitlementId: string; invoiceheaderId: string } }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = searchParams?.get('source');
  const { entitlementId, invoiceheaderId } = params;
  const { token: themeToken } = theme.useToken();
  const [pagination, setPagination] = useState({ page: 0, size: 10 });
  const [sections] = useState(['Details', 'Line Items']);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
  const [isSendInvoiceMode, setIsSendInvoiceMode] = useState<boolean>(false);
  const [updateHeader] = useUpsertSmartQuoteMutation();

  const invoiceHeaderDetailQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { entitlementid: entitlementId, id: invoiceheaderId },
      limit: 1,
      offset: 0,
      type: 'invoiceheader'
    },
    { skip: !entitlementId }
  );

  const invoiceLineItemsQuery = useGetSmartQuoteDataByTypeQuery(
    {
      body: { invoiceheaderid: invoiceheaderId },
      limit: pagination.size,
      offset: pagination.page,
      type: 'invoicelineitem'
    },
    { skip: !invoiceheaderId }
  );

  const handleDirectDownload = () => {
    const link = document.createElement('a');
    link.href = pdfUrl || '';
    link.download = invoiceHeaderDetailQuery.data?.results?.[0]?.invoicenumber || 'invoice.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePayment = async () => {
    try {
      const response = await updateHeader({
        body: {
          id: invoiceheaderId,
          status: 'Closed'
        },
        type: 'invoiceheader'
      });
      invoiceHeaderDetailQuery?.refetch();
      dispatchResponseMessage({
        entity: 'Payment',
        response,
        successMessage: 'Sent successfully',
        errorMessage: 'Failed to send'
      });
    } catch (error: any) {
      console.error('Error processing payment:', error.message);
      dispatchResponseMessage({
        entity: 'Invoice',
        errorMessage: 'Failed to send'
      });
      message.error('Failed to process payment. Please try again.');
    }
  };

  useEffect(() => {
    const fetchPDF = async () => {
      try {
        const token = getLocalStorage('accessToken');
        const response = await axios.get(`${docGen_uri}/download-invoice/${invoiceheaderId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          responseType: 'blob'
        });
        const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
        const fileUrl = URL.createObjectURL(pdfBlob);
        setPdfUrl(fileUrl);
      } catch (error: any) {
        console.error('Error fetching PDF:', error.message);
      }
    };

    if (invoiceheaderId) {
      fetchPDF();
    }
  }, [invoiceheaderId]);

  const handlePaginationChange = (page: number, size: number) => {
    setPagination({ page: page - 1, size });
  };

  const renderButtons = () => {
    const status = invoiceHeaderDetailQuery.data?.results?.[0]?.status;

    return [
      <Button key="download" size="large" type="primary" icon={<IoMdDownload />} onClick={handleDirectDownload}>
        Download
      </Button>,
      <Button key="preview" size="large" type="default" icon={<VscPreview />} onClick={() => setIsPreviewMode(true)}>
        Preview
      </Button>,
      status !== 'Invoice Sent' && status !== 'Closed' && (
        <Button
          key="invoice"
          size="large"
          type="default"
          icon={<VscPreview />}
          onClick={() => setIsSendInvoiceMode(true)}
        >
          Send Invoice
        </Button>
      ),
      status === 'Invoice Sent' && (
        <Button key="payment" size="large" type="default" onClick={handlePayment}>
          Awaiting Payment
        </Button>
      )
    ].filter(Boolean); // Filter out falsy values (e.g., when the "Payment" button is not rendered)
  };

  return (
    <AdminLayout
      headingProps={{
        title: 'Invoice Header',
        onBack: () => router.push(`/dashboard/billing/${entitlementId}?source=${source}`),
        breadcrumb: [
          {
            title: 'Billing Dashboard',
            href: source === 'dashboard' ? '/dashboard/billing' : `/dashboard/crm/account/${source}`
          },
          { title: 'Invoice' }
        ],
        buttons: renderButtons()
      }}
      error={undefined}
      onReload={() => {}}
      modalState={undefined}
      onCloseModal={() => {}}
    >
      <Flex vertical gap={themeToken.padding} className="h-full">
        <ScrollSpy initialSection="Details" sections={sections} titles={['Details', 'Line Items']}>
          {sections.map((section) => (
            <React.Fragment key={section}>
              {section === 'Details' && (
                <>
                  {invoiceHeaderDetailQuery.isError && (
                    <ErrorResult
                      error={invoiceHeaderDetailQuery.error}
                      errorMessage="Error while fetching invoice header data!"
                    />
                  )}
                  {invoiceHeaderDetailQuery.isSuccess && (
                    <DetailRenderer
                      items={getInvoiceHeaderMetadata() as IMetadata[]}
                      numCols={3}
                      objectDetail={invoiceHeaderDetailQuery.data?.results?.[0]}
                      selectionMap={{}}
                    />
                  )}
                </>
              )}

              {section === 'Line Items' && (
                <Table
                  loading={invoiceLineItemsQuery.isLoading}
                  error={invoiceLineItemsQuery.error}
                  table={{
                    columnDefs: mapTableColumns({
                      selectionMap: {},
                      fields: getInvoiceLineItemMetadata(),
                      onView: (id: string) =>
                        router.push(
                          `/dashboard/billing/${entitlementId}/invoice-header/${invoiceheaderId}/${id}?source=${source}`
                        )
                    }),
                    rowData: invoiceLineItemsQuery.data?.results
                  }}
                  pagination={{
                    total: invoiceLineItemsQuery.data?.totalRecords,
                    size: 'small',
                    current: invoiceLineItemsQuery.data?.page,
                    defaultPageSize: pagination.size,
                    onChange: handlePaginationChange
                  }}
                />
              )}
            </React.Fragment>
          ))}
        </ScrollSpy>
      </Flex>
      {isPreviewMode && (
        <PreviewInvoiceModal open={isPreviewMode} handleClose={() => setIsPreviewMode(false)} pdfUrl={pdfUrl || ''} />
      )}
      {isSendInvoiceMode && (
        <SendInvoiceModal
          open={isSendInvoiceMode}
          onCancel={() => setIsSendInvoiceMode(false)}
          invoiceHeaderId={invoiceheaderId}
          getQuery={invoiceHeaderDetailQuery}
        />
      )}
    </AdminLayout>
  );
};

export default InvoiceHeaderDetail;
