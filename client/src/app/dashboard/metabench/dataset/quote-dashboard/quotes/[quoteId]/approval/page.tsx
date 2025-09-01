/* eslint-disable no-unused-vars */
'use client';
import React, { useState } from 'react';

import { Form as AntForm } from 'antd';
import { Divider } from 'antd';
import { find } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter, useSearchParams } from 'next/navigation';

import { getApprovalFormMetaData } from '@/components/common/metadata/metabench';
import ModalForm from '@/components/common/modal/ModalForm';
import { useGetSelectOptionsQuery, useUpdateSmartQuoteApprovalMutation } from '@/redux/actions';

type Props = { params: Params };

const QuoteApproval: React.FC<Props> = (props) => {
  const {
    params: { quoteId }
  } = props;
  const searchParams = useSearchParams();
  const approvalId = searchParams?.get('aid');
  const [form] = AntForm.useForm<any>();
  const router = useRouter();
  const [open, setOpen] = useState<boolean>(true);
  const [updateApproval] = useUpdateSmartQuoteApprovalMutation();
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const handleSubmit = async () => {
    const formValues = form.getFieldsValue();
    if (formValues['isApproved?']) {
      const approvedValue = find(
        selectOptionsQuery?.data?.equote_status,
        (status) => status.displayName === 'Approved'
      )?.selectValue;
      try {
        await updateApproval({
          id: approvalId,
          remarks: formValues.remarks,
          smartQuoteHeaderId: quoteId,
          status: approvedValue
        });
        setOpen(false);
        router.replace(`/dashboard/metabench/dataset/quote-dashboard/quotes/${quoteId}`);
      } catch (error: any) {
        console.log(error.message);
      }
    } else {
      const approvedValue = find(
        selectOptionsQuery?.data?.equote_status,
        (status) => status.displayName === 'Rejected'
      )?.selectValue;
      try {
        await updateApproval({
          id: approvalId,
          remarks: formValues.remarks,
          smartQuoteHeaderId: quoteId,
          status: approvedValue
        });
        setOpen(false);
        router.replace(`/dashboard/metabench/dataset/quote-dashboard/quotes/${quoteId}`);
      } catch (error: any) {
        console.log(error.message);
      }
    }

    /* */
  };

  const onClose = () => {
    setOpen(false);
    router.replace(`/dashboard/metabench/dataset/quote-dashboard/quotes/${quoteId}`);
  };

  return (
    <>
      <ModalForm
        title={
          <>
            Smart Quote Approvals
            <Divider type="vertical" />
          </>
        }
        form={form}
        open={open}
        fields={getApprovalFormMetaData()}
        onCancel={onClose}
        onSubmit={handleSubmit}
      />
    </>
  );
};

export default QuoteApproval;
