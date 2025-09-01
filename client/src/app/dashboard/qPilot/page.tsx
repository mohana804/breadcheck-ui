'use client';
import React, { useContext, useEffect, useState, useCallback } from 'react';

import {
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  DeploymentUnitOutlined,
  DownloadOutlined,
  DownOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  FilePptOutlined,
  FileWordOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PlusOutlined,
  ReloadOutlined,
  UnorderedListOutlined,
  UploadOutlined,
  UpOutlined
} from '@ant-design/icons';
import {
  Button,
  CheckboxProps,
  Flex,
  Popconfirm,
  Tooltip,
  UploadFile,
  theme,
  MenuProps,
  Dropdown,
  message
} from 'antd';
import { filter, find, isEmpty, map, startCase } from 'lodash';
import Image from 'next/image';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import PageHeading from '@/components/common/page/PageHeading';
import ResizableBox from '@/components/common/ResizableBox';
import Checkbox from '@/components/custom/Checkbox';
import CheckboxGroup from '@/components/custom/CheckboxGroup';
import Empty from '@/components/custom/Empty';
import { Text, Title } from '@/components/custom/Typography';
import QPilotChatBox from '@/components/qPilot/QPilotChatBox';
import QPilotItemList from '@/components/qPilot/QPilotItemList';
import QPilotItemStorage from '@/components/qPilot/QPilotItemStorage';
import QPilotSidebar from '@/components/qPilot/QPilotSideBar';
import { ThemeContext } from '@/contexts/ThemeContext';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useDeleteFileMutation,
  useGetAllFilesQuery,
  useGetConversationsByUserIdQuery,
  useGetSupportedSourcesQuery,
  useUpdateDataAnalysisConfigurationMutation,
  useDeleteConversationMutation
} from '@/redux/actions';
import { THEME } from '@/theme';
import { IAgent, IQPilotItem, QPilotItemType } from '@/types/qPilot';
import { classifyFileType } from '@/utils/commonUtils';

const btnList = [
  { key: 'all', value: 'All', icon: <UnorderedListOutlined /> },
  {
    key: 'cosmos',
    value: 'Cosmos',
    icon: <Image alt="database" src={'/chatbot/database-comos.svg'} width={20} height={20} />
  },
  { key: 'sql', value: 'SQL', icon: <Image alt="database" src={'/chatbot/database-sql.svg'} width={20} height={20} /> },
  { key: 'excel', value: 'Excel', icon: <FileExcelOutlined />, color: '#52C41A' },
  { key: 'pdf', value: 'PDF', icon: <FilePdfOutlined />, color: '#FF3D57' },
  { key: 'word', value: 'Word', icon: <FileWordOutlined />, color: '#6161FF' },
  { key: 'powerpoint', value: 'Power Point', icon: <FilePptOutlined />, color: '#FA8C16' }
];

const QPilot: React.FC = () => {
  const { token }: any = theme.useToken();
  const { theme: themeType } = useContext(ThemeContext);
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const [agent, setAgent] = useState<IAgent>({ key: 'askPdf', name: 'Ask PDF' });
  const [expand, setExpand] = useState({ left: true, right: false });
  const [rightSidebarWidth, setRightSidebarWidth] = useState<number>(0);
  const [agentFiles, setAgentFiles] = useState<IQPilotItem[]>([]);
  const [azureCosmos, setAzureCosmos] = useState<string[]>([]);
  const [azureSql, setAzureSql] = useState<string[]>([]);
  const [uploadFiles, setUploadFiles] = useState<UploadFile[]>([]);
  const [allConversations, setAllConversations] = useState<IQPilotItem[]>([]);
  const [confirmedItem, setConfirmedItem] = useState<{ type: string; item: IQPilotItem }>();
  const [newChatTrigger, setNewChatTrigger] = useState(0);
  const [selectedContextTable] = useState<string>();
  const [selectedContextFile, setSelectedContextFile] = useState<any>();
  const [selectedConversation, setSelectedConversation] = useState<IQPilotItem>();
  const [selectedConversationsByAgent, setSelectedConversationsByAgent] = useState<{
    [key: string]: IQPilotItem | undefined;
  }>({});
  const [selectedDataVault, setSelectedDataVault] = useState<string>('all');
  const [selectStorageOptions, setSelectStorageOptions] = useState<string[]>([]);
  const [selectAttachmentOptions, setSelectAttachmentOptions] = useState<IQPilotItem[]>([]);
  const [checkedListStorage, setCheckedListStorage] = useState<string[]>([]);
  const [checkedListAttachments, setCheckedListAttachments] = useState<any[]>([]);
  const [analyzedList, setAnalyzedList] = useState<any[]>([]);
  const [isOpenMenu, setIsOpenMenu] = useState<boolean>(false);
  const [isUploadFile, setUploadFile] = useState<boolean>(false);

  const checkAllStorage =
    selectStorageOptions.length !== 0 ? selectStorageOptions.length === checkedListStorage.length : true;
  const indeterminateStorage =
    checkedListStorage.length > 0 ? checkedListStorage.length < selectStorageOptions.length : true;

  const checkAllAttachments =
    selectAttachmentOptions.length !== 0 ? selectAttachmentOptions.length === checkedListAttachments.length : true;
  const indeterminateAttachments =
    checkedListAttachments.length > 0 ? checkedListAttachments.length < selectAttachmentOptions.length : true;

  const [deleteFile, { isLoading: deletingFile }] = useDeleteFileMutation();
  const [deleteConversation, { isLoading: deletingConversation }] = useDeleteConversationMutation();

  const filesByAgentTypeQuery = useGetAllFilesQuery(
    { agentType: agent, userId: user?.id },
    { skip: agent?.key === 'q2c' || !user?.id }
  );
  const allConversationsQuery = useGetConversationsByUserIdQuery(
    { agentType: agent, userId: user?.id },
    { skip: !['dataAnalysis', 'Opportunity'].includes(agent?.key) || !user?.id, refetchOnMountOrArgChange: true }
  );
  const allSupportedSources = useGetSupportedSourcesQuery({});
  const [updateDataAnalysisConfiguration] = useUpdateDataAnalysisConfigurationMutation();

  const advanced_uri = process.env.NEXT_PUBLIC_QPILOT_ADVANCED_ANALYTICS_URI;
  const data_analysis_uri = process.env.NEXT_PUBLIC_QPILOT_DATA_ANALYSIS_URI;
  const pdf_uri = process.env.NEXT_PUBLIC_QPILOT_PDF_URI;
  const contract_pdf_uri = process.env.NEXT_PUBLIC_QPILOT_CONTRACT_PDF_URI;
  const ask_pdf_url = process.env.NEXT_PUBLIC_ASK_PDF_URI;

  useEffect(() => {
    console.log('Agent changed:', { agent, selectedConversationsByAgent });
    if (agent.key === 'dataAnalysis' && user?.id) {
      updateDataAnalysisConfiguration(user.id);
    }
    setSelectAttachmentOptions([]);
    setCheckedListStorage([]);
    setCheckedListAttachments([]);
    setSelectedConversation(selectedConversationsByAgent[agent.key]);
  }, [agent, user, selectedConversationsByAgent, updateDataAnalysisConfiguration]);

  useEffect(() => {
    let stringArray = [...azureCosmos, ...azureSql];
    setSelectStorageOptions(stringArray);
  }, [azureCosmos, azureSql]);

  useEffect(() => {
    setSelectAttachmentOptions(agentFiles);
  }, [agent, agentFiles]);

  useEffect(() => {
    if (allConversationsQuery.isSuccess && allConversationsQuery.data) {
      const mapped = map(allConversationsQuery.data, (e: any) => ({
        ...e,
        type: 'conversation',
        name: e?.fileNames?.join(', ') || e?.title || 'Conversation',
        fileIds: map(e?.fileNames, (name) => find(agentFiles, (file) => file.file?.name === name)?.id)
      }));
      console.log('Conversations fetched:', mapped);
      setAllConversations(mapped);
    } else if (allConversationsQuery.isError) {
      console.error('Conversations query error:', allConversationsQuery.error);
      message.error('Failed to fetch conversations.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allConversationsQuery.isSuccess, allConversationsQuery.data, allConversationsQuery.isError, agentFiles]);

  useEffect(() => {
    if (allSupportedSources?.isSuccess) {
      const cosmosArray =
        selectedDataVault === 'all' || selectedDataVault === 'cosmos' ? allSupportedSources?.data?.azure_cosmos : [];
      const sqlArray =
        selectedDataVault === 'all' || selectedDataVault === 'sql' ? allSupportedSources?.data?.azure_sql : [];
      setAzureCosmos(cosmosArray);
      setAzureSql(sqlArray);
    } else {
      setAzureCosmos([]);
      setAzureSql([]);
    }
  }, [allSupportedSources, selectedDataVault]);

  useEffect(() => {
    console.log('Files query update:', { isSuccess: filesByAgentTypeQuery?.isSuccess, selectedDataVault, agent });
    if (filesByAgentTypeQuery?.isSuccess) {
      if (agent.key === 'Opportunity') {
        setAgentFiles([]);
      } else if (selectedDataVault === 'all') {
        setAgentFiles(filesByAgentTypeQuery.data);
      } else {
        const getFileType = (fileType: any) => {
          switch (fileType) {
            case 'DOC':
              return 'word';
            case 'csv':
            case 'xls':
            case 'xlsx':
            case 'xlsm':
            case 'xlsb':
              return 'excel';
            default:
              return fileType;
          }
        };
        const filtered = filter(filesByAgentTypeQuery.data, (item) => {
          return getFileType(classifyFileType(item?.file?.type as string)) === selectedDataVault;
        });
        setAgentFiles(filtered);
      }
    } else {
      setAgentFiles([]);
    }
  }, [filesByAgentTypeQuery, agent, selectedDataVault]);

  const handleItemAction = async (type: 'file' | 'conversation', action: string, item: IQPilotItem) => {
    console.log('Handling item action:', { type, action, item });
    if (type === 'conversation') {
      switch (action) {
        case 'delete':
          setConfirmedItem({ type: 'delete', item });
          break;
        case 'pin':
        case 'unpin':
          setAllConversations(allConversations.map((i) => (i.id === item.id ? { ...i, pinned: action === 'pin' } : i)));
          break;
        case 'select':
          setSelectedConversation(item);
          setSelectedConversationsByAgent((prev) => ({
            ...prev,
            [agent.key]: item
          }));
          break;
        case 'deleteAllFavorite':
          setAllConversations(allConversations.map((i) => (i.pinned ? { ...i, pinned: false } : i)));
          break;
        default:
          console.warn(`Unsupported action ${action} for type 'conversation'.`);
      }
    } else if (type === 'file') {
      if (agent.key === 'Opportunity') {
        message.error('File operations are not supported for Opportunity Agent.');
        return;
      }
      if (action === 'pin' || action === 'unpin') {
        setAgentFiles(agentFiles.map((i) => (i.id === item.id ? { ...i, pinned: action === 'pin' } : i)));
      } else if (action === 'download') {
        let domain = '';

        switch (agent.key) {
          case 'pdf':
            domain = pdf_uri || '';
            break;
          case 'contractPdf':
            domain = contract_pdf_uri || '';
            break;
          case 'advancedAnalytics':
            domain = advanced_uri || '';
            break;
          case 'dataAnalysis':
            domain = data_analysis_uri || '';
            break;
          case 'askPdf':
            domain = ask_pdf_url || '';
            break;
          default:
            console.warn(`Unsupported agent key ${agent.key} for download.`);
            return;
        }
        if (domain) {
          let href;
          switch (agent.key) {
            case 'advancedAnalytics':
              href = `${domain}/datasets/${user?.id}/${item.id}`;
              break;
            case 'contractPdf':
              href = `${domain}/contract/${item.id}?user_id=${user?.id}`;
              break;
            case 'pdf':
            case 'askPdf':
              href = `${domain}/pdf/${item.id}?user_id=${user?.id}`;
              break;
            default:
              href = `${domain}/download-file?user_id=${user?.id}&file_id=${item.id}`;
          }

          const fileName: string = item?.file?.name || '';

          try {
            const response = await fetch(href);
            if (response.status === 400 || response.status === 404 || response.status === 500) {
              dispatchResponseMessage({ response, name: fileName, type: 'download', entity: 'File' });
            } else {
              const blob = await response.blob();
              const url = window.URL.createObjectURL(blob);
              const a: HTMLAnchorElement = document.createElement('a');
              a.href = url;
              a.download = fileName;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              window.URL.revokeObjectURL(url);
            }
          } catch (error) {
            console.error(`Error downloading file ${item?.file?.name}:`, error);
          }
        } else {
          console.warn('No valid domain found for file download.');
        }
      } else if (action === 'delete') {
        setConfirmedItem({ type: 'delete', item });
      } else {
        setAnalyzedList((prev: any) => [...prev, item]);
        setSelectedContextFile(item);
      }
    } else {
      console.warn(`Unsupported type ${type}.`);
    }
  };

  const handleDownloadFiles = async () => {
    if (agent.key === 'Opportunity') {
      message.error('File downloads are not supported for Opportunity Agent.');
      return;
    }
    let domain: string = '';
    if (agent.key === 'pdf') {
      domain = pdf_uri || '';
    } else if (agent.key === 'contractPdf') {
      domain = contract_pdf_uri || '';
    } else if (agent.key === 'advancedAnalytics') {
      domain = advanced_uri || '';
    } else if (agent.key === 'dataAnalysis') {
      domain = data_analysis_uri || '';
    } else if (agent.key === 'askPdf') {
      domain = ask_pdf_url || '';
    }

    if (domain) {
      for (const item of checkedListAttachments as any) {
        const href: string =
          agent.key === 'advancedAnalytics'
            ? `${domain}/datasets/${user?.id}/${item.id}`
            : agent.key === 'contractPdf'
              ? `${domain}/contract/${item.id}?user_id=${user?.id}`
              : agent.key === 'askPdf'
                ? `${domain}/pdf/${item.id}?user_id=${user?.id}`
                : `${domain}/download-file?user_id=${user?.id}&file_id=${item.id}`;

        const fileName: string = item?.file?.name || '';

        try {
          const response: any = await fetch(href);
          if (response.status === 400 || response.status === 404 || response.status === 500) {
            dispatchResponseMessage({ response, name: fileName, type: 'download', entity: 'File' });
          } else {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a: HTMLAnchorElement = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
          }
        } catch (error) {
          console.error(`Error downloading file ${fileName}:`, error);
          message.error(`Failed to download file ${fileName}`);
        }
      }
      setCheckedListAttachments([]);
    }
  };

  const handleConfirmDelete = async () => {
    if (confirmedItem) {
      if (confirmedItem.item.type === 'conversation') {
        const response = await deleteConversation({
          agent,
          conversationId: confirmedItem.item.id,
          userId: user?.id
        });
        dispatchResponseMessage({ response, type: 'delete', entity: 'Conversation' });
        setConfirmedItem(undefined);
        allConversationsQuery.refetch();
      } else {
        if (agent.key === 'Opportunity') {
          message.error('File deletion is not supported for Opportunity Agent.');
          setConfirmedItem(undefined);
          return;
        }
        const fileId =
          agent.key === 'pdf' || agent.key === 'contractPdf' ? confirmedItem.item.file?.name : confirmedItem.item.id;
        const response = await deleteFile({ agent, fileId, userId: user?.id });
        dispatchResponseMessage({ response, type: 'delete', entity: 'File' });
        setConfirmedItem(undefined);
        filesByAgentTypeQuery.refetch();
      }
    }
  };

  const handleConfirmDeleteItems = async () => {
    if (checkedListAttachments?.length > 0) {
      const fileIds = checkedListAttachments.map((item: any) => {
        return agent.key === 'pdf' || agent.key === 'contractPdf' ? item.file?.name : item.id;
      });

      try {
        const deletePromises = fileIds.map(async (fileId) => {
          const response = await deleteFile({ agent, fileId, userId: user?.id });
          return {
            ...response,
            deletedFileName: fileId
          };
        });

        const responses = await Promise.all(deletePromises);

        responses.forEach((response) => {
          dispatchResponseMessage({ response, type: 'delete', entity: 'File', name: response.deletedFileName });
        });

        setCheckedListAttachments([]);
        await filesByAgentTypeQuery.refetch();
      } catch (error) {
        console.error('Error deleting files:', error);
      }
    }
  };

  const handleNewChat = useCallback(() => {
    console.log('New chat triggered');
    setNewChatTrigger((prev) => prev + 1);
    setSelectedConversationsByAgent((prev) => ({
      ...prev,
      [agent.key]: undefined
    }));
    setSelectedConversation(undefined);
  }, [agent.key]);

  const onConversationCreated = (conversation: IQPilotItem) => {
    console.log('Conversation created:', conversation);
    setAllConversations((prev) => {
      if (prev.some((c) => c.id === conversation.id)) {
        console.log('Conversation already exists, skipping update:', conversation.id);
        return prev;
      }
      console.log('Adding new conversation to allConversations:', conversation);
      return [conversation, ...prev];
    });
    setSelectedConversation(conversation);
    setSelectedConversationsByAgent((prev) => {
      const newState = { ...prev, [agent.key]: conversation };
      console.log('Updated selectedConversationsByAgent:', newState);
      return newState;
    });
  };

  const onSelectChange = (value: string) => {
    console.log('Data vault changed:', value);
    setSelectedDataVault(value.toLowerCase());
    setCheckedListStorage([]);
    setCheckedListAttachments([]);
  };

  const onChangeStorage = (list: any[]) => {
    console.log('Storage selection changed:', list);
    setCheckedListStorage(list);
  };

  const onCheckAllChange: CheckboxProps['onChange'] = (e) => {
    console.log('Check all changed:', e.target.checked);
    setCheckedListStorage(e.target.checked ? selectStorageOptions : []);
    setCheckedListAttachments(e.target.checked ? selectAttachmentOptions : []);
  };

  const onCheckAll = () => {
    console.log('Checking all storage and attachments');
    setCheckedListStorage(selectStorageOptions);
    setCheckedListAttachments(selectAttachmentOptions);
  };

  const onUnCheckAll = () => {
    console.log('Unchecking all storage and attachments');
    setCheckedListStorage([]);
    setCheckedListAttachments([]);
  };

  const [isAnalyze, setAnalyze] = useState<boolean>(false);

  const onAnalyze = () => {
    console.log('Analyze triggered');
    const azure_cosmos: string[] = allSupportedSources?.data?.azure_cosmos.filter((item: any) =>
      checkedListStorage.includes(item)
    );
    const azure_sql: string[] = allSupportedSources?.data?.azure_sql.filter((item: any) =>
      checkedListStorage.includes(item)
    );
    const file_ids: string[] = checkedListAttachments.map((item: any) => {
      return agent.key === 'pdf' || agent.key === 'contractPdf' ? item.file?.name : item.id;
    });

    setAnalyzedList((prev: any) => [...prev, ...checkedListStorage, ...checkedListAttachments]);

    setAnalyze(true);
    setCheckedListStorage([]);
    setCheckedListAttachments([]);

    return { azure_cosmos, azure_sql, file_ids };
  };

  const renderAgentsItem = ({ name, key }: IAgent) => (
    <Flex
      gap={8}
      onClick={() => {
        console.log('Agent selected:', { name, key });
        setAgent({ name, key });
        setIsOpenMenu(false);
      }}
    >
      <Image
        src={themeType === THEME.LIGHT ? '/chatbot/chatbot-light.png' : '/chatbot/chatbot-dark.png'}
        alt="agent-avatar"
        width={24}
        height={24}
        className="rounded-full"
      />
      <Title className="flex-1">{name}</Title>
      {key === agent.key && <CheckOutlined />}
    </Flex>
  );

  const agentsItems: MenuProps['items'] = [
    {
      label: (
        <Flex className="w-[226px] h-[120px] cursor-default p-0" justify="center" align="center" vertical>
          <Image
            src={themeType === THEME.LIGHT ? '/chatbot/chatbot-light.png' : '/chatbot/chatbot-dark.png'}
            alt="agent-avatar"
            width={56}
            height={56}
            className="rounded-full"
          />
          <Title>{agent.name}</Title>
        </Flex>
      ),
      key: '0',
      disabled: true,
      className: 'cursor-default'
    },
    { type: 'divider', style: { border: token.colorBorderBotChat }, className: 'mb-2' },
    { label: renderAgentsItem({ name: 'Contracts', key: 'contractPdf' }), key: 'contractPdf' },
    { label: renderAgentsItem({ name: 'Ask PDF', key: 'askPdf' }), key: 'askPdf' },
    { label: renderAgentsItem({ name: 'Data Analysis', key: 'dataAnalysis' }), key: 'dataAnalysis' },
    { label: renderAgentsItem({ name: 'CPQ Agent', key: 'rasa' }), key: 'rasa' },
    { label: renderAgentsItem({ name: 'Opportunity Agent', key: 'Opportunity' }), key: 'Opportunity' }
  ];

  function onChangeAttachments(checkedValue: any[]): void {
    console.log('Attachments selection changed:', checkedValue);
    setCheckedListAttachments(checkedValue);
  }

  return (
    <>
      <ModalConfirm
        type={confirmedItem?.type as string}
        open={!!confirmedItem}
        name={confirmedItem?.item?.name || confirmedItem?.item?.file?.name}
        entity={startCase(confirmedItem?.item?.type) || 'Conversation'}
        onCancel={() => setConfirmedItem(undefined)}
        onConfirm={handleConfirmDelete}
        loading={deletingFile || deletingConversation}
      />

      <PageHeading
        entityName="qPilot"
        title={'qPilot'}
        outlineButton={{
          icon: <UploadOutlined />,
          disable: agent.key === 'q2c' || agent.key === 'Opportunity',
          name: 'Upload File',
          isUploadFile: isUploadFile,
          onUpload(files) {
            console.log('Upload files:', files);
            setUploadFiles(files);
            if (files.every((file) => file.status !== 'uploading')) setUploadFiles(files);
          }
        }}
        primaryButton={{
          icon: <PlusOutlined />,
          name: 'New Chat'
        }}
        onClickPrimary={handleNewChat}
      />

      <Flex style={{ height: 'calc(100% - 62px)' }} className="w-full">
        <ResizableBox initialWidth={282} toggleExpand={{ isExpanded: expand.left, minWidth: 0, maxWidth: 282 }}>
          <Flex
            justify="space-between"
            align="center"
            className={`h-14 pr-3 ${expand.left ? 'w-full' : 'w-[105px] fixed'}`}
            style={{ borderRight: `1px solid ${token.colorBorder}` }}
          >
            <Dropdown
              trigger={['click']}
              placement="bottom"
              menu={{ items: agentsItems, selectable: true, defaultSelectedKeys: [agentsItems[2]?.key as string] }}
              onOpenChange={(open) => setIsOpenMenu(open)}
            >
              <Button type="text" className="h-14 p-1">
                <Image
                  src={themeType === THEME.LIGHT ? '/chatbot/chatbot-light.png' : '/chatbot/chatbot-dark.png'}
                  alt="agent-avatar"
                  width={40}
                  height={40}
                  className="rounded-full"
                />
                {expand.left ? <Title>{agent.name}</Title> : undefined}
                {isOpenMenu ? <UpOutlined /> : <DownOutlined />}
                {isOpenMenu}
              </Button>
            </Dropdown>
            <Button
              type="text"
              icon={expand.left ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
              onClick={() => setExpand((prev) => ({ ...prev, left: !prev.left }))}
            />
          </Flex>
          {expand.left && (
            <QPilotSidebar
              loading={allConversationsQuery.isFetching}
              history={['dataAnalysis', 'Opportunity'].includes(agent.key) ? allConversations : []}
              selectedConversation={selectedConversation}
              onHistoryAction={(act, item) => handleItemAction('conversation', act, item)}
            />
          )}
        </ResizableBox>
        <div className="flex-1">
          <QPilotChatBox
            expand={expand}
            isAnalyze={isAnalyze}
            setUploadFile={setUploadFile}
            userId={user?.id}
            agent={agent}
            onClickFile={() => setExpand((prev) => ({ ...prev, right: !prev.right }))}
            uploadFiles={uploadFiles}
            triggerClearChat={newChatTrigger}
            selectedContextFile={selectedContextFile}
            selectedContextTable={selectedContextTable}
            selectedConversation={selectedConversation}
            onRefetchDataSet={() => {
              console.log('Refetching datasets');
              allConversationsQuery.refetch();
              filesByAgentTypeQuery.refetch();
            }}
            allFiles={filesByAgentTypeQuery.data}
            pinnedFiles={agentFiles.filter((file) => file.pinned)}
            onAnalyze={onAnalyze}
            onConversationCreated={onConversationCreated}
          />
        </div>
        <ResizableBox
          initialWidth={300}
          toggleExpand={{ isExpanded: expand.right, minWidth: 0, maxWidth: 300 }}
          placement="left"
          minConstraints={[280, Infinity]}
          maxConstraints={[600, Infinity]}
          onCallbacks={(width) => setRightSidebarWidth(width)}
        >
          {expand.right && (
            <>
              <Flex
                className="h-14 px-3 py-2 justify-between items-center"
                style={{ borderBottom: `1px solid ${token.colorBorder}` }}
              >
                <Title level={5}>Data Vault</Title>
                <Flex gap={8}>
                  {agent?.key === 'dataAnalysis' && (
                    <Button
                      shape="circle"
                      type="text"
                      icon={<Image alt="checkAll" src={'/chatbot/check-all.svg'} width={16} height={16} />}
                      onClick={onCheckAll}
                    />
                  )}
                  <Button
                    shape="circle"
                    type="text"
                    icon={<ReloadOutlined />}
                    onClick={filesByAgentTypeQuery.refetch}
                  />
                </Flex>
              </Flex>
              <Flex style={{ height: 'calc(100% - 112px)' }} className="pl-4 pt-4 w-full" gap={12}>
                <Flex vertical className="mt-1 flex-1">
                  <Text level={2} className="mb-2 flex items-center gap-2">
                    All
                    <span
                      className="min-h-7 min-w-7 rounded-full text-center p-0.5"
                      style={{ backgroundColor: token.colorBoxShadow }}
                    >
                      {agent?.key !== 'dataAnalysis'
                        ? agentFiles.length
                        : azureCosmos.length + azureSql.length + agentFiles.length}
                    </span>
                  </Text>
                  {(checkedListStorage.length > 0 || checkedListAttachments.length > 0) && (
                    <Flex className="px-1 py-2 rounded-lg w-full mb-2" style={{ background: token.colorPrimaryBg }}>
                      <Checkbox
                        indeterminate={indeterminateStorage && indeterminateAttachments}
                        onChange={onCheckAllChange}
                        checked={checkAllStorage && checkAllAttachments}
                      />
                      <Flex className="justify-between item-center w-full ml-2">
                        <Flex gap={12}>
                          <Tooltip title="Cancel the file selection" color="black">
                            <CloseOutlined
                              className="cursor"
                              style={{ color: token.colorTextDescription }}
                              onClick={onUnCheckAll}
                            />
                          </Tooltip>
                          <Text style={{ color: token.colorPrimary }}>
                            {checkedListStorage.length + checkedListAttachments.length} selected
                          </Text>
                        </Flex>
                        <Flex gap={8} style={{ color: token.colorPrimary }} className="text-lg mr-1">
                          <Tooltip title="Analyze" color="black">
                            <DeploymentUnitOutlined style={{ cursor: 'pointer' }} onClick={() => setAnalyze(true)} />
                          </Tooltip>
                          {checkedListStorage.length === 0 && agent.key !== 'Opportunity' && (
                            <>
                              <Popconfirm
                                title="Are you sure to download all the selected files?"
                                onConfirm={() => handleDownloadFiles()}
                              >
                                <Tooltip title="Download" color="black">
                                  <DownloadOutlined style={{ cursor: 'pointer' }} />
                                </Tooltip>
                              </Popconfirm>
                              <Popconfirm
                                title="Are you sure to delete all the selected files?"
                                onConfirm={() => handleConfirmDeleteItems()}
                              >
                                <Tooltip title="Delete" color="black">
                                  <DeleteOutlined style={{ cursor: 'pointer' }} />
                                </Tooltip>
                              </Popconfirm>
                            </>
                          )}
                        </Flex>
                      </Flex>
                    </Flex>
                  )}
                  {isEmpty(azureCosmos) && isEmpty(azureSql) && isEmpty(agentFiles) && <Empty type="colorful" />}
                  {agent?.key === 'dataAnalysis' && (
                    <>
                      <CheckboxGroup
                        value={checkedListStorage}
                        onChange={onChangeStorage}
                        key="storage"
                        className="w-full"
                      >
                        <QPilotItemStorage
                          loading={allSupportedSources.isFetching}
                          itemsCosmos={azureCosmos}
                          itemsSql={azureSql}
                          selected={checkedListStorage}
                          analyzedList={analyzedList}
                          width={rightSidebarWidth}
                        />
                      </CheckboxGroup>
                      <CheckboxGroup
                        value={checkedListAttachments}
                        onChange={onChangeAttachments}
                        key="attachments"
                        className="w-full"
                      >
                        <QPilotItemList
                          loading={isUploadFile || filesByAgentTypeQuery.isFetching}
                          type={QPilotItemType.Files}
                          items={agentFiles}
                          onAction={(act, item) => handleItemAction('file', act, item)}
                          selectedFile={checkedListAttachments}
                          isSidebar={true}
                          analyzedList={analyzedList}
                          width={rightSidebarWidth}
                        />
                      </CheckboxGroup>
                    </>
                  )}
                  {agent?.key !== 'dataAnalysis' && (
                    <QPilotItemList
                      loading={isUploadFile || filesByAgentTypeQuery.isFetching}
                      type={QPilotItemType.Files}
                      items={agentFiles}
                      onAction={(act, item) => handleItemAction('file', act, item)}
                      selectedFile={checkedListAttachments}
                      isSidebar={false}
                      analyzedList={analyzedList}
                      width={rightSidebarWidth}
                    />
                  )}
                </Flex>
                <Flex vertical gap={8}>
                  {btnList.map((btn) => (
                    <>
                      {agent?.key !== 'dataAnalysis' && (btn.key === 'cosmos' || btn.key === 'sql') ? (
                        <></>
                      ) : (
                        <Tooltip title={btn.value} key={btn.key} placement="left">
                          <Button
                            type="text"
                            className="w-9 rounded"
                            icon={btn.icon}
                            style={{
                              boxShadow: token.colorBoxShadowChat,
                              color: btn.color,
                              borderRight: selectedDataVault === btn.key ? `2px solid ${token.colorPrimary}` : ''
                            }}
                            onClick={() => onSelectChange(btn.key)}
                          />
                        </Tooltip>
                      )}
                    </>
                  ))}
                </Flex>
              </Flex>
            </>
          )}
        </ResizableBox>
      </Flex>
    </>
  );
};

export default QPilot;
