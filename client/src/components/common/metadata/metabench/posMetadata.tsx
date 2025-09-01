import { FieldDataTypes } from '@/constants/app';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

export const getPOSJobMetadata = ({ entityDef }: any) => {
  const jobNameLabelMap = getFieldNameToLabelMap(entityDef);
  console.log(jobNameLabelMap, entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'nokiamaterialcode_s',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: jobNameLabelMap?.get('nokiamaterialcode_s'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'endusername_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('endusername_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellername_s',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellername_s'),
      span: 4
    },
    {
      cellClass: 'cell',
      name: 'shiptoresellername_s',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: jobNameLabelMap?.get('shiptoresellername_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'reportingdistributorname_s',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('reportingdistributorname_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoinvoicedate_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoinvoicedate_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellercity_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellercity_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellercountry_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellercountry_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellerstreetaddress_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellerstreetaddress_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellerpostalcode_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellerpostalcode_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorinvoicedate_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorinvoicedate_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorinvoicenumber_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorinvoicenumber_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributororderno_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributororderno_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorsresellerid_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorsresellerid_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'endusercity_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('endusercity_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'endusercountry_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('endusercountry_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'nokiamaterialcodedescription_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('nokiamaterialcodedescription_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quantitysold_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('quantitysold_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'nokiaserialno_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('nokiaserialno_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorunitcost_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorunitcost_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributornetunitcost_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributornetunitcost_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorclaim_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorclaim_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'claimid_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('claimid_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'currency_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('currency_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorclaim_s',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorclaim_s'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('status'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdby',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('createdby'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createddate',
      type: FieldDataTypes.datetime,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('createddate'),
      span: 12
    }
  ];
  return cols;
};

export const getPOSSalesMetadata = ({ entityDef }: any) => {
  const jobNameLabelMap = getFieldNameToLabelMap(entityDef);
  console.log(jobNameLabelMap, entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'uniquereferenceno',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('uniquereferenceno'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'name',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('name'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.textArea,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'status',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('status'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'reportingdistributorid',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('reportingdistributorid'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'reportingdistributorname',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('reportingdistributorname'),
      span: 4
    },
    {
      cellClass: 'cell',
      name: 'distributororderno',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      rules: [{ required: true }],
      isViewable: true,
      label: jobNameLabelMap?.get('distributororderno'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorinvoicedate',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorinvoicedate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorinvoicenumber',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorinvoicenumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorsresellerid',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorsresellerid'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellername',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellername'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellerstreetaddress',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellerstreetaddress'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellercity',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellercity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellerstateprovince',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellerstateprovince'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellerpostalcode',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellerpostalcode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoresellercountry',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoresellercountry'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'shiptoresellername',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('shiptoresellername'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'shiptoresellerstreetaddress',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('shiptoresellerstreetaddress'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'shiptoresellercity',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('shiptoresellercity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'shiptoresellerstateprovince',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('shiptoresellerstateprovince'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'shiptoresellerpostalcode',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('shiptoresellerpostalcode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'shiptoresellercountry',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('shiptoresellercountry'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'shiptoshippingdate',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('shiptoshippingdate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billtoinvoicedate',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billtoinvoicedate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'endusername',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('endusername'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'enduserstreetaddress',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('enduserstreetaddress'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'endusercity',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('endusercity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'enduserstateprovince',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('enduserstateprovince'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'enduserpostalcode',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('enduserpostalcode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'endusercountry',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('endusercountry'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'enduseractivitysector',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('enduseractivitysector'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'nokiamaterialcode',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('nokiamaterialcode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'nokiamaterialcodedescription',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('nokiamaterialcodedescription'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'quantitysold',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('quantitysold'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'nokiaserialno',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('nokiaserialno'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorunitcost',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorunitcost'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributornetunitcost',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributornetunitcost'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'distributorclaim',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('distributorclaim'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'claimid',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('claimid'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'currency',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('currency'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isactive',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('isactive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'islatest',
      type: FieldDataTypes.checkbox,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('islatest'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ownername',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('ownername'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tenantid',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('tenantid'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createdby',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('createdby'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'createddate',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('createddate'),
      span: 12
    }
  ];
  return cols;
};
