import { ExclamationCircleFilled } from '@ant-design/icons';
import { Button, Tag, Tooltip } from 'antd';

import { FieldDataTypes } from '@/constants/app';
import { RouteNames } from '@/constants/route';
import { IMetadata } from '@/types/common';
import { convertDateToRenderWithTime } from '@/utils/dateUtils';

const jobNameLabelMap = new Map();
jobNameLabelMap.set('jobId', 'Job Id');
jobNameLabelMap.set('originalFileName', 'File Name');
jobNameLabelMap.set('createdBy', 'Created By');
jobNameLabelMap.set('createdDate', 'Created Date');
jobNameLabelMap.set('version', 'Version');
jobNameLabelMap.set('status', 'Status');
jobNameLabelMap.set('recordStatus', 'Record Status');
jobNameLabelMap.set('result', 'Result');
jobNameLabelMap.set('action', 'Action');
jobNameLabelMap.set('notes', 'Note');

const jobRecordNameLabelMap = new Map();
jobRecordNameLabelMap.set('opportunitynumber_s', 'Opportunity Number');
jobRecordNameLabelMap.set('quantitycontract_s', 'Quantity Contract');
jobRecordNameLabelMap.set('projectname_s', 'Project Name');
jobRecordNameLabelMap.set('customermaterialnumber_s', 'Customer Material Number');
jobRecordNameLabelMap.set('itemquantity_s', 'Itemq Qantity');
jobRecordNameLabelMap.set('status', 'Status');
jobRecordNameLabelMap.set('rowno', 'Row No');

const headerNameLabelMap = new Map();
headerNameLabelMap.set('headerType', 'HeaderType');
headerNameLabelMap.set('quotenumber', 'Quote Number');
headerNameLabelMap.set('isActive', 'Active');
headerNameLabelMap.set('name', 'Name');
headerNameLabelMap.set('accountname', 'Account Name');
headerNameLabelMap.set('accountid', 'Account');
headerNameLabelMap.set('opportunityid', 'Opportunity');
headerNameLabelMap.set('opportunitynumber', 'Opportunity Number');
headerNameLabelMap.set('opportunityname', 'Opportunity Name');
headerNameLabelMap.set('customerphone', 'Customer Phone');
headerNameLabelMap.set('customerrequestorname', 'Customer Requestor Name');
headerNameLabelMap.set('customeremail', 'Customer Email');
headerNameLabelMap.set('customerfax', 'Customer Fax');
headerNameLabelMap.set('customermarketreference', 'Customer Market Reference');
headerNameLabelMap.set('description', 'Quote Description');
headerNameLabelMap.set('customeraddressline1', 'Customer Address 1');
headerNameLabelMap.set('customeraddressline2', 'Customer Address 2');
headerNameLabelMap.set('createdby', 'Created By');
headerNameLabelMap.set('createddate', 'Created Date');
headerNameLabelMap.set('reqemailaddress', 'Requestor Email Address');
headerNameLabelMap.set('requestor', 'Requestor');
headerNameLabelMap.set('validity', 'Validity');
headerNameLabelMap.set('legalentity', 'Legal Entity');
headerNameLabelMap.set('issueremail', 'Issuer Entity');
headerNameLabelMap.set('issuerfax', 'Issuer Fax');
headerNameLabelMap.set('issuername', 'Issuer Name');
headerNameLabelMap.set('issuerphone', 'Issuer Phone');
headerNameLabelMap.set('issuerid', 'Issuer ID');
headerNameLabelMap.set('totalnetprice', 'Total Net Price');
headerNameLabelMap.set('quoteexpirydate', 'Quote Expiry Date');
headerNameLabelMap.set('quoteexpirydays', 'Quote Expiry Days');
headerNameLabelMap.set('projectname', 'Project Name');
headerNameLabelMap.set('qtycontractnumber', 'Quantity Contract Number');
headerNameLabelMap.set('isselfapprovalrequired', 'Self Approval Required');
headerNameLabelMap.set('status', 'Status');
headerNameLabelMap.set('approverid', 'Approver');
headerNameLabelMap.set('approvername', 'Approver Name');
headerNameLabelMap.set('approveremailaddress', 'Approver Email');
headerNameLabelMap.set('approveddate', 'Approved Date');
headerNameLabelMap.set('customerlegalentityname', 'Customer legal Entity Name');
headerNameLabelMap.set('pricebookid', 'Pricebook');
headerNameLabelMap.set('pricebookname', 'Pricebook Name');

const lineItemNameLabelMap = new Map();
lineItemNameLabelMap.set('linenumber', 'Line No');
lineItemNameLabelMap.set('custproductcode', 'Customer Material No');
lineItemNameLabelMap.set('productcode', 'Item Code');
lineItemNameLabelMap.set('sitecode', 'Site ID');
lineItemNameLabelMap.set('productdescription', 'Description');
lineItemNameLabelMap.set('unitprice', 'Unit Price');
lineItemNameLabelMap.set('adjamount', 'Adjustment Amount(%)');
lineItemNameLabelMap.set('quantity', 'Quantity');
lineItemNameLabelMap.set('extprice', 'Extended Price');
lineItemNameLabelMap.set('linenotes', 'Note');

const statusColorMap: any = {
  FAILURE: 'error',
  INPROGRESS: 'processing',
  SUCCESS: 'success'
};

// eslint-disable-next-line no-unused-vars
export const getJobMetadata = (downloadErrorReport?: (data: any) => any, setFallOutId?: (data: any) => any) => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'jobId',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: jobNameLabelMap?.get('jobId'),
      minWidth: 150,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'originalFileName',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('originalFileName'),
      minWidth: 180,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'datasetName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('datasetName'),
      minWidth: 180,
      span: 4
    },
    {
      cellClass: 'cell',
      name: 'version',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('version'),
      span: 4
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: jobNameLabelMap?.get('status'),
      minWidth: 200,
      span: 12,
      cellRenderer: (record: any) => <Tag color={statusColorMap?.[record.data?.status]}>{record.data?.status}</Tag>
    },
    ...(downloadErrorReport
      ? [
          {
            cellClass: 'cell',
            name: 'action',
            type: FieldDataTypes.text,
            hide: false,
            isEditable: true,
            isViewable: true,
            label: jobNameLabelMap?.get('action'),
            span: 12,
            minWidth: 90,
            cellRenderer: (record: any) => (
              <>
                {record?.data?.failureCount === 0 && (
                  <Tooltip color="black" title="Success">
                    <Button
                      icon={
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">
                          <path
                            d="M8.87316 11.9895C8.88819 12.0087 8.9074 12.0243 8.92933 12.035C8.95126 12.0456 8.97533 12.0512 8.99972 12.0512C9.02411 12.0512 9.04819 12.0456 9.07011 12.035C9.09204 12.0243 9.11125 12.0087 9.12628 11.9895L11.3763 9.14289C11.4587 9.03842 11.3843 8.88373 11.2497 8.88373H9.76111V2.08552C9.76111 1.99713 9.68878 1.9248 9.60039 1.9248H8.39503C8.30664 1.9248 8.23432 1.99713 8.23432 2.08552V8.88172H6.74972C6.61512 8.88172 6.54079 9.03641 6.62316 9.14088L8.87316 11.9895ZM16.3524 11.2864H15.147C15.0587 11.2864 14.9863 11.3587 14.9863 11.4471V14.5409H3.01311V11.4471C3.01311 11.3587 2.94079 11.2864 2.8524 11.2864H1.64704C1.55865 11.2864 1.48633 11.3587 1.48633 11.4471V15.4248C1.48633 15.7804 1.7736 16.0677 2.12919 16.0677H15.8703C16.2258 16.0677 16.5131 15.7804 16.5131 15.4248V11.4471C16.5131 11.3587 16.4408 11.2864 16.3524 11.2864Z"
                            fill="black"
                            fill-opacity="0.88"
                          />
                        </svg>
                      }
                      onClick={() => downloadErrorReport(record.data)}
                    />
                  </Tooltip>
                )}
                {record?.data?.failureCount > 0 && (
                  <>
                    <Tooltip color="black" title="Failure">
                      <Button
                        icon={
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 18 18"
                            fill="none"
                          >
                            <path
                              d="M8.87316 11.9895C8.88819 12.0087 8.9074 12.0243 8.92933 12.035C8.95126 12.0456 8.97533 12.0512 8.99972 12.0512C9.02411 12.0512 9.04819 12.0456 9.07011 12.035C9.09204 12.0243 9.11125 12.0087 9.12628 11.9895L11.3763 9.14289C11.4587 9.03842 11.3843 8.88373 11.2497 8.88373H9.76111V2.08552C9.76111 1.99713 9.68878 1.9248 9.60039 1.9248H8.39503C8.30664 1.9248 8.23432 1.99713 8.23432 2.08552V8.88172H6.74972C6.61512 8.88172 6.54079 9.03641 6.62316 9.14088L8.87316 11.9895ZM16.3524 11.2864H15.147C15.0587 11.2864 14.9863 11.3587 14.9863 11.4471V14.5409H3.01311V11.4471C3.01311 11.3587 2.94079 11.2864 2.8524 11.2864H1.64704C1.55865 11.2864 1.48633 11.3587 1.48633 11.4471V15.4248C1.48633 15.7804 1.7736 16.0677 2.12919 16.0677H15.8703C16.2258 16.0677 16.5131 15.7804 16.5131 15.4248V11.4471C16.5131 11.3587 16.4408 11.2864 16.3524 11.2864Z"
                              fill="black"
                              fill-opacity="0.88"
                            />
                          </svg>
                        }
                        onClick={() => downloadErrorReport(record.data)}
                      />
                    </Tooltip>
                  </>
                )}
                {record?.data?.status?.toLowerCase() === 'failure' && (
                  <>
                    &nbsp;&nbsp;&nbsp;
                    <Tooltip color="black" title="Fall out">
                      <ExclamationCircleFilled
                        style={{ cursor: 'pointer', color: '#e33d7a' }}
                        {...(setFallOutId && { onClick: () => setFallOutId(record.data.id) })}
                      />
                    </Tooltip>
                  </>
                )}
              </>
            )
          }
        ]
      : []),
    {
      cellClass: 'cell',
      name: 'recordStatus',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('recordStatus'),
      span: 12,
      minWidth: 210,
      cellRenderer: (record: any) => (
        <>
          <Tooltip color="black" title="Total">
            <Tag color="default">Total:{record.data?.rowCount}</Tag>&nbsp;
          </Tooltip>
          <Tooltip color="black" title="Success">
            <Tag color="success">#{record.data?.successCount}</Tag> &nbsp;
          </Tooltip>
          <Tooltip color="black" title="Failure">
            <Tag color="error">#{record.data?.failureCount}</Tag>&nbsp;
          </Tooltip>
        </>
      )
    },
    {
      cellClass: 'cell',
      name: 'createdBy',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('createdBy'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdDate',
      type: FieldDataTypes.datetime,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('createdDate'),
      span: 12,
      cellRenderer: (record: any) => convertDateToRenderWithTime(record.data?.createdDate)
    }
  ];
  return cols;
};

export const getJobRecordMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'opportunitynumber_s',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: jobRecordNameLabelMap?.get('opportunitynumber_s'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'rowno',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: jobRecordNameLabelMap?.get('rowno'),
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'quantitycontract_s',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: jobRecordNameLabelMap?.get('quantitycontract_s'),
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'projectname_s',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: jobRecordNameLabelMap?.get('projectname_s'),
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'customermaterialnumber_s',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: jobRecordNameLabelMap?.get('customermaterialnumber_s'),
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'itemquantity_s',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: jobRecordNameLabelMap?.get('itemquantity_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: jobRecordNameLabelMap?.get('status'),
      span: 12
    }
  ];
  return cols;
};

export const getSmartQuoteHeaderMetadata = ({
  accountOptions,
  approversOptions,
  opportunityOptions,
  //pricebookOptions,
  statusOptions
}: any): IMetadata[] => {
  return [
    {
      cellClass: 'cell',
      name: 'headerType',
      type: FieldDataTypes.radio,
      hide: true,
      isEditable: false,
      isViewable: false,
      options: [
        { value: 'fromMaunal', label: 'Create Manually' },
        { value: 'fromOpportunity', label: 'Create From Opportunity' }
      ],
      label: headerNameLabelMap?.get('headerType'),
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'quotenumber',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: true,
      label: headerNameLabelMap?.get('quotenumber'),
      minWidth: 210,
      pinned: 'left',
      span: 18
    },
    {
      cellClass: 'name-cell',
      name: 'name',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('name'),
      minWidth: 210,
      span: 12
    },
    {
      cellClass: 'name-cell',
      name: 'projectname',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: headerNameLabelMap?.get('projectname'),
      minWidth: 210,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountname',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      isRelatedEntity: true,
      rules: [{ required: true }],
      isViewable: true,
      label: headerNameLabelMap?.get('accountname'),
      minWidth: 100,
      pathToObject: RouteNames.Crm.account,
      relatedEntityId: 'accountid',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'accountid',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: false,
      label: headerNameLabelMap?.get('accountid'),
      options: accountOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityname',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: true,
      label: headerNameLabelMap?.get('opportunityname'),
      isRelatedEntity: true,
      pathToObject: RouteNames.Crm.opportunity,
      relatedEntityId: 'opportunityid',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunitynumber',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('opportunitynumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'opportunityid',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      isRelatedEntity: true,
      rules: [{ required: true }],
      isViewable: false,
      label: headerNameLabelMap?.get('opportunityid'),
      minWidth: 100,
      options: opportunityOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    /* {
      cellClass: 'cell',
      name: 'pricebookid',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: false,
      label: headerNameLabelMap?.get('pricebookid'),
      options: pricebookOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'pricebookname',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      isViewable: true,
      isRelatedEntity: true,
      label: headerNameLabelMap?.get('pricebookname'),
      pathToObject: RouteNames.Setup.priceBook,
      relatedEntityId: 'pricebookid',
      span: 12
    }, */
    {
      cellClass: 'cell',
      name: 'qtycontractnumber',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('qtycontractnumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalnetprice',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('totalnetprice'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quoteexpirydate',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('quoteexpirydate'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quoteexpirydays',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('quoteexpirydays'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customerrequestorname',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('customerrequestorname'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customeremail',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      rules: [{ required: false, type: 'email' }],
      isViewable: true,
      label: headerNameLabelMap?.get('customeremail'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customerfax',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('customerfax'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customerphone',
      type: FieldDataTypes.phoneNumber,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('customerphone'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customermarketreference',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('customermarketreference'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customerlegalentityname',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('customerlegalentityname'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdby',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('createdby'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createddate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      isViewableOnModal: true,
      label: headerNameLabelMap?.get('createddate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customeraddressline1',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('customeraddressline1'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customeraddressline2',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('customeraddressline2'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'requestor',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('requestor'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'reqemailaddress',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false, type: 'email' }],
      isViewable: true,
      label: headerNameLabelMap?.get('reqemailaddress'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'issueremail',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false, type: 'email' }],
      isViewable: true,
      label: headerNameLabelMap?.get('issueremail'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'issuerfax',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('issuerfax'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'issuername',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('issuername'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'issuerphone',
      type: FieldDataTypes.phoneNumber,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('issuerphone'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'issuerid',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('issuerid'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'legalentity',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('legalentity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'validity',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('validity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isActive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      // rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('isActive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.picklist,
      hide: false,
      isEditable: true,
      isRelatedEntity: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('status'),
      minWidth: 100,
      options: statusOptions,
      optionsKeyField: 'selectValue',
      optionsNameField: 'displayName',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isselfapprovalrequired',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('isselfapprovalrequired'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'approverid',
      type: FieldDataTypes.picklist,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('approverid'),
      options: approversOptions,
      optionsKeyField: 'id',
      optionsNameField: 'name',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'approveddate',
      type: FieldDataTypes.date,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      isViewableOnModal: true,
      label: headerNameLabelMap?.get('approveddate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'approveremailaddress',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false, type: 'email' }],
      isViewable: true,
      label: headerNameLabelMap?.get('approveremailaddress'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'approvername',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: headerNameLabelMap?.get('approvername'),
      span: 12
    }
  ];
};

export const getSmartQuoteLineItemsMetadata = (): IMetadata[] => {
  return [
    {
      cellClass: 'name-cell',
      name: 'linenumber',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: false,
      label: lineItemNameLabelMap?.get('linenumber'),
      minWidth: 260,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'custproductcode',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      isViewableOnModal: true,
      label: lineItemNameLabelMap?.get('custproductcode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'productcode',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      isViewableOnModal: true,
      label: lineItemNameLabelMap?.get('productcode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'sitecode',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: lineItemNameLabelMap?.get('sitecode'),
      minWidth: 100,
      span: 12
    },
    {
      cellClass: 'cell web-cell',
      name: 'productdescription',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: lineItemNameLabelMap?.get('productdescription'),
      minWidth: 120,
      span: 12
    },
    {
      cellClass: 'cell web-cell',
      name: 'unitprice',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      isViewableOnModal: true,
      label: lineItemNameLabelMap?.get('unitprice'),
      minWidth: 120,
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'adjamount',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: lineItemNameLabelMap?.get('adjamount'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quantity',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: lineItemNameLabelMap?.get('quantity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'extprice',
      type: FieldDataTypes.inputNumber,
      hide: true,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: lineItemNameLabelMap?.get('extprice'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'linenotes',
      type: FieldDataTypes.input,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: true,
      label: lineItemNameLabelMap?.get('linenotes'),
      span: 12
    }
  ];
};

const noteNameLabelMap = new Map();
noteNameLabelMap.set('title', 'Title');
noteNameLabelMap.set('body', 'Body');

export const getNoteMetadata = () => {
  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'title',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: noteNameLabelMap?.get('title'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'body',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      rules: [{ required: true }],
      label: noteNameLabelMap?.get('body'),
      span: 12
    }
  ];
  return cols;
};

export const getApprovalFormMetaData = (): IMetadata[] => {
  return [
    {
      cellClass: 'cell',
      name: 'isApproved?',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: true,
      rules: [{ required: false }],
      isViewable: false,
      label: headerNameLabelMap?.get('Appove'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'remarks',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: false,
      label: 'Remarks',
      span: 12
    }
  ];
};

const jobFallOutLabelMap = new Map();
jobFallOutLabelMap.set('code', 'Code');
jobFallOutLabelMap.set('errorMessage', 'Error Message');
jobFallOutLabelMap.set('columnIndex', 'Column Index');
jobFallOutLabelMap.set('rowIndex', 'Row Index');
jobFallOutLabelMap.set('fieldName', 'Field Name');

export const getJobFallOutColumns = (): IMetadata[] => {
  return [
    {
      cellClass: 'cell',
      name: 'code',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: jobFallOutLabelMap?.get('code'),
      minWidth: 50,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'fieldName',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: jobFallOutLabelMap?.get('fieldName'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'rowIndex',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: jobFallOutLabelMap?.get('rowIndex'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'columnIndex',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      label: jobFallOutLabelMap?.get('columnIndex'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'errorMessage',
      type: FieldDataTypes.input,
      hide: false,
      isEditable: false,
      rules: [{ required: false }],
      isViewable: true,
      minWidth: 300,
      label: jobFallOutLabelMap?.get('errorMessage'),
      span: 12
    }
  ];
};
