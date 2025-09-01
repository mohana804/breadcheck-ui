'use client';
import React, { useEffect, useState } from 'react';

import { Col, Form, Row } from 'antd';
import { difference, each, find, isEmpty, map, omit } from 'lodash';
import { useRouter } from 'next/navigation';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { getApprovalCriteriaMetadata, getApprovalProcessMetadata } from '@/components/common/metadata/setup';
import ModalForm from '@/components/common/modal/ModalForm';
import TitleDivider from '@/components/common/modal/TitleDivider';
import { Title } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllRbacObjectsQuery,
  useGetApprovalStepsByProcessIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetPricingFieldsByObjectQuery,
  useGetSelectOptionsQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import approvalAPI from '@/redux/actions/setup/approvalAPI';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { groupMetadataFields } from '@/utils/form';
import { mapKvTags, mapToFormKvTags } from '@/utils/tag';

import { filterStepField } from './helper';
import ProcessSteps from './ProcessSteps';

type Props = {
  open: boolean;
  mode?: Mode;
  editedData?: any;
  onClose: () => any;
};

const ApprovalProcessModalForm: React.FC<Props> = ({ open, mode, editedData, onClose }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const [processForm] = Form.useForm();

  const approvalType = Form.useWatch('approvalType', processForm) ?? null;
  const fieldFormVal = Form.useWatch(['entryCriteria', 'field'], processForm) ?? null;
  const targetObjFormVal = Form.useWatch(['entryCriteria', 'object'], processForm) ?? null;
  // const approvalTypeFormVal = Form.useWatch('approvalType', processForm) ?? '';

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.approvalProcess,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectionMapQuery = useGetSelectOptionsQuery({});
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const pricingFieldsQuery = useGetPricingFieldsByObjectQuery(targetObjFormVal, { skip: targetObjFormVal === null });

  const allRolesQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.role });
  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const { data: allProcessSteps, isSuccess: isAllProcessStepSuccess } = useGetApprovalStepsByProcessIdQuery(
    editedData?.id,
    { skip: !editedData?.id }
  );

  const [upsertApprovalSteps] = useUpsertSetupObjectMutation();
  const [deleteApprovalSteps] = useDeleteSetupObjectByIdsMutation();
  const [upsertApprovalProcess] = useUpsertSetupObjectMutation();

  const criteriaFieldGroups = groupMetadataFields(
    selectionMapQuery.isSuccess
      ? getApprovalCriteriaMetadata({
          entityDef: entityDefQuery.data,
          selectionMap: selectionMapQuery.data,
          targetObject: targetObjFormVal
        }).filter((field) => field.isEditable)
      : []
  );

  useEffect(
    () => {
      processForm.setFieldsValue({
        entryCriteria: { object: 'Contract' },
        isActive: true,
        processStepFields: [
          {
            approvers: null,
            dependentStepId: null,
            dueDate: '',
            isActive: true,
            operator: '>',
            type: '%'
          }
        ]
      });
      if (editedData) {
        // console.log(editedData);
        processForm.setFieldsValue({
          ...editedData,
          field: editedData?.entryCriteria?.field,
          isActive: editedData.isActive === undefined ? true : editedData.isActive,
          kvTags: mapToFormKvTags(editedData?.kvTags)
        });
        if (isAllProcessStepSuccess && !isEmpty(allProcessSteps)) {
          // console.log({ allProcessSteps });
          const mapped = map(allProcessSteps, (e) => {
            return { ...e?.entryCriteria, ...e, roleId: e?.approvers?.roleId, userId: e?.approvers?.userId };
          }).sort((a, b) => a.sequence - b.sequence);

          // console.log({ mapped });
          processForm.setFieldsValue({ processStepFields: mapped });
        }
      } else {
        processForm.resetFields();
        processForm.setFieldValue('kvTags', [{ customKey: [], customValues: [] }]);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allProcessSteps, isAllProcessStepSuccess, editedData]
  );

  const [allFields, setAllfields] = useState<IMetadata[]>([]);
  const [fieldOptions, setFieldOptions] = useState([]);

  useEffect(() => {
    if (pricingFieldsQuery?.isSuccess && targetObjFormVal) {
      const fields = pricingFieldsQuery.data.map((field: string) => ({ key: field, name: field }));
      setFieldOptions(fields);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pricingFieldsQuery, targetObjFormVal]);

  useEffect(() => {
    if (selectionMapQuery.isSuccess) {
      const kvTagOptions = allKvTagsQuery?.data?.content;
      const valuesOptions: any = {};
      each(kvTagOptions, (option) => {
        valuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
      });

      const fields = getApprovalProcessMetadata({
        entityDef: entityDefQuery.data,
        selectionMap: selectionMapQuery.data,
        isTypeParallel: approvalType === 'parallel',
        kvTagOptions,
        valuesOptions
      });
      setAllfields(fields.filter((field) => field.isEditable));
    }
  }, [approvalType, entityDefQuery, selectionMapQuery, allKvTagsQuery]);

  const handleFinish = async (formValues: any) => {
    const currentStepIds = map(allProcessSteps, (ea) => ea?.id);
    const formAttrValIds = map(formValues?.processStepFields, (ea) => ea?.id);
    const deletedStepIds = difference(currentStepIds, formAttrValIds);
    const kvTags = mapKvTags(allKvTagsQuery?.data?.content, formValues?.kvTags);
    // console.log("formValues:: ", formValues);

    const id = editedData?.id ?? null;
    const payload = {
      ...formValues,
      processStepFields: formValues.processStepFields.map(filterStepField),
      id,
      kvTags,
      targetObject: formValues?.entryCriteria?.object
    };
    // console.log("payload:: ", payload);
    const approvalProcessResponse: any = await upsertApprovalProcess({
      getByIdPathName: ApiPathNames.Setup.approvalProcess,
      getAllPathName: ApiPathNames.Setup.approvalProcess,
      payload,
      pathName: ApiPathNames.Setup.approvalProcess
    });
    dispatchResponseMessage({
      response: approvalProcessResponse,
      entity: 'Approval Process',
      name: payload?.name
    });

    const status = approvalProcessResponse?.data?.statusCode;
    if (status === 200 || status === 201) {
      const mappedStepsPayload: any[] = [];
      each(formValues?.processStepFields, (stepField, index) => {
        const temp = {
          ...filterStepField(stepField),
          id: stepField?.id || null,
          approvalProcessId: editedData?.id || approvalProcessResponse?.data?.data?.id,
          entryCriteria: {
            bitwiseOperator: stepField?.bitwiseOperator,
            field: formValues?.entryCriteria?.field,
            object: formValues?.entryCriteria?.object,
            operator: stepField?.operator,
            value: stepField?.value
          },
          isActive: true,
          sequence: index
        };
        let updated = omit(temp, ['bitwiseOperator', 'object', 'operator', 'roleId', 'userId', 'value']);

        if (!isEmpty(stepField?.roleId)) {
          const approverRoleId = stepField?.roleId;
          const approverUserId = stepField?.userId;
          const role = find(allRolesQuery?.data, (eachRole) => eachRole?.id === approverRoleId);
          const user = find(allUsersQuery?.data, (eachUser) => eachUser?.id === approverUserId);
          const approvers = {
            emailId: user?.email,
            role: role?.name,
            roleId: role?.id,
            userId: user?.id,
            userName: `${user?.firstName || ''} ${user?.lastName || ''}`
          };
          updated = { ...updated, approvers };
        }

        mappedStepsPayload.push(updated);
      });
      // console.log({ mode, mappedStepsPayload });
      const stepsResponse: any = await upsertApprovalSteps({
        payload: mappedStepsPayload,
        pathName: ApiPathNames.Setup.approvalSteps
      });

      if (!isEmpty(deletedStepIds)) {
        await deleteApprovalSteps({
          payload: deletedStepIds,
          pathName: ApiPathNames.Setup.approvalStepsByIds
        });
      }
      await dispatch(
        approvalAPI.endpoints.getApprovalStepsByProcessId.initiate(editedData?.id, { forceRefetch: true })
      );
      dispatchResponseMessage({ response: stepsResponse, entity: 'Approval Process-Steps', name: payload?.name });
      if (mode === Mode.Create) router.push('/dashboard/setup/approval');
      onClose();
    }
  };

  return (
    <ModalForm
      title={
        <>
          Approval Process
          <TitleDivider type="vertical" />
          {mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`}
        </>
      }
      formTitle="Details"
      open={open}
      form={processForm}
      fields={allFields}
      onCancel={onClose}
      onSubmit={handleFinish}
    >
      <Title className="mb-2 mt-5">Entry Criteria</Title>
      {criteriaFieldGroups.map((group, index) => (
        <Row key={index} gutter={24} style={{ marginBottom: 12 }} align="bottom">
          {group.map((item) =>
            item.name === 'value' ? (
              <Col key={item.label} span={item.span}>
                <GenericFormItem
                  field={{
                    ...item,
                    name: ['entryCriteria', item.name as string],
                    type:
                      targetObjFormVal === 'Contract' && fieldFormVal === 'status'
                        ? FieldDataTypes.picklist
                        : item.type,
                    options:
                      targetObjFormVal === 'Contract' && fieldFormVal === 'status'
                        ? [{ key: 'Validated', value: 'validated' }]
                        : []
                  }}
                />
              </Col>
            ) : (
              <Col key={item.label} span={item.span}>
                <GenericFormItem
                  field={{
                    ...item,
                    name: ['entryCriteria', item.name as string],
                    options: item.name === 'field' ? fieldOptions : item.options
                  }}
                />
              </Col>
            )
          )}
        </Row>
      ))}

      <div className="mt-5">
        <ProcessSteps processForm={processForm} />
      </div>
    </ModalForm>
  );
};

export default ApprovalProcessModalForm;
