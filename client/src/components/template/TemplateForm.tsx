'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm, Upload } from 'antd';
import dayjs from 'dayjs';
import { each, filter, has, map } from 'lodash';

import { getTemplateMetadata } from '@/components/common/metadata/template';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useUpsertTemplateObjectMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { getDatePlusYears } from '@/utils/dateUtils';
import { mapFormTags } from '@/utils/tag';

import Button from '../custom/Button';

type Props = {
  editedData?: any;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onRefetch?: () => any;
};

const dateFields: string[] = ['effectiveDate', 'expiryDate'];

const TemplateModalForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onRefetch } = props;

  const [templateForm] = AntForm.useForm<any>();
  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [templateType, setTemplateType] = useState<string>('');

  // Handle form values change
  const handleValuesChange = (_changedValues: any) => {
    if (_changedValues.event) {
      // Reset template field but keep the template type
      templateForm.setFieldsValue({
        type: '',
        event: _changedValues.event
      });
      setTemplateType(_changedValues.event);
    }
  };

  const templateDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Template.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allTagsQuery = useGetAllTagsQuery({});
  const [upsertCTemplate, { isLoading: upsertingCTemplate }] = useUpsertTemplateObjectMutation();

  useEffect(() => {
    templateForm.setFieldsValue({
      approvalStatus: 'draft',
      event: templateType,
      isActive: true,
      language: 'enu',
      effectiveDate: dayjs(),
      expiryDate: getDatePlusYears(dayjs(), 1)
    });
    if (editedData) {
      const tags = map(editedData?.tags, (e) => e?.name);
      templateForm.setFieldsValue({
        ...editedData,
        isActive: !!editedData?.isActive,
        tags
      });
      each(dateFields, (field: string) => {
        if (has(editedData, field)) {
          console.log(editedData?.[field]);
          templateForm.setFieldsValue({
            [field]: editedData?.[field] ? dayjs(editedData?.[field]) : dayjs()
          });
        }
      });
    }
    // eslint-disable-next-line
  }, [templateForm, editedData, formItems]);

  useEffect(() => {
    if (templateDefQuery?.isSuccess) {
      let metadata = getTemplateMetadata({
        entityDef: templateDefQuery.data,
        selectionMap: selectOptionsQuery.data,
        tagOptions: allTagsQuery.data,
        templateType
      });
      const editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
  }, [allTagsQuery, editedData, templateDefQuery, selectOptionsQuery, templateDefQuery.isSuccess, templateType]);

  const handleSubmit = async (values: any) => {
    const effectiveDate = values?.effectiveDate;
    const expiryDate = values?.expiryDate;
    if (dayjs.isDayjs(effectiveDate) && dayjs.isDayjs(expiryDate) && effectiveDate.isAfter(expiryDate)) {
      dispatchResponseMessage({
        entity: 'Invalid date',
        errorMessage: (
          <>
            <b>Effective Date</b> cannot be older than <b>Expiry Date</b>
          </>
        )
      });
      return;
    }
    let payload = { ...editedData, ...values, tags: mapFormTags(allTagsQuery?.data, values?.tags) };
    each(dateFields, (field) => {
      if (payload[field]) {
        payload[field] = Math.floor(new Date(payload[field])?.getTime());
      }
    });
    const _payload = {
      event: payload?.event,
      type: payload?.type,
      name: payload?.name,
      description: payload?.description
      //effectiveDate: payload?.effectiveDate,
      //expiryDate: payload?.expiryDate,
    };
    // Prepare FormData for multipart upload
    const formData: any = new FormData();
    formData.append('templateRequest', JSON.stringify(_payload));
    if (values?.file && values.file[0]?.originFileObj) {
      formData.append('file', values.file[0].originFileObj);
    }

    const response: any = await upsertCTemplate({
      pathName: ApiPathNames.Common.Notifications.templates,
      payload: formData,
      isMultipart: true
    });
    onRefetch?.();
    dispatchResponseMessage({ response, entity: 'Templates', name: editedData?.name });

    handleCloseModal();
  };

  const handleCloseModal = () => {
    onClose();
    templateForm.resetFields();
  };

  return (
    <ModalForm
      title={generateModalTitle(['Templates', `${mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`}`])}
      form={templateForm}
      open={open}
      mode={mode}
      fields={formItems}
      onCancel={handleCloseModal}
      onSubmit={handleSubmit}
      submitting={upsertingCTemplate}
      onValuesChange={handleValuesChange}
    >
      {/* Manual Upload File (Ant Design Upload) */}
      <AntForm.Item
        label="Upload File"
        name="file"
        valuePropName="fileList"
        getValueFromEvent={(e) => (Array.isArray(e) ? e : e && e.fileList)}
        className="mb-6"
      >
        <Upload
          name="file"
          beforeUpload={() => false}
          maxCount={1}
          //accept=".doc,.docx,.pdf"
          showUploadList={{
            showRemoveIcon: true,
            removeIcon: <span className="text-red-500 hover:text-red-600">✕</span>
          }}
          className="upload-list-inline"
        >
          <Button>
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
              />
            </svg>
            Upload Template
          </Button>
        </Upload>
      </AntForm.Item>
    </ModalForm>
  );
};

export default TemplateModalForm;
