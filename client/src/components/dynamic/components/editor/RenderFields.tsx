import React, { useEffect, useState } from 'react';

import * as Icons from '@ant-design/icons';
import { AntdIconProps } from '@ant-design/icons/lib/components/AntdIcon';
import { DatePicker, Flex, GetProp, Image, Switch, Tabs, Tag } from 'antd';
import { UploadProps } from 'antd/lib';
import { filter, find, isEmpty } from 'lodash';
import { useRouter } from 'next/navigation';

import ClauseTable from '@/components/clm/clause/ClauseTable';
import DetailRenderer from '@/components/common/DetailRenderer';
import ErrorResult from '@/components/common/ErrorResult';
import CollapseBox from '@/components/common/form/CollapseBox';
import { getContractMetadata } from '@/components/common/metadata/clm';
import { getDocumentsMetadata } from '@/components/common/metadata/pricing';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import LineItemTable from '@/components/cpq/quote/LineItemTable';
import Button from '@/components/custom/Button';
import Checkbox from '@/components/custom/Checkbox';
import Empty from '@/components/custom/Empty';
import Input from '@/components/custom/Input';
import Select from '@/components/custom/Select';
import Table from '@/components/custom/Table';
import { Text, Title } from '@/components/custom/Typography';
import DynamicWizardForm from '@/components/dynamic-wizard/DynamicWizardForm';
import { approval_status } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import {
  useGetApprovalWorkflowObjectQuery,
  useGetClmObjectQuery,
  useGetContractByIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { getDateFormatString } from '@/utils/dateUtils';
import { getLocalStorage } from '@/utils/localStorage';

import { AccountTable } from '../tables/AccountTable';
import { ContractTable } from '../tables/ContractTable';

interface IconRendererProps {
  icon: keyof typeof Icons;
  style?: React.CSSProperties;
}

type FileType = Parameters<GetProp<UploadProps, 'beforeUpload'>>[0];

const getBase64 = (file: FileType): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

const validLevels: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4];

const getValidLevel = (level: any): 1 | 2 | 3 | 4 | undefined => {
  const num: any = Number(level);
  return validLevels.includes(num) ? (num as 1 | 2 | 3 | 4) : undefined;
};

const TableRender = ({ table }: any) => {
  switch (table) {
    case 'contract':
      return <ContractTable />;
    case 'account':
      return <AccountTable />;
    default:
      return <Empty type="colorful" />;
  }
};

const IconRenderer: React.FC<IconRendererProps> = ({ icon, style }) => {
  const IconComponent = Icons[icon as keyof typeof Icons] as React.ComponentType<AntdIconProps>;

  return IconComponent ? <IconComponent style={style} /> : null;
};

const ImageRender = ({ file }: any) => {
  const [base64Image, setBase64Image] = useState<string | null>(null);

  useEffect(() => {
    const convertImageToBase64 = async () => {
      try {
        const base64 = await getBase64(file);
        setBase64Image(base64);
      } catch (error) {
        console.error('Error converting image to base64', error);
      }
    };

    if (file instanceof File) {
      convertImageToBase64();
    }
  }, [file]);

  return base64Image ? <Image src={base64Image} alt={file.name} width={200} height={200} /> : <p>Loading...</p>;
};

const VideoRender = ({ file }: any) => {
  const [base64Video, setBase64Video] = useState<string | null>(null);

  useEffect(() => {
    const convertVideoToBase64 = async () => {
      try {
        const base64 = await getBase64(file);
        setBase64Video(base64);
      } catch (error) {
        console.error('Error converting video to base64', error);
      }
    };

    if (file instanceof File) {
      convertVideoToBase64();
    }
  }, [file]);

  return base64Video ? (
    <video controls style={{ maxWidth: '100%', maxHeight: '200px' }}>
      <source src={base64Video} type="video/mp4" />
      Your browser does not support the video tag.
    </video>
  ) : (
    <p>Loading...</p>
  );
};

const ContractRender = (props: any) => {
  const router = useRouter();
  const { contractId, sections } = props;
  const sectionsRender = sections
    .map((section: any) => {
      switch (section) {
        case 'contract':
          return 'Contract';
        case 'termConditions':
          return 'Terms and Conditions';
        case 'lineItems':
          return 'Line Items';
        case 'notes':
          return 'Notes and Attachments';
        default:
          return null;
      }
    })
    .filter(Boolean);
  const titles = sections
    .map((section: any) => {
      switch (section) {
        case 'contract':
          return 'Details';
        case 'termConditions':
          return 'Terms & Conditions';
        case 'lineItems':
          return 'Line Items';
        case 'notes':
          return 'Notes & Attachments';
        default:
          return null;
      }
    })
    .filter(Boolean);
  const [docRows, setDocRows] = useState<any[]>([]);
  const [triggerRefetch, setTriggerRefetch] = useState(0); // eslint-disable-line
  const [approvalsByLoggedInUser, setApprovalsByLoggedInUser] = useState<any[]>([]); // eslint-disable-line
  const [modalState, setModalState] = useState<{ entity: ClmRenderType; mode: Mode; data?: any }>(); // eslint-disable-line

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Clm.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const contractByIdQuery = useGetContractByIdQuery(contractId, { skip: !contractId });
  const allClausesByContractIdQuery = useGetClmObjectQuery(
    { pathName: `${ApiPathNames.Clm.clauses_by_entityId}${contractId}` },
    {
      skip: !contractId
    }
  );
  const transactionsQuery = useGetApprovalWorkflowObjectQuery({
    pathName: `${ApiPathNames.ApprovalWorkflow.approvals_by_target_object}/${contractId}?targetObject=Contract`
  });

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

  const handleDownload = (url: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = url.slice(url.lastIndexOf('/') + 1);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  useEffect(() => {
    if (contractByIdQuery?.isSuccess) {
      if (contractByIdQuery?.data?.documentUrl) {
        const allUrlsObjects = JSON.parse(contractByIdQuery?.data?.documentUrl);
        setDocRows(allUrlsObjects);
      }
    }
  }, [contractByIdQuery]);

  const handleAddRelatedEntity = (type: ClmRenderType) => {
    setModalState({
      mode: Mode.Create,
      entity: type,
      data: { parentId: contractByIdQuery?.data?.id, parentName: contractByIdQuery?.data?.name, parentType: 'Contract' }
    });
  };

  const handleViewRow = (id: string, tab: ClmRenderType) => {
    router.push(`/dashboard/clm/contract/${contractId}/${tab}/${id}?contractName=${contractByIdQuery?.data?.name}`);
    return;
  };

  const handleActionRelatedEntity = (id: string, mode: Mode) => {
    const data = find(allClausesByContractIdQuery?.data, (item: any) => item.id === id);
    if (data) {
      setModalState({
        mode,
        entity: data.clauseAppliedTo,
        data: {
          ...data,
          parentId: contractByIdQuery?.data?.id,
          parentName: contractByIdQuery?.data?.name,
          parentType: 'Contract'
        }
      });
    }
  };
  const renderItems = sections
    .map((section: any) => {
      switch (section) {
        case 'contract':
          return (
            <>
              {contractByIdQuery?.isError && (
                <ErrorResult error={contractByIdQuery?.error} errorMessage="Error while fetching Contract data!" />
              )}
              {contractByIdQuery?.isSuccess && (
                <DetailRenderer
                  items={getContractMetadata({ entityDef: entityDefQuery?.data })}
                  numCols={3}
                  objectDetail={contractByIdQuery?.data}
                  selectionMap={selectOptionsQuery?.data}
                />
              )}
            </>
          );
        case 'termConditions':
          return (
            <ClauseTable
              contractId={contractId}
              key={ClmRenderType.TC_KEY}
              tab={ClmRenderType.TC}
              triggerRefetch={triggerRefetch}
              onAdd={() => handleAddRelatedEntity(ClmRenderType.TC)}
              onView={(id) => handleViewRow(id, ClmRenderType.TC_KEY)}
              onEdit={(id) => handleActionRelatedEntity(id, Mode.Edit)}
              onDelete={(id) => handleActionRelatedEntity(id, Mode.Delete)}
            />
          );
        case 'lineItems':
          return (
            <LineItemTable
              key={ClmRenderType.LineItems}
              onView={(id) => handleViewRow(id, ClmRenderType.LineItems)}
              parentData={contractByIdQuery?.data}
              tab={ClmRenderType.LineItems}
            />
          );
        case 'notes':
          return (
            <Table
              key={ClmRenderType.Documents}
              table={{
                columnDefs: mapTableColumns({
                  fields: getDocumentsMetadata(handleDownload),
                  selectionMap: selectOptionsQuery?.data
                }),
                rowData: docRows
              }}
            />
          );
        default:
          return null;
      }
    })
    .filter(Boolean);

  return (
    <ScrollSpy initialSection={ClmRenderType.Contract} sections={sectionsRender} titles={titles} isDynamic>
      {renderItems}
    </ScrollSpy>
  );
};

export const renderers: any = {
  // TEXT
  heading: (props: any) => (
    <div className={`w-full ${props.alignment}`}>
      <Title
        level={getValidLevel(props.level)}
        className={`${props.typography}`}
        style={{
          ...props,
          fontSize: false
        }}
      >
        {props.text}
      </Title>
    </div>
  ),
  textEditor: (props: any) => (
    <div className={`w-full ${props.alignment}`}>
      <Text level={getValidLevel(props.level)} className={`${props.typography}`} style={{ ...props }}>
        {props.text}
      </Text>
    </div>
  ),
  list: (props: any) => (
    <ul className={`w-full px-6 ${props.alignment}`} style={{ ...props }}>
      {props.items &&
        props.items.map(
          (item: any) =>
            item && (
              <li key={item.text} className={`${props.typography}`}>
                {item.text}
              </li>
            )
        )}
    </ul>
  ),
  table: (props: any) => (
    <div className="inline-block w-full">
      <TableRender table={props.table} />
    </div>
  ),
  textInput: (props: any) => <Input type="text" placeholder="This is a text input" {...props} />,
  dropdown: (props: any) => <Select style={{ width: '100%', height: '40px' }} placeholder="Search Select" {...props} />,
  button: (props: any) => (
    <div className={`w-full ${props.alignment}`}>
      <Button size={props.size} style={{ ...props }}>
        <Text level={getValidLevel(props.level)} className={`${props.typography}`}>
          {props.text}
        </Text>
      </Button>
    </div>
  ),
  icon: (props: any) => (
    <div className={`w-full min-h-2 ${props.alignment}`}>
      <IconRenderer {...props} style={{ ...props }} />
    </div>
  ),
  image: (props: any) => <ImageRender file={props.file} />,
  video: (props: any) => <VideoRender file={props.file} />,
  designSpacer: () => <div style={{ width: '100%', height: '40px' }}></div>,
  urlField: (props: any) => (
    <div className={`w-full ${props.alignment}`}>
      <a {...props} className={`${props.typography}`} style={{ ...props }}>
        {props.text}
      </a>
    </div>
  ),
  dateInputField: (props: any) => <DatePicker {...props} format={getDateFormatString()} className="w-full" />,
  tag: (props: any) => (
    <div className={`w-full ${props.alignment}`}>
      <Tag className={`${props.typography}`} style={{ ...props }}>
        {props.text}
      </Tag>
    </div>
  ),
  checkbox: (props: any) => (
    <div className={`w-full ${props.alignment}`}>
      <Checkbox className={`${props.typography}`} style={{ ...props }}>
        {props.text}
      </Checkbox>
    </div>
  ),
  contract: (props: any) => <ContractRender {...props} />,
  customSection: (props: any) => {
    const {
      title,
      items = [],
      columns = [],
      alignment = 'text-left',
      header = {},
      tabHeader = {},
      tabs = [],
      tabInfo = 'Tab info'
    } = props;

    const { leftHeaderItems = [], rightHeaderItems = [] } = header;

    const { activeTab = tabs[0]?.key || '', onTabChange } = tabHeader;

    const renderHeaderItem = (item: any, index: number) => {
      switch (item.type) {
        case 'button':
          return (
            <Button
              key={index}
              type={item.buttonType || 'link'}
              icon={item.icon}
              className={item.className || 'text-blue-600'}
              onClick={item.onClick}
            >
              {item.text}
            </Button>
          );
        case 'switch':
          return (
            <div key={index} className="flex items-center space-x-2">
              <Text className={item.textClassName || 'text-blue-600 font-medium'}>{item.text}</Text>
              <Switch
                checkedChildren={item.checkedText}
                unCheckedChildren={item.unCheckedText}
                defaultChecked={item.defaultChecked || false}
                onChange={item.onChange}
              />
            </div>
          );
        case 'text':
          return (
            <Text key={index} className={item.className || 'text-blue-600'}>
              {item.text}
            </Text>
          );
        default:
          return null;
      }
    };

    return (
      <div className="w-full">
        {tabs.length > 0 && (
          <div className="flex justify-between items-center mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <Tabs
              activeKey={activeTab}
              onChange={onTabChange}
              items={tabs.map((tab: any) => ({
                key: tab?.key,
                label: <span className="flex items-center">{tab?.label}</span>
              }))}
              size="large"
            />
            <Text>{tabInfo}</Text>
          </div>
        )}
        {(leftHeaderItems.length > 0 || rightHeaderItems.length > 0) && (
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-4">
              <Title level={2}>{title || 'Custom List'}</Title>
              {leftHeaderItems.map((item: any, index: number) => renderHeaderItem(item, index))}
            </div>
            <div className="flex items-center space-x-4">
              {rightHeaderItems.map((item: any, index: number) => renderHeaderItem(item, index))}
            </div>
          </div>
        )}
        <div className={`w-full ${alignment}`}>
          <div className="custom-list w-full border rounded-lg">
            {items.map((item: any, index: number) => (
              <CollapseBox
                key={index}
                title={
                  <Flex justify="between" align="center" className="w-full">
                    {columns.map((column: any, colIndex: number) => (
                      <div key={colIndex} style={{ flex: column.flex || 1 }}>
                        {column.render ? (
                          column.render(item[column.key], item)
                        ) : column.type === 'tag' ? (
                          <Tag color={String(item[column.key]).startsWith('-') ? 'green' : 'gray'}>
                            {item[column.key]}
                          </Tag>
                        ) : (
                          <Text className={column.style ? column.style(item[column.key], item) : ''}>
                            {item[column.key]}
                          </Text>
                        )}
                      </div>
                    ))}
                  </Flex>
                }
              >
                <></>
              </CollapseBox>
            ))}
          </div>
        </div>
      </div>
    );
  },
  /* eslint-disable react-hooks/rules-of-hooks */
  wizard: (props: any) => {
    const { title = 'Form Wizard', description = '', showStepIndicator = true, ...rest } = props;
    const steps = rest.steps || [];
    const [currentStep, setCurrentStep] = useState(0);

    const handleStepChange = (step: number) => {
      setCurrentStep(step);
    };

    if (!steps || steps.length === 0) {
      return (
        <div className="w-full p-4 border rounded-lg">
          <Text>No steps defined for this wizard.</Text>
        </div>
      );
    }

    return (
      <div className="w-full p-4 border rounded-lg">
        <Title level={3} className="mb-2">
          {title}
        </Title>
        {description && <Text className="mb-4 text-gray-500 block">{description}</Text>}
        <DynamicWizardForm
          currentStep={currentStep}
          onStepChange={handleStepChange}
          steps={steps}
          showStepIndicator={showStepIndicator}
        />
      </div>
    );
  }
};
