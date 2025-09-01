'use client';

import React, { useEffect, useState } from 'react';

import { DownloadOutlined } from '@ant-design/icons';
import { Flex, theme, Button, Tooltip } from 'antd';
import axios from 'axios';
import { find, isEmpty, map, orderBy } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import { Timeline, TimelineEvent } from 'qworks-timeline';

import ClauseTable from '@/components/clm/clause/ClauseTable';
import InlineEditModal from '@/components/clm/contract/InlineEditModal';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import { getTemplateMetadata } from '@/components/common/metadata/template';
import ScrollSpy from '@/components/common/ScrollSpy';
import Empty from '@/components/custom/Empty';
import TemplateLayout from '@/components/template/TemplateLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { RouteNames } from '@/constants/route';
import useFilterTemplate from '@/hooks/useFilterTemplate';
import usePermissions from '@/hooks/usePermissions';
import {
  template_uri,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetClmObjectQuery,
  useUpsertNotificationsObjectMutation,
  usePostClmObjectMutation,
  useGetNotificationObjectQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { ITemplate } from '@/types/template';
import { convertDateToRender } from '@/utils/dateUtils';
import { getLocalStorage } from '@/utils/localStorage';
import inlineEditTemplateIcon from '@public/inline-edit/inline-edit-template.svg';

type Props = { params: Params };

const ContractDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { templateId } = params;
  const searchParams = useSearchParams();
  const source = searchParams?.get('source');
  const { token } = theme.useToken();
  const { entityPermission: clausePermission } = usePermissions(EntityNames.Clm.clause);
  const [versions, setVersions] = useState<any>([]);
  const [selectedContract, setSelectedContract] = useState<ITemplate | null>(null);
  const [modalState, setModalState] = useState<{
    mode: Mode;
    entity?: ClmRenderType;
    data?: ITemplate | any;
  }>();
  const [inlineEditModalOpen, setInlineEditModalOpen] = useState(false);
  const [triggerRefetch, setTriggerRefetch] = useState(0);

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Template.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const templateByIdQuery = useGetNotificationObjectQuery(
    { id: templateId, pathName: `${ApiPathNames.Common.Notifications.templates}?id=${templateId}` },
    { skip: !templateId }
  );
  const allClausesByTemplateIdQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.clauses_by_templateId}${templateId}` },
    { skip: !templateId }
  );
  const {
    filter,
    // eslint-disable-next-line no-unused-vars
    data: filteredData,
    error: filterError
  } = useFilterTemplate({ type: templateByIdQuery?.data?.event });
  // eslint-disable-next-line no-unused-vars
  const [getTemplateVersions] = useUpsertNotificationsObjectMutation();
  // eslint-disable-next-line no-unused-vars
  const [upsertClause] = usePostClmObjectMutation();

  // Debug log to verify fileType
  useEffect(() => {
    if (templateByIdQuery.isSuccess) {
      console.log('Contract fileType:', templateByIdQuery.data?.fileType);
    }
  }, [templateByIdQuery]);

  useEffect(() => {
    if (templateByIdQuery.isSuccess) {
      filter({
        page: 0,
        size: 999,
        options: { templateName: templateByIdQuery?.data?.name, isActive: true }
      });
      getTemplateVersionsData(templateByIdQuery.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateByIdQuery]);

  const onRefetchData = () => {
    filter();
    allClausesByTemplateIdQuery.refetch();
    setTriggerRefetch((prev) => prev + 1);
  };

  const getTemplateVersionsData = async (template: ITemplate) => {
    const { name, fileType } = template;
    const response = await getTemplateVersions({
      pathName: 'templates/byNameAndType',
      payload: { name, fileType }
    }).unwrap();
    if (response?.data) {
      const versions = orderBy(response.data, ['createdAt'], ['desc']);
      setVersions(
        map(versions, (version) => ({
          id: version.id,
          name: version.name,
          version: version.version,
          fileType: version.fileType,
          filePath: version.filePath,
          description: `Version ${version.version} - ${convertDateToRender(version.createdAt)}`,
          type: 'info',
          icon: 'file-text'
          // onClick: () => {
          //   router.push(`/dashboard/template/${id}/version/${version.id}`);
          // }
        }))
      );
    }
    return [];
  };

  const handleDownload = async (contract: ITemplate) => {
    const { id, fileType, name, filePath } = contract;
    const token = getLocalStorage('accessToken');

    axios({
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'GET',
      responseType: 'blob',
      url: `${template_uri}/templates/downloadFile?id=${id}`
    }).then((response: any) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      let extension: string | undefined = '';
      if (fileType) {
        extension = fileType;
      } else if (filePath) {
        const parts = filePath.split('.');
        if (parts.length > 1) {
          extension = parts.pop();
        }
      }
      link.setAttribute('download', `${name}.${extension}`);
      document.body.appendChild(link);
      link.click();

      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
    });
  };

  const handleViewRow = (id: string, type: string) => {
    const foundTemplate = find(allClausesByTemplateIdQuery.data, (e) => e.id === id);
    router.push(
      `/dashboard/template/${templateId}/${type}/${foundTemplate?.clauseId}?clauseName=${foundTemplate?.clauseName}`
    );
  };

  const handleActionRelatedEntity = (id: string, mode: Mode) => {
    const data = find(allClausesByTemplateIdQuery, (e) => e.id === id);
    if (data) {
      setModalState({
        mode,
        entity: data.clauseAppliedTo || ClmRenderType.TC,
        data: {
          ...data,
          templateId: templateByIdQuery?.data?.id,
          templateName: templateByIdQuery?.data?.name,
          parentType: 'Template'
        }
      });
    }
  };

  const handleActionTemplate = (mode: Mode) => {
    setModalState({ mode, data: templateByIdQuery.data });
  };

  const handleCloseModal = () => {
    setModalState(undefined);
    setInlineEditModalOpen(false);
  };

  // Conditionally define sections and titles based on fileType (case-insensitive)
  const isDocx = templateByIdQuery?.data?.fileType?.toLowerCase() === 'docx';
  const sections = isDocx ? ['Details', 'Terms & Conditions', 'Versions'] : ['Details', 'Versions'];
  const titles = isDocx ? ['Details', 'Terms & Conditions', 'Versions'] : ['Details', 'Versions'];

  const handleBack = () => {
    if (source === 'workshop') {
      router.push('/dashboard/workshop?entity=contract&tab=templates');
    } else {
      router.push(RouteNames.Template);
    }
  };

  // Explicitly type ScrollSpy children to avoid type issues
  const scrollSpyChildren: React.ReactNode[] = [
    <>
      {templateByIdQuery?.isError && (
        <ErrorResult error={templateByIdQuery?.error} errorMessage="Error while fetching Templates data!" />
      )}
      {templateByIdQuery?.isSuccess && (
        <DetailRenderer
          items={getTemplateMetadata({ entityDef: entityDefQuery?.data })}
          numCols={3}
          objectDetail={templateByIdQuery?.data}
          selectionMap={selectOptionsQuery?.data}
        />
      )}
    </>,
    ...(isDocx
      ? [
          <ClauseTable
            key={ClmRenderType.TC}
            fromTemplate={true}
            templateId={templateId}
            tab={ClmRenderType.TC}
            triggerRefetch={triggerRefetch}
            onView={(id) => handleViewRow(id, ClmRenderType.TC_KEY)}
            onEdit={
              clausePermission?.permissionTypes?.includes(PermissionType.UPDATE)
                ? (id) => handleActionRelatedEntity(id, Mode.Edit)
                : undefined
            }
            onDelete={
              clausePermission?.permissionTypes?.includes(PermissionType.DELETE)
                ? (id) => handleActionRelatedEntity(id, Mode.Delete)
                : undefined
            }
          />
        ]
      : []),
    <>
      {filterError && <ErrorResult error={filterError} errorMessage="Error while fetching Templates data!" />}
      {!filterError && (
        <>
          {isEmpty(versions) && <Empty type="colorful" />}
          <Flex className="items-center justify-center overflow-auto">
            <Timeline>
              {map(orderBy(versions, ['version'], ['asc']), (contract: ITemplate, index: number) => (
                <TimelineEvent
                  key={contract.id}
                  isCurrent={index == versions.length - 1}
                  statusIcon={null}
                  color={token.colorText}
                  topic=""
                  topicProps={{ style: { color: '#7D63ED', fontSize: '16px', paddingTop: '18px' } }}
                  time={convertDateToRender(new Date()).toString()}
                  timeProps={{
                    style: {
                      fontSize: '12px',
                      padding: '4px',
                      color: token.colorText
                    }
                  }}
                  timeCurrentProps={{
                    style: {
                      fontSize: '12px',
                      padding: '4px',
                      borderRadius: '37px',
                      background: '#FFD533'
                    }
                  }}
                  title={
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                      <span
                        style={{
                          color: token.colorInfoText,
                          fontSize: '15px',
                          fontWeight: 400,
                          border: 'solid 1px ' + token.colorInfoBorder,
                          padding: '2px 8px',
                          borderRadius: '8px',
                          background: token.colorInfoBg,
                          width: 'fit-content'
                        }}
                      >
                        {contract.version} - {contract.name}
                      </span>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Tooltip title="Download">
                          <Button
                            type="text"
                            icon={<DownloadOutlined />}
                            shape="circle"
                            disabled={!contract.filePath}
                            onClick={() => handleDownload(contract)}
                          />
                        </Tooltip>
                        {contract.fileType?.toLowerCase() === 'docx' && (
                          <Tooltip title="Edit Template">
                            <Button
                              type="text"
                              icon={
                                <Image
                                  src={inlineEditTemplateIcon}
                                  alt="inline-edit"
                                  width={16}
                                  height={16}
                                  style={{ display: 'block' }}
                                />
                              }
                              shape="circle"
                              onClick={() => {
                                setSelectedContract(contract);
                                setInlineEditModalOpen(true);
                              }}
                            />
                          </Tooltip>
                        )}
                      </div>
                    </div>
                  }
                />
              ))}
            </Timeline>
          </Flex>
        </>
      )}
    </>
  ];

  return (
    <>
      <TemplateLayout
        headingProps={{
          title: templateByIdQuery.data?.name,
          onBack: handleBack,
          breadcrumb: [{ title: 'Templates', href: '/dashboard/template' }, { title: templateByIdQuery.data?.name }],
          buttons: [
            <Flex gap={8} key="download-btn">
              <Tooltip title="Download Contract Template">
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  onClick={() => handleDownload(templateByIdQuery.data)}
                  style={{ backgroundColor: token.colorPrimary, borderColor: token.colorPrimary }}
                >
                  Download
                </Button>
              </Tooltip>
            </Flex>
          ],
          iconButtons: (common) => [
            common.onEdit(() => handleActionTemplate(Mode.Edit)),
            common.onDelete(() => handleActionTemplate(Mode.Delete))
          ]
        }}
        error={templateByIdQuery.error}
        onRefetchData={onRefetchData}
        modalState={modalState}
        onCloseModal={handleCloseModal}
      >
        <ScrollSpy initialSection="Details" sections={sections} titles={titles}>
          {scrollSpyChildren}
        </ScrollSpy>
        {inlineEditModalOpen && (
          <InlineEditModal
            open={inlineEditModalOpen}
            editedData={{
              contractId: templateId,
              fileInfo: templateByIdQuery?.data,
              contract: selectedContract
            }}
            entityType="template"
            onClose={() => setInlineEditModalOpen(false)}
            onRefetchData={onRefetchData}
          />
        )}
      </TemplateLayout>
    </>
  );
};

export default ContractDetail;
