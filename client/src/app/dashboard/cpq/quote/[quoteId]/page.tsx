'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

import {
  CopyOutlined,
  DownloadOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
  ShoppingOutlined,
  SnippetsOutlined,
  SyncOutlined
} from '@ant-design/icons';
import { Button, Flex, message, Popover, Tag, theme, Tooltip } from 'antd';
import axios from 'axios';
import { renderAsync } from 'docx-preview';
import { camelCase, filter, find, groupBy, includes, isEmpty, map, sortBy, startCase } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';

import ApprovalsModal from '@/components/approval/ApprovalsModal';
import TransactionModal from '@/components/approval/TransactionModal';
import Bag from '@/components/bag/Bag';
import DocuSignatureActivity from '@/components/clm/contract/DocuSignatureActivity';
import GenerateDocumentModal from '@/components/clm/contract/GenerateDocumentModal';
import UploadDocumentModal from '@/components/clm/contract/UploadDocumentModal';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import Loading from '@/components/common/loading/Loading';
import { getQuoteDocumentMetadata } from '@/components/common/metadata/cpq/quote/quoteDocumentMetadata';
import { getQuoteMetadata } from '@/components/common/metadata/pricing/quote.metadata';
import ScrollSpy from '@/components/common/ScrollSpy';
import StatusBar from '@/components/common/StatusBar';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import BillingPreferencesTable from '@/components/cpq/quote/BillingPreferencesTable';
import LineItemTable from '@/components/cpq/quote/LineItemTable';
import CloneQuoteModal from '@/components/cpq/quote/modal/CloneQuoteModal';
import QuoteLayout from '@/components/cpq/quote/QuoteLayout';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import BillingPreferencesConfigurationModal from '@/components/settings/modal/BillingPreferencesConfigurationModal';
import { defaultStageStatuses } from '@/components/settings/modal/ConfigureStatusModal';
import { approval_status } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { QuoteRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import useCatalog from '@/hooks/useCatalog';
import usePermissions from '@/hooks/usePermissions';
import {
  docGen_uri,
  useGetAllQuotesQuery,
  useGetApprovalWorkflowObjectQuery,
  useGetCpqObjectQuery,
  useGetCrmObjectQuery,
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetMetabenchObjectByCustomPathQuery,
  useGetSelectOptionsQuery,
  usePostDocGenObjectMutation,
  useSyncQuoteToSalesforceMutation
} from '@/redux/actions';
import qSmartAPI from '@/redux/actions/qSmartAPI';
import { IQuote } from '@/types/cpq/quote';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { getLocalStorage } from '@/utils/localStorage';
import eSignIcon from '@public/icons/e-sign.svg';
import inlineEditIcon from '@public/icons/inline-edit.svg';

type Props = { params: Params };

const QuoteDetail: React.FC<Props> = ({ params }) => {
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const modalOpenFirst = useRef<boolean>(!!searchParams.get('modal'));
  const { quoteId } = params;
  const { token: themeToken } = theme.useToken();

  const { bagData, getTotalNetPrice, refetchInitialBag, setQuote } = useCatalog();
  const objectSettingsQuery = useGetMetabenchApiQuery({
    pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=quote`
  });
  const [genaratePDF] = usePostDocGenObjectMutation();
  const [syncQuoteToSalesforce] = useSyncQuoteToSalesforceMutation();

  const [entilData, setEntilData] = useState<any>(null);
  const [modalState, setModalState] = useState<{
    mode: Mode;
    entity?: QuoteRenderType;
    data?: any;
  }>();
  const [sections] = useState<string[]>([
    QuoteRenderType.Quote,
    QuoteRenderType.LineItems,
    // QuoteRenderType.ContractLineItems,
    // QuoteRenderType.AssetLineItems,
    'Billing Preferences',
    'Documents'
  ]);
  const [openedModal, setOpenedModal] = useState<
    | 'approvals'
    | 'statusHistory'
    | 'clone'
    | 'summaryGroups'
    | 'generateDocument'
    | 'uploadDoc'
    | 'addBilingPreferences'
  >();
  const [approvalsByLoggedInUser, setApprovalsByLoggedInUser] = useState<any[]>([]);
  const [triggerRefetch, setTriggerRefetch] = useState(0);
  const [showBag, setShowBag] = useState(false);
  const [userStatuses, setUserStatuses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editData, setEditData] = useState<any>({});
  const [fileData, setFileData] = useState<any>(undefined);
  const bodyRef = useRef<HTMLDivElement | null>(null); // Use MutableRefObject
  const styleRef = useRef<HTMLDivElement | null>(null); // Use MutableRefObject

  const { entityPermission } = usePermissions(EntityNames.Pricing.quote);

  const chevronsByQuoteQuery = useGetMetabenchObjectByCustomPathQuery({
    pathName: `${ApiPathNames.Metabench.chevron_by_name}?isActive=true&entityName=quote`
  });
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Pricing.quote,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const allQuotesQuery = useGetAllQuotesQuery({ page: 0, size: 999 });
  const quoteByIdQuery = useGetCpqObjectQuery({ pathName: `${ApiPathNames.Cpq.quote}/${quoteId}` }, { skip: !quoteId });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const transactionsQuery = useGetApprovalWorkflowObjectQuery(
    {
      pathName: `approval-request/target-object/Quote?targetObject=${quoteId}`
    },
    { skip: true }
  );
  const quoteDocumentsQuery = useGetCpqObjectQuery(
    {
      pathName: `${ApiPathNames.Cpq.agreement_by_quote}/${quoteByIdQuery.data?.id}`
    },
    { skip: !quoteByIdQuery.data }
  );

  const getBillingPrefQuery = useGetCrmObjectQuery(
    {
      pathName: `${ApiPathNames.Crm.billing_preferences}/Quote/${quoteId}`
    },
    { skip: !quoteId }
  );

  useEffect(() => {
    router.replace(pathname);
  }, [router, pathname]);

  useEffect(() => {
    if (searchParams.get('isNewQuote')) {
      handleActionQuote(Mode.Edit);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    if (chevronsByQuoteQuery.isSuccess) {
      let chevrons: any[] = [];
      if (!isEmpty(chevronsByQuoteQuery.data)) {
        chevrons = map(
          groupBy(
            filter(sortBy(chevronsByQuoteQuery.data, [(o) => Number(o.sequence)]), (stt: any) => stt.isActive),
            'name'
          ),
          (statuses: any[], stageName: string) => ({ stage: stageName, statuses })
        );
      } else {
        chevrons = defaultStageStatuses;
      }
      setUserStatuses(chevrons);
    }
  }, [chevronsByQuoteQuery]);

  useEffect(() => {
    if (quoteByIdQuery.isSuccess) {
      setQuote(quoteByIdQuery.data);
      if (modalOpenFirst.current) {
        setModalState({ mode: Mode.Edit, data: quoteByIdQuery.data });
        modalOpenFirst.current = false;
      }
      if (modalState?.mode) {
        setModalState({ ...modalState, data: quoteByIdQuery.data });
      }
      if (includes(['accepted', 'contractcreated'], quoteByIdQuery.data?.status?.toLowerCase())) {
        getEntlData();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteId, quoteByIdQuery]);

  useEffect(() => {
    if (!isEmpty(transactionsQuery?.data) && transactionsQuery?.data !== 'No data found') {
      const email = getLocalStorage('email');
      const approvals = filter(transactionsQuery?.data, (transaction) => {
        return !isEmpty(
          filter(
            transaction.approvalStepTransactions,
            (approvalStep) =>
              approvalStep.approver &&
              approvalStep.approver === email &&
              (approvalStep.status === approval_status.pending || approvalStep.status === approval_status.rejected)
          )
        );
      });
      setApprovalsByLoggedInUser(approvals);
    }
  }, [transactionsQuery]);

  useEffect(() => {
    if (fileData !== undefined) {
      setModalState({ mode: Mode.Edit, data: fileData });
      const newModalState = {
        mode: Mode.Edit,
        entity: fileData.tab || QuoteRenderType.Preview,
        data: {
          documentId: fileData.documentId,
          quoteId: fileData.quoteId,
          fileName: fileData.fileName,
          html: fileData.html,
          fileInfo: fileData.fileInfo,
          url: fileData.url
        }
      };
      setModalState((prev) => {
        if (
          prev?.mode !== newModalState.mode ||
          prev?.entity !== newModalState.entity ||
          JSON.stringify(prev?.data) !== JSON.stringify(newModalState.data)
        ) {
          return newModalState;
        }
        return prev;
      });
    }
  }, [fileData]);

  const handleActionQuote = (mode: Mode) => {
    setModalState({ mode, data: quoteByIdQuery.data });
  };

  const handleViewRow = (id: string, tab: QuoteRenderType) => {
    if (id) router.push(`${pathname}/${tab}/${id}?quoteName=${quoteByIdQuery?.data?.name}`);
    else message.error('No data found');
  };

  const handleEditRow = (id: string, tab: QuoteRenderType) => {
    switch (tab) {
      case QuoteRenderType.BillingPreferences: {
        // eslint-disable-next-line
        const findItem = find(getBillingPrefQuery?.data, (i) => i.id === id);
        setEditData(findItem);
        setOpenedModal('addBilingPreferences');
        break;
      }
      default:
        setEditData(null);
        break;
    }
  };

  const getEntlData = async () => {
    const entlResponse: any = await dispatch(
      qSmartAPI.endpoints.getQSmartObjectsByParent.initiate({
        pathName: `${ApiPathNames.QSmart.revenue_entitlement_quote}/${quoteId}?isActive=true`
      })
    );
    setEntilData(entlResponse?.data);
  };

  const handleRefetch = () => {
    quoteByIdQuery?.refetch();
    // transactionsQuery.refetch();
    quoteDocumentsQuery.refetch();
    setTriggerRefetch((prev) => prev + 1);
    getEntlData();
  };

  const handleCloseModal = () => {
    if (openedModal !== 'clone') {
      setModalState(undefined);
      transactionsQuery.refetch();
    }
    setOpenedModal(undefined);
    setFileData(undefined);
  };

  const handleBack = () => {
    if (showBag) setShowBag(false);
    else router.push(RouteNames.Cpq.quote);
  };

  const handleShowBag = () => {
    setShowBag(true);
  };

  const handleSyncToSalesforce = async () => {
    try {
      setIsLoading(true);
      const response = await syncQuoteToSalesforce(quoteId).unwrap();
      message.success('Quote synced to Salesforce successfully!');
      console.log('Salesforce sync response:', response);
    } catch (error: any) {
      console.error('Salesforce sync error:', error);
      message.error(error?.data?.message || 'Failed to sync to Salesforce. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onXlsDocGenClick = async (type: string) => {
    const timeout = setTimeout(() => {
      setIsLoading(false);
      message.error('Request timed out. Please try again.');
    }, 30000); // 30-second timeout

    try {
      setIsLoading(true);
      const token = getLocalStorage('accessToken');
      const data =
        type === 'bom'
          ? {}
          : {
              recordData: {
                id: quoteId
              },
              templateType: 'QUOTE'
            };
      const url =
        type === 'bom'
          ? `${docGen_uri}/${ApiPathNames.DocGen.download_bom_excel}/${bagData?.configuration?.id}`
          : `${docGen_uri}/generate/cfe/excel`;
      const response = await axios({
        data,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        method: type === 'bom' ? 'GET' : 'POST',
        responseType: 'blob',
        url
      });

      const href = window.URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = href;
      a.setAttribute('download', `${quoteByIdQuery?.data?.name}.xlsx`);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(href);

      message.success('Excel file downloaded successfully.');
    } catch (error: any) {
      message.error(error?.response?.data?.message || 'Failed to generate Excel file. Please try again.');
    } finally {
      clearTimeout(timeout);
      setIsLoading(false);
    }
  };

  // eslint-disable-next-line no-unused-vars
  const onPdfDocGenClick = async () => {
    try {
      await genaratePDF({
        pathName: ApiPathNames.DocGen.pdf,
        requestBody: {
          recordData: { id: quoteId, contractTypes: 'FullKit' },
          templateType: 'QUOTE'
        }
      });
      quoteByIdQuery?.refetch();
      dispatchResponseMessage({
        response: '',
        entity: EntityNames.Pricing.quote,
        messageType: 'info',
        name: '',
        infoMessage: <>Quote document generation is in progress.</>
      });
    } catch (error: any) {
      dispatchResponseMessage({
        response: '',
        entity: EntityNames.Pricing.quote,
        messageType: 'error',
        name: '',
        errorMessage: <>{error?.message}</>
      });
    }
  };

  // eslint-disable-next-line no-unused-vars
  const onJsonDocGenClick = async () => {
    const token = getLocalStorage('accessToken');
    axios({
      data: {
        recordData: {
          id: quoteId,
          type: 'FullKit'
        },
        templateType: 'QUOTE'
      },
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'POST',
      responseType: 'blob',
      url: `${docGen_uri}/generate/json`
    }).then((response: any) => {
      const href = window.URL.createObjectURL(response.data);
      const a = document.createElement('a');
      a.href = href;
      a.download = href.slice(href.lastIndexOf('/') + 1);
      a.setAttribute('download', `${quoteByIdQuery?.data?.quoteSerialNumber}.json`);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  };

  // eslint-disable-next-line no-unused-vars
  const onDownloadPdfDocClick = () => {
    const href = quoteByIdQuery.data?.documentUrl;
    const a = document.createElement('a');
    a.href = href;
    a.download = href?.slice(href?.lastIndexOf('/') + 1);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownload = async (rowData: any) => {
    const token = getLocalStorage('accessToken');
    axios({
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'GET',
      responseType: 'blob',
      url: `${docGen_uri}/download-agreement/${rowData?.id}`
    }).then((response: any) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${rowData?.name}`);
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    });
  };

  const handlePreviewFile = async (id: string, tab: QuoteRenderType) => {
    const foundFile = quoteDocumentsQuery.data.find((item: any) => item.id === id);
    if (foundFile) {
      try {
        const token = getLocalStorage('accessToken');
        const response = await axios({
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          method: 'GET',
          responseType: 'blob',
          url: `${docGen_uri}/download-agreement/${id}`
        });

        if (foundFile.fileType === 'docx') {
          await renderDocx(response.data, foundFile.name, id, tab, foundFile);
        } else {
          const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
          const fileUrl = URL.createObjectURL(pdfBlob);
          setModalState({
            mode: Mode.Edit,
            entity: tab,
            data: { documentId: id, quoteId, fileName: foundFile?.name, url: fileUrl, fileInfo: foundFile }
          });
        }
      } catch (error: any) {
        console.log('error', error.message);
        message.error('Failed to preview document.');
      }
    }
  };

  const renderDocx = useCallback(
    async (arrayBuffer: any, fileName: string, documentId: string, tab: QuoteRenderType, file: any) => {
      try {
        // Create div elements if refs are null
        const bodyElement = bodyRef.current || document.createElement('div');
        const styleElement = styleRef.current || document.createElement('div');
        // Assign to refs only if they were null

        if (!bodyRef.current) {
          bodyRef.current = bodyElement;
        }
        if (!styleRef.current) {
          styleRef.current = styleElement;
        }

        await renderAsync(arrayBuffer, bodyElement, styleElement, {
          className: 'docx',
          inWrapper: false,
          renderChanges: true
        });

        const content = bodyElement.innerHTML;
        const fullHtml = `${content}`;
        setFileData({
          documentId,
          quoteId,
          fileName,
          html: fullHtml,
          tab,
          fileInfo: file
        });
      } catch (error) {
        console.error(error);
        message.error('Failed to render Word document.');
      }
    },
    [quoteId]
  );

  const getActions = useCallback(
    (common: any) => {
      const actions = [
        {
          buttonRenderer: (
            <Tooltip title="Generate Document">
              <Button
                type="text"
                shape="circle"
                style={{ color: themeToken.cyan }}
                icon={<SnippetsOutlined />}
                onClick={() => setOpenedModal('generateDocument')}
              />
            </Tooltip>
          )
        },
        {
          tooltipProps: { title: 'Go to Bag' },
          buttonProps: {
            icon: <ShoppingOutlined />,
            onClick: handleShowBag
          }
        },
        {
          tooltipProps: { title: 'Clone Quote' },
          buttonProps: { icon: <CopyOutlined />, onClick: () => setOpenedModal('clone') }
        }
        // {
        //   tooltipProps: { title: !quoteByIdQuery.data?.documentUrl ? 'No Document' : 'Download PDF' },
        //   buttonProps: {
        //     icon: <DownloadOutlined />,
        //     onClick: onDownloadPdfDocClick,
        //     disabled: !quoteByIdQuery.data?.documentUrl
        //   }
        // },
        // {
        //   buttonRenderer: (
        //     <Tooltip title="Export">
        //       <Dropdown
        //         menu={{
        //           items: [
        //             {
        //               key: '1',
        //               label: <Text style={{ fontSize: 14, fontWeight: 400 }}>Genarate PDF</Text>,
        //               icon: <GrDocumentPdf className="text-sm mr-2" />,
        //               onClick: onPdfDocGenClick
        //             },
        //             {
        //               key: '2',
        //               label: <Text style={{ fontSize: 14, fontWeight: 400 }}>WTD Export</Text>,
        //               icon: <TbFileTypeXls className="text-sm mr-2" />,
        //               onClick: onXlsDocGenClick
        //             },
        //             {
        //               key: '3',
        //               label: <Text style={{ fontSize: 14, fontWeight: 400 }}>Genarate JSON</Text>,
        //               icon: <LuFileJson2 className="text-sm mr-2" />,
        //               onClick: onJsonDocGenClick
        //             }
        //           ]
        //         }}
        //         trigger={['click']}
        //       >
        //         <Button type="text" shape="circle" icon={<ExportOutlined />} style={{ color: themeToken.green6 }} />
        //       </Dropdown>
        //     </Tooltip>
        //   )
        // }
      ];
      if (entityPermission?.permissionTypes?.includes(PermissionType.UPDATE)) {
        actions.push(common.onEdit(() => handleActionQuote(Mode.Edit)));
      }
      if (entityPermission?.permissionTypes?.includes(PermissionType.DELETE)) {
        actions.push(common.onDelete(() => handleActionQuote(Mode.Delete)));
      }
      return actions;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [entityPermission?.permissionTypes, quoteByIdQuery]
  );

  return (
    <>
      {(isLoading || quoteByIdQuery.isFetching) && <Loading />}
      <TransactionModal
        open={openedModal === 'statusHistory'}
        onCancel={handleCloseModal}
        approvalTransactions={transactionsQuery?.data}
      />

      {quoteByIdQuery?.data && openedModal === 'approvals' && (
        <ApprovalsModal
          open={openedModal === 'approvals'}
          onCancel={handleCloseModal}
          approvalTransactions={transactionsQuery?.data}
        />
      )}

      {quoteByIdQuery.data && openedModal === 'clone' && (
        <CloneQuoteModal
          open={openedModal === 'clone'}
          quote={quoteByIdQuery.data}
          onCancel={handleCloseModal}
          fromDetail={true}
        />
      )}

      {openedModal === 'generateDocument' && (
        <GenerateDocumentModal
          templateType="Quote"
          entityId={quoteId}
          open={openedModal === 'generateDocument'}
          onCancel={() => {
            quoteByIdQuery.refetch();
            setOpenedModal(undefined);
            quoteDocumentsQuery?.refetch();
          }}
        />
      )}

      {quoteByIdQuery.data && openedModal === 'uploadDoc' && (
        <UploadDocumentModal
          objectData={quoteByIdQuery.data as IQuote}
          open={openedModal === 'uploadDoc'}
          type="Quote"
          refetch={quoteDocumentsQuery.refetch}
          onCancel={() => setOpenedModal(undefined)}
        />
      )}
      {openedModal === 'addBilingPreferences' && (
        <BillingPreferencesConfigurationModal
          open={openedModal === 'addBilingPreferences'}
          entity={EntityNames.Crm.billing_preferences}
          onCancel={() => {
            setEditData({});
            setOpenedModal(undefined);
          }}
          query={getBillingPrefQuery}
          scope="Quote"
          referenceId={quoteByIdQuery?.data?.id}
          editData={editData}
        />
      )}

      <QuoteLayout
        quote={quoteByIdQuery?.data}
        agreements={quoteDocumentsQuery?.data}
        entilData={entilData}
        layoutProps={{
          separateContent: (
            <StatusBar
              statuses={userStatuses.map((item) => ({ content: item.stage }))}
              activeStatus={
                isEmpty(userStatuses)
                  ? camelCase(quoteByIdQuery?.data?.status)
                  : find(userStatuses, (item) =>
                      item?.statuses?.some(
                        (status: any) => status.entityStatus === startCase(quoteByIdQuery?.data?.status)
                      )
                    )?.stage
              }
            />
          )
        }}
        headingProps={{
          title: (
            <Flex align="center" gap={12}>
              {quoteByIdQuery.data?.name}
              <Tag color="processing" className="px-2 py-1 text-[14px]">
                {startCase(quoteByIdQuery.data?.status)}
              </Tag>
            </Flex>
          ),
          onBack: handleBack,
          breadcrumb: [
            { title: 'Quotes', href: '/dashboard/cpq/quote' },
            {
              title: quoteByIdQuery?.data?.name
              // href: showBag ? `/dashboard/cpq/quote/${quoteId}` : undefined
            },
            ...(showBag ? [{ title: 'Bag' }] : [])
          ],
          buttons: [
            <>
              {quoteByIdQuery.data?.status?.toLowerCase() === 'finalized' && (
                <Button size="large" icon={<SyncOutlined />} onClick={handleSyncToSalesforce} loading={isLoading}>
                  Sync to Salesforce
                </Button>
              )}
              {!isEmpty(approvalsByLoggedInUser) && (
                <Button size="large" onClick={() => setOpenedModal('approvals')}>
                  Approvals
                </Button>
              )}
            </>
          ],
          dropDownProps: {
            menu: {
              items: [
                {
                  key: '1',
                  label: <Text style={{ fontSize: 14, fontWeight: 400 }}>Refresh</Text>,
                  icon: <ReloadOutlined className="text-sm mr-2" />,
                  onClick: handleRefetch
                },
                {
                  key: '2',
                  label: <Text style={{ fontSize: 14, fontWeight: 400 }}>View History</Text>,
                  icon: <HistoryOutlined className="text-sm mr-2" />,
                  onClick: () => setOpenedModal('statusHistory')
                },
                {
                  key: '3',
                  label: <Text style={{ fontSize: 14, fontWeight: 400 }}>BoM</Text>,
                  icon: <DownloadOutlined className="text-sm mr-2" />,
                  onClick: () => onXlsDocGenClick('bom')
                }
              ]
            }
          },
          iconButtons: getActions
        }}
        error={quoteByIdQuery.error}
        modalState={modalState}
        onRefetchData={handleRefetch}
        onCloseModal={handleCloseModal}
      >
        {showBag && (
          <Bag
            quote={quoteByIdQuery?.data}
            entity={QuoteRenderType.Quote}
            fromQuote
            onCleanBagSuccess={refetchInitialBag}
          />
        )}
        {!showBag && (
          <Flex vertical gap={themeToken.padding} className="size-full">
            <div className="h-full">
              <ScrollSpy
                initialSection={searchParams.get('tab')}
                sections={sections}
                titles={[
                  'Details',
                  startCase(QuoteRenderType.LineItems),
                  // startCase(QuoteRenderType.ContractLineItems),
                  // startCase(QuoteRenderType.AssetLineItems),

                  QuoteRenderType.BillingPreferences,
                  'Documents'
                ]}
              >
                {sections?.map((eachSect: any) => (
                  <>
                    {eachSect === QuoteRenderType.Quote && (
                      <>
                        {quoteByIdQuery?.isError && (
                          <ErrorResult error={quoteByIdQuery?.error} errorMessage="Error while fetching Quote data!" />
                        )}
                        {quoteByIdQuery?.isSuccess && (
                          <DetailRenderer
                            items={getQuoteMetadata({ entityDef: entityDefQuery?.data })}
                            numCols={3}
                            objectDetail={{
                              ...quoteByIdQuery.data,
                              clonedFromName:
                                find(allQuotesQuery.data, (q) => q.id === quoteByIdQuery.data?.clonedFrom)?.name ||
                                null,
                              status: startCase(quoteByIdQuery.data?.status),
                              totalContractValue: getTotalNetPrice?.() ?? 0
                            }}
                            selectionMap={selectOptionsQuery?.data}
                            objectSettings={
                              find(
                                objectSettingsQuery.data,
                                (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === 'quote'
                              )?.detailFields
                            }
                          />
                        )}
                      </>
                    )}

                    {eachSect === QuoteRenderType.LineItems && (
                      <LineItemTable
                        key={eachSect}
                        tab={eachSect}
                        onView={(id) => handleViewRow(id, eachSect)}
                        parentData={quoteByIdQuery?.data}
                        triggerRefetch={triggerRefetch}
                      />
                    )}

                    {eachSect === 'Billing Preferences' && (
                      <>
                        <Flex className="justify-end">
                          <Button onClick={() => setOpenedModal('addBilingPreferences')}>Add</Button>
                        </Flex>
                        <BillingPreferencesTable
                          query={getBillingPrefQuery}
                          handleView={(id: any) => handleViewRow(id, QuoteRenderType.BillingPreferences)}
                          handleEdit={(id: any) => handleEditRow(id, QuoteRenderType.BillingPreferences)}
                        />
                      </>
                    )}

                    {eachSect === 'Documents' && (
                      <div className="h-[500px]">
                        <Flex className="justify-end">
                          <Button onClick={() => setOpenedModal('uploadDoc')}>Upload</Button>
                        </Flex>
                        <Table
                          table={{
                            rowData: quoteDocumentsQuery.data,
                            columnDefs: mapTableColumns({
                              fields: getQuoteDocumentMetadata(handleDownload),
                              selectionMap: selectOptionsQuery?.data,
                              customActions: (data: any) => [
                                ...(data?.fileType === 'docx'
                                  ? [
                                      {
                                        tooltipProps: {
                                          title: 'Edit Document'
                                        },
                                        buttonProps: {
                                          icon: <Image src={inlineEditIcon} alt="inline-edit" />,
                                          onClick: () => handlePreviewFile(data.id, QuoteRenderType.InlineEdit)
                                        }
                                      }
                                    ]
                                  : []),
                                ...(data?.fileType === 'docx' || data?.fileType === 'pdf'
                                  ? [
                                      {
                                        tooltipProps: {
                                          title: 'E-Sign'
                                        },
                                        buttonProps: {
                                          icon: <Image src={eSignIcon} alt="e-sign" />,
                                          onClick: () => handlePreviewFile(data.id, QuoteRenderType.Preview)
                                        }
                                      }
                                    ]
                                  : []),
                                ...(data?.status === 'Sent for E-Sign'
                                  ? [
                                      {
                                        tooltipProps: {
                                          title: 'History'
                                        },
                                        buttonProps: {
                                          icon: (
                                            <Popover
                                              placement="leftTop"
                                              content={
                                                <div className="w-[850px] h-[200px]">
                                                  <DocuSignatureActivity documentId={data.id} />
                                                </div>
                                              }
                                            >
                                              <InfoCircleOutlined className="text-[20px]" />
                                            </Popover>
                                          )
                                        }
                                      }
                                    ]
                                  : [])
                              ]
                            })
                          }}
                        />
                      </div>
                    )}
                  </>
                ))}
              </ScrollSpy>
            </div>
          </Flex>
        )}
      </QuoteLayout>
    </>
  );
};

export default QuoteDetail;
