/* eslint-disable no-unused-vars */
'use client';
import React, { useEffect, useState } from 'react';

import { Col, Row, Tag, message } from 'antd';
import { ItemType } from 'antd/es/breadcrumb/Breadcrumb';
import { find, isEmpty } from 'lodash';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';

import Loading from '@/components/common/loading/Loading';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import PageHeading from '@/components/common/page/PageHeading';
import PermissionGuard from '@/components/guards/PermissionGuard';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteCrmObjectByIdMutation,
  useGetAllCrmObjectsQuery,
  useGetAllRbacObjectsQuery,
  useGetSelectOptionsQuery,
  useUpdateSmartQuoteApprovalMutation,
  useUpsertSmartQuoteLineItemsMutation,
  useUpsertSmartQuoteMutation,
  useGetOpportunitybyNumberMutation,
  usePostClmObjectMutation
} from '@/redux/actions';
import { crm_types } from '@/types/api';
import { SmartQuoteFormType } from '@/types/metabench/smartQuote';
import { Mode } from '@/types/modal';
import { getCrmTypeByRenderType } from '@/utils/type';

//import SmartQuoteLineItemForm from './SmartQuoteLineItemForm';
import SmartQuoteModalForm from './SmartQuoteModalForm';

type IactionType = {
  action?: () => void;
  name?: React.ReactNode;
  icon?: React.ReactNode;
};

type Props = {
  mode?: Mode;
  children: React.ReactNode;
  editedData: any;
  actions?: {
    primaryItem?: IactionType;
    primaryItemAction?: () => void;
    outlineItem?: IactionType;
    outlineItemAction?: () => void;
  };
  breadcrumb?: ItemType[];
  detailName?: string;
  openedFormType?:
    | SmartQuoteFormType.Header
    | SmartQuoteFormType.HeaderOpportunity
    | SmartQuoteFormType.LineItem
    | SmartQuoteFormType.Note
    | SmartQuoteFormType.TC;
  lineItemData?: {
    getRenderedRows: () => number;
    quoteId?: string;
  };
  title: string;
  quote?: any;

  onBack?: () => any;
  onClickEdit?: () => any;
  onCloseModal: () => any;
  onClickDelete?: () => any;
  // eslint-disable-next-line no-unused-vars
  onRefetchData?: (formType: SmartQuoteFormType) => any;
};

const SmartQuoteHeaderLayout: React.FC<Props> = ({ children, ...props }) => {
  const {
    mode: modeProp,
    editedData,
    actions,
    breadcrumb,
    openedFormType = SmartQuoteFormType.Header,
    onBack,
    onClickEdit,
    onCloseModal,
    onClickDelete,
    onRefetchData,
    lineItemData,
    title
    //quote
  } = props;

  const router = useRouter();
  const dispatch = useDispatch();
  const [formType, setFormType] = useState<any>();
  const [mode, setMode] = useState<Mode>();
  const [reviewData, setReviewData] = useState<any>();
  const [opportunityData, setOpportunityData] = useState<any>();
  const [isLoading, setIsLoading] = useState(false);
  const allAccountsQuery = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allOpportunitiesQuery = useGetAllCrmObjectsQuery({ type: crm_types.opportunities, page: 0, size: 999 });
  const usersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const [upsertRequest] = useUpsertSmartQuoteMutation();
  const [getOpportunitybyNumber] = useGetOpportunitybyNumberMutation();
  const [upsertLineItems] = useUpsertSmartQuoteLineItemsMutation();
  const [deleteRequest] = useDeleteCrmObjectByIdMutation();
  const [upsertEntityClause, { isLoading: upsertingEntityClause }] = usePostClmObjectMutation();
  const [updateApproval] = useUpdateSmartQuoteApprovalMutation();

  useEffect(() => {
    setFormType(openedFormType);
  }, [openedFormType]);

  useEffect(() => {
    setMode(modeProp);
  }, [modeProp]);

  const handleCloseModal = () => {
    setMode(undefined);
    onCloseModal();
  };

  const handleClickAddQuoteManualHeader = () => {
    setFormType(openedFormType);
    setMode(Mode.Create);
  };

  const handleClickAddQuoteHeaderFromOpty = () => {
    setFormType(SmartQuoteFormType.HeaderOpportunity);
    setMode(Mode.Create);
  };

  const processSFOptyData = (data: any) => {
    return (
      <Row>
        <Col span={4}>Account Number</Col>
        <Col span={4}>
          <Tag color="processing">{data?.AccountNumber}</Tag>
        </Col>
        <Col span={4} offset={1}>
          Opportunity Number
        </Col>
        <Col span={4}>
          <Tag color="success">{data?.OpportunityNumber__c}</Tag>
        </Col>
      </Row>
    );
  };

  const handleSubmit = async (values: any) => {
    if (formType) {
      const _formValues = { ...values };
      if (formType === SmartQuoteFormType.Header) {
        let awaitingStatusValue;
        _formValues.accountname = find(allAccountsQuery?.data?.data, (data) => data.id === _formValues.accountid)?.name;
        const foundOpp = find(allOpportunitiesQuery?.data?.data, (data) => data.id === _formValues.opportunityid);
        _formValues.opportunityname = foundOpp?.name;
        _formValues.opportunitynumber = foundOpp?.opportunityNumber;
        //_formValues.pricebookname = find(pricebooksQuery?.data, (data) => data.id === _formValues.pricebookid)?.name;
        if (_formValues?.approverid) {
          awaitingStatusValue = find(
            selectOptionsQuery?.data?.equote_status,
            (status) => status.displayName === 'Awaiting For Approval'
          )?.selectValue;
          _formValues.status = awaitingStatusValue;
        } else {
          awaitingStatusValue = find(
            selectOptionsQuery?.data?.equote_status,
            (status) => status.displayName === 'Draft'
          )?.selectValue;
          _formValues.status = awaitingStatusValue;
        }
        try {
          const upsertResponse: any = await upsertRequest({
            body: { ...editedData, ..._formValues },
            type: 'smartquoteheader'
          });
          if (_formValues?.approverid) {
            const findApprover = find(usersQuery?.data, (user) => user.id === _formValues?.approverid);
            await updateApproval({
              approverUser: findApprover?.name,
              approverId: findApprover?.email,
              smartQuote: 'smartquote',
              smartQuoteHeaderId: upsertResponse?.data?.data?.id,
              status: awaitingStatusValue,
              approvalUrl: `${process.env.NEXT_PUBLIC_REDIRECT_URI}/dashboard/metabench/dataset/quote-dashboard/quotes/${upsertResponse?.data?.data?.id}/approval`
            });
          }
          dispatchResponseMessage({
            response: '',
            entity: 'Smart Quote',
            messageType: 'info',
            name: '',
            infoMessage: <>Smart quote header created successfully</>
          });
          router.push(`quotes/${upsertResponse?.data?.data?.id}`);
        } catch (error: any) {
          dispatchResponseMessage({
            response: '',
            entity: 'smartquote',
            messageType: 'error',
            name: '',
            errorMessage: <>{error.message}</>
          });
        }
      } else if (formType === SmartQuoteFormType.HeaderOpportunity) {
        if (reviewData) {
          const upsertResponse: any = await upsertRequest({
            body: { accountid: opportunityData?.AccountId, opportunitynumber: opportunityData?.OpportunityNumber__c },
            type: 'smartquoteheader'
          });
          setReviewData(undefined);
          setOpportunityData(undefined);
          handleCloseModal();
          dispatchResponseMessage({
            response: '',
            entity: 'Smart Quote',
            messageType: 'info',
            name: '',
            infoMessage: <>Smart quote header created successfully</>
          });
          router.push(`quotes/${upsertResponse?.data?.data?.id}`);
        } else {
          setIsLoading(true);
          const opportunityData: any = await getOpportunitybyNumber(values?.opportunitynumber);
          setIsLoading(false);
          if (!isEmpty(opportunityData?.data?.[0])) {
            setOpportunityData(opportunityData?.data?.[0]);
            setReviewData(processSFOptyData(opportunityData?.data?.[0]));
          } else {
            dispatchResponseMessage({
              response: '',
              entity: 'smartquote',
              messageType: 'info',
              name: '',
              errorMessage: <>Data not found</>
            });
          }
        }
      } else if (formType === SmartQuoteFormType.LineItem) {
        /* 
        if (!editedData) {
          _formValues.linenumber = (lineItemData?.getRenderedRows?.() || 0) + 1;
        } */
        if (mode === Mode.Create) {
          //price book revert
          //const response: any = await upsertLineItems({ id: lineItemData?.quoteId, products: values?.products });
          if (lineItemData?.quoteId) {
            _formValues.smartquoteheader_id = lineItemData.quoteId;
          }
          const response: any = await upsertRequest({
            body: _formValues,
            type: 'smartquotelineitem'
          });
          if (response?.data?.statusCode === 201) {
            dispatchResponseMessage({
              response: '',
              entity: 'Smart Quote',
              messageType: 'info',
              name: '',
              infoMessage: <>Smart quote lineitem created successfully</>
            });
          }
          if (response?.error?.data?.error) {
            dispatchResponseMessage({
              response: '',
              entity: 'smartquote',
              messageType: 'error',
              name: '',
              errorMessage: <>{response.error.data.error}</>
            });
          }
        } else {
          if (lineItemData?.quoteId) {
            _formValues.smartquoteheader_id = lineItemData.quoteId;
          }
          await upsertRequest({
            body: { ...editedData, ..._formValues },
            type: 'smartquotelineitem'
          });
          dispatchResponseMessage({
            response: '',
            entity: 'Smart Quote',
            messageType: 'info',
            name: '',
            infoMessage: <>Smart quote lineitem changes are saved successfully</>
          });
        }
      } else if (formType === SmartQuoteFormType.Note) {
        const payload = {
          ...editedData,
          ..._formValues,
          referenceid: lineItemData?.quoteId
        };
        await upsertRequest({
          body: payload,
          type: 'note'
        });
        dispatchResponseMessage({
          response: '',
          entity: 'Smart Quote',
          messageType: 'info',
          name: '',
          infoMessage: <>Note created successfully</>
        });
        //await dispatch(metabenchAPI.endpoints.getSmartQuoteRelatedListByType.initiate({body : {referenceId: lineItemData?.quoteId}, type: 'note'}, {forceRefetch: true}))
      } else if (formType === SmartQuoteFormType.TC) {
        const payload = {
          ...editedData,
          ..._formValues,
          clauseAppliedTo: 'Terms And Conditions',
          entityId: lineItemData?.quoteId
        };
        await upsertRequest({
          body: payload,
          type: 'entityclauseassociation'
        });
        dispatchResponseMessage({
          response: '',
          entity: 'Smart Quote',
          messageType: 'info',
          name: '',
          infoMessage: <>T&C created successfully</>
        });
      }
      //price book revert for lineitem
      if (formType !== SmartQuoteFormType.HeaderOpportunity) {
        onRefetchData?.(openedFormType)?.();
        handleCloseModal();
      }
    }
  };

  /*   const handleLICloseModal = () => {
    onRefetchData?.(openedFormType)?.();
    handleCloseModal();
  }; */

  const handleConfirmDelete = async () => {
    if (formType) {
      const entityType = getCrmTypeByRenderType(formType);
      await deleteRequest({ type: entityType, id: editedData?.id });
      handleCloseModal();
      onRefetchData?.(openedFormType)?.();
      if (onBack) onBack();
    }
  };

  return (
    <>
      {formType && (
        <>
          {/* {formType === SmartQuoteFormType.LineItem ? (
            <SmartQuoteLineItemForm
              onCancel={handleLICloseModal}
              onSubmit={handleSubmit}
              pricebookid={quote.pricebookid}
              smartquoteId={quote.id}
              open={!!(mode && mode !== Mode.Delete)}
            />
          ) : (
            <SmartQuoteModalForm
              editedData={editedData}
              mode={mode}
              open={!!(mode && mode !== Mode.Delete)}
              onClose={handleCloseModal}
              onSubmit={handleSubmit}
              openedEntity={formType}
            />
          )} */}
          <SmartQuoteModalForm
            editedData={editedData}
            mode={mode}
            open={!!(mode && mode !== Mode.Delete)}
            onClose={handleCloseModal}
            onSubmit={handleSubmit}
            openedEntity={formType}
            reviewData={reviewData}
          />
        </>
      )}
      {mode === Mode.Delete && editedData && (
        <ModalConfirm
          type="Delete"
          open={mode === Mode.Delete}
          name={editedData.name}
          entity={formType as string}
          onCancel={handleCloseModal}
          onConfirm={handleConfirmDelete}
        />
      )}

      <div style={{ overflow: 'hidden', height: '100%' }}>
        <PermissionGuard entityName={EntityNames.Common.smartquoteheader}>
          <PageHeading
            breadcrumb={breadcrumb}
            entityName={EntityNames.Common.smartquoteheader}
            primaryButton={{
              icon: actions?.primaryItem?.icon,
              name: actions?.primaryItem?.name
            }}
            title={title}
            onClickPrimary={actions?.primaryItem?.action ?? handleClickAddQuoteManualHeader}
            {...(actions?.outlineItem && {
              outlineButton: {
                icon: actions?.outlineItem?.icon,
                name: actions?.outlineItem?.name
              }
            })}
            /* outlineButton={{
            icon: actions?.outlineItem?.icon,
            name: actions?.outlineItem?.name
          }} */
            onClickOutline={actions?.outlineItem?.action ?? handleClickAddQuoteHeaderFromOpty}
            onClickEdit={onClickEdit}
            onClickDelete={onClickDelete}
          />
          <div style={{ height: `calc(100% - ${breadcrumb ? '140px' : '65px'})` }}>{children}</div>
        </PermissionGuard>
      </div>
      {isLoading && <Loading />}
    </>
  );
};

export default SmartQuoteHeaderLayout;
