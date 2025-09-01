'use client';

import React, { useEffect, useState } from 'react';

import { CheckOutlined, LoadingOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Flex, message, Modal, Button, Spin } from 'antd';
import { find, isEmpty } from 'lodash';
import { useRouter } from 'next/navigation';

import { getClauseMetadata } from '@/components/common/metadata/clm';
import { getNoteMetadata } from '@/components/common/metadata/crm';
import { mapTableColumns } from '@/components/common/table/tableHelper';
// import Button from '@/components/custom/Button';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import useAppDispatch from '@/hooks/useAppDispatch';
import usePermissions from '@/hooks/usePermissions';
import {
  useGetClmObjectQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetAllClausesQuery,
  usePostSummarizeReplaceTextMutation,
  usePostEntityClausesMutation
} from '@/redux/actions';
import notificationsAPI, { useGetNotificationObjectQuery } from '@/redux/actions/notificationsAPI';
import { PermissionType } from '@/types/permissions';

type Props = {
  contractId?: string;
  templateId?: string;
  tab: string;
  fromTemplate?: boolean;
  // eslint-disable-next-line
  onAdd?: (tab: ClmRenderType) => any;
  // eslint-disable-next-line
  onView?: (id: string) => any;
  // eslint-disable-next-line
  onEdit?: (id: string) => any;
  // eslint-disable-next-line
  onDelete?: (id: string) => any;
  triggerRefetch: number;
  contractStatus?: string;
  exportButton?: React.ReactNode;
};

const ClauseTable: React.FC<Props> = ({ ...props }) => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const {
    contractId,
    fromTemplate = false,
    templateId,
    tab,
    triggerRefetch,
    onAdd,
    onView,
    onDelete,
    onEdit,
    contractStatus,
    exportButton
  } = props;

  const [allFields, setAllFields] = useState<any>([]);
  const [filteredClauses, setFilteredClauses] = useState<any[]>([]);
  const [loadingSummaries, setLoadingSummaries] = useState<boolean>(false);

  const [selectedClauseId] = useState<string | null>(null);
  const { entityPermission } = usePermissions(EntityNames.Clm.contract);
  const { data: clauseDetails, error: clauseError } = useGetAllClausesQuery(selectedClauseId, {
    skip: !selectedClauseId
  });

  const RESTRICTED_STATUSES = ['signed', 'active', 'cancelled'];
  const isRestrictedStatus = (status: string | undefined) =>
    status ? RESTRICTED_STATUSES.includes(status.toLowerCase()) : false;

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.clause,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allClausesByContractIdQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.clauses_by_entityId}${contractId}` },
    { skip: !contractId || fromTemplate }
  );
  const allTemplateClausesByTemplateIdQuery = useGetNotificationObjectQuery(
    { pathName: `${ApiPathNames.Common.Notifications.clause_associations_by_template}/${templateId}` },
    { skip: !templateId || !fromTemplate }
  );
  const [postSummarizeReplaceText] = usePostSummarizeReplaceTextMutation();
  const [postEntityClauses] = usePostEntityClausesMutation();

  // Handle clause name click to navigate to clause library or template detail page
  const handleClauseNameClick = (clauseId: string) => {
    console.log('Clicked Clause ID:', clauseId);
    if (fromTemplate) {
      const foundTemplate = find(allTemplateClausesByTemplateIdQuery.data, (e) => e.clauseId === clauseId);
      const targetClauseId = foundTemplate?.clauseId || clauseId;
      router.push(
        `/dashboard/template/${templateId}/TC/${targetClauseId}?clauseName=${encodeURIComponent(foundTemplate?.clauseName || '')}`
      );
    } else {
      router.push(`/clauses/${clauseId}`);
    }
  };

  useEffect(() => {
    if (triggerRefetch > 0) {
      allClausesByContractIdQuery.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerRefetch]);

  useEffect(() => {
    if (allClausesByContractIdQuery?.isSuccess || allTemplateClausesByTemplateIdQuery.isSuccess) {
      const clauses = fromTemplate
        ? allTemplateClausesByTemplateIdQuery?.data || []
        : allClausesByContractIdQuery?.data || [];
      setFilteredClauses(clauses);
      // Fetch summaries only when tab is TC and not fromTemplate
      if (tab === ClmRenderType.TC && !fromTemplate && clauses.length > 0) {
        fetchSummaries(clauses);
      }
    } else if (allTemplateClausesByTemplateIdQuery.isError) {
      setFilteredClauses([]);
    }
  }, [allClausesByContractIdQuery, allTemplateClausesByTemplateIdQuery, fromTemplate, tab]);

  const fetchSummaries = async (clauses: any[]) => {
    setLoadingSummaries(true);
    try {
      // Filter clauses that need summaries (have replaceText but no aiSummary)
      const clausesToSummarize = clauses
        .filter((clause) => clause.replaceText && !clause.aiSummary)
        .map((clause) => ({
          id: clause.id,
          replaceText: clause.replaceText
        }));
      // console.log('clausesToSummarize:', clausesToSummarize);

      if (clausesToSummarize.length > 0) {
        const response = await postSummarizeReplaceText({ clauses: clausesToSummarize }).unwrap();
        // console.log('postSummarizeReplaceText response:', response);

        // Extract clauses array from response
        const summaries = Array.isArray(response) ? response : response?.clauses || [];
        // console.log('Extracted summaries:', summaries);

        // Map summaries to clauses, preserving all existing clause properties
        const updatedClauses = clauses.map((clause) => {
          const summaryData = summaries.find((item: any) => item.id === clause.id);
          const aiSummary = summaryData?.aiSummary || clause.aiSummary || 'No summary';
          return {
            ...clause,
            aiSummary
          };
        });
        // console.log('updatedClauses:', updatedClauses);

        // Prepare payload for saving summaries to database
        const clausesToSave = updatedClauses
          .filter((clause) => clause.aiSummary && clause.aiSummary !== 'No summary')
          .map((clause) => ({
            ...clause,
            lastModifiedBy: clause.lastModifiedBy || 'system',
            lastModifiedDate: Date.now()
          }));
        // console.log('clausesToSave:', clausesToSave);

        if (clausesToSave.length > 0) {
          await postEntityClauses({ clauses: clausesToSave, contractId }).unwrap();
          // console.log('postEntityClauses response:', saveResponse);
          // Refetch clauses to ensure the table reflects the saved aiSummary values
          await allClausesByContractIdQuery.refetch();
          // console.log('Refetched clauses:', allClausesByContractIdQuery.data);
        }

        setFilteredClauses([...updatedClauses]);
      } else {
        // console.log('No clauses need summarization');
      }
    } catch (error) {
      // console.error('Error fetching or saving summaries:', error);
      // message.error('Failed to fetch or save AI summaries');
    } finally {
      setLoadingSummaries(false);
    }
  };

  useEffect(() => {
    if (clauseDetails) {
      message.success('Clause details fetched successfully');
      console.log('Clause Details:', clauseDetails);
    }
    if (clauseError) {
      message.error('Failed to fetch clause details. Redirecting to clause library.');
      console.error('Clause Error:', clauseError);
      router.push('/clauses');
    }
  }, [clauseDetails, clauseError, selectedClauseId, router]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      setAllFields(() => {
        let metadata;
        switch (tab) {
          case ClmRenderType.MSA:
          case ClmRenderType.TC:
            if (fromTemplate) {
              return getClauseMetadata({
                entityDef: entityDefQuery?.data,
                fromTemplate,
                onClauseNameClick: handleClauseNameClick
              });
            }
            metadata = getClauseMetadata({
              entityDef: entityDefQuery?.data,
              onClauseNameClick: handleClauseNameClick
            });
            metadata.push(
              {
                cellClass: 'cell',
                name: 'replaceText',
                type: FieldDataTypes.textArea,
                hide: false,
                isEditable: false,
                isViewable: true,
                label: 'Replace Text',
                rows: 12
              },
              {
                cellClass: 'cell',
                name: 'aiSummary',
                type: FieldDataTypes.textArea,
                hide: false,
                isEditable: false,
                isViewable: true,
                label: 'AI Summary',
                rows: 12
              }
            );
            return metadata;
          case ClmRenderType.LineItems:
            return getNoteMetadata({ entityDef: entityDefQuery?.data });
          default:
            return [];
        }
      });
    }
  }, [entityDefQuery, fromTemplate, tab]);

  const handleAdd = () => {
    if (onAdd && tab) {
      onAdd(tab as ClmRenderType);
    }
  };

  const upsertTAndCHandler = async (id: any, name: any) => {
    try {
      await dispatch(
        notificationsAPI.endpoints.getNotificationObject.initiate(
          { pathName: `${ApiPathNames.Common.Notifications.accept_template_clause_association}/${id}` },
          { forceRefetch: true }
        )
      );
      message.success(`${name} accepted successfully`);
      await allTemplateClausesByTemplateIdQuery.refetch();
    } catch (error) {
      message.error(`Failed to accept ${name}`);
    }
  };

  const handleAccept = async (id: string) => {
    if (id) {
      const tAndC = find(filteredClauses, (item: any) => item.id === id);
      const contractName = tAndC?.name || 'T&C';
      Modal.confirm({
        title: 'Accept Confirmation',
        content: `Are you sure you want to accept ${contractName}?`,
        okText: 'Yes',
        cancelText: 'No',
        onOk() {
          upsertTAndCHandler(id, tAndC?.clauseName);
        }
      });
    }
  };

  const handleOnView = (id: string) => {
    if (fromTemplate) {
      const foundTemplate = find(allTemplateClausesByTemplateIdQuery.data, (e) => e.id === id);
      const clauseId = foundTemplate?.clauseId || id;
      router.push(
        `/dashboard/template/${templateId}/TC/${clauseId}?clauseName=${encodeURIComponent(foundTemplate?.clauseName || '')}`
      );
    } else {
      onView?.(id);
    }
  };

  return (
    <>
      <Flex align="center" justify="flex-end" className="mb-2">
        <Button
          icon={<PlusCircleOutlined />}
          onClick={handleAdd}
          disabled={
            isRestrictedStatus(contractStatus) ||
            !entityPermission?.permissionTypes?.includes(PermissionType.CREATE) ||
            !onAdd
          }
        >
          Add
        </Button>
        {exportButton}
      </Flex>
      {loadingSummaries && (
        <Flex justify="center" align="center" className="min-h-[100px]">
          <Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} spin />} />
        </Flex>
      )}
      {!isEmpty(filteredClauses) ? (
        <Table
          table={{
            columnDefs: mapTableColumns({
              fields: allFields,
              selectionMap: selectOptionsQuery?.data,
              customActions: (data: any) => {
                return fromTemplate && data?.status === 'Need Review'
                  ? [
                      {
                        tooltipProps: 'Accept',
                        buttonProps: {
                          icon: <CheckOutlined />,
                          onClick: () => handleAccept(data.id)
                        }
                      }
                    ]
                  : [];
              },
              onView: handleOnView,
              ...(!fromTemplate &&
                onEdit &&
                entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && { onEdit }),
              ...(!fromTemplate &&
                onDelete &&
                entityPermission?.permissionTypes?.includes(PermissionType.DELETE) && { onDelete })
            }),
            rowData: filteredClauses
          }}
        />
      ) : (
        <Empty type="colorful" />
      )}
    </>
  );
};

export default ClauseTable;
