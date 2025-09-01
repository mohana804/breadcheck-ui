import { FieldDataTypes } from '@/constants/app';
import { getFieldNameToLabelMap } from '@/helpers/common/entity';
import { IMetadata } from '@/types/common';

/* const jobNameLabelMap = new Map();
jobNameLabelMap.set('customername', 'Customer Name');
jobNameLabelMap.set('endcustomername', 'End Customer Name');
jobNameLabelMap.set('createdby', 'Created By');
jobNameLabelMap.set('createddate', 'Created Date');
jobNameLabelMap.set('cpo', 'CPO');
jobNameLabelMap.set('cpoline', 'CPO Line');
jobNameLabelMap.set('qtcso', 'QTC SO');
jobNameLabelMap.set('material', 'Material');
jobNameLabelMap.set('materialdescription', 'Material Description'); */

export const getShipmentTrackerJobMetadata = ({ entityDef }: any) => {
  const jobNameLabelMap = getFieldNameToLabelMap(entityDef);

  const cols: IMetadata[] = [
    {
      cellClass: 'name-cell',
      name: 'customername',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: jobNameLabelMap?.get('customername'),
      minWidth: 210,
      pinned: 'left',
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'endcustomername',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('endcustomername'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'cpo',
      type: FieldDataTypes.inputNumber,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('cpo'),
      span: 4
    },
    {
      cellClass: 'cell',
      name: 'cpoline',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      rules: [{ required: true }],
      isViewable: true,
      label: jobNameLabelMap?.get('cpoline'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'qtcso',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('qtcso'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'material',
      type: FieldDataTypes.text,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('material'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'materialdescription',
      type: FieldDataTypes.textArea,
      hide: false,
      isEditable: true,
      isViewable: true,
      label: jobNameLabelMap?.get('materialdescription'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'soqty',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('soqty'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'cporeceiveddate',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('cporeceiveddate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'socreated',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('socreated'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'estshipdate',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('estshipdate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'feasibledate',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('feasibledate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'nancydate',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('nancydate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso1odtracking',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso1odtracking'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso1odscac',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso1odscac'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'whlscrcvdqty',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('whlscrcvdqty'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'intransitqty',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('intransitqty'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'pull',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('pull'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'wod',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('wod'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'intangible',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('intangible'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalpgiqty',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('totalpgiqty'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'deliveryblock',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('deliveryblock'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'bpiso1',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('bpiso1'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'bpiso1item',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('bpiso1item'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso1od',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso1od'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso1odcreate',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso1odcreate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso1odqty',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso1odqty'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso1odactualgi',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso1odactualgi'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso2',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso2'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso2line',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso2line'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso2od',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso2od'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso2odqty',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso2odqty'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso2odactualgi',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso2odactualgi'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'hawb',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('hawb'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso2lsp',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso2lsp'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'linevalue',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('linevalue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'iso1od',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('iso1od'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'qtcsovalue',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('qtcsovalue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'outstandingrevenue',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('outstandingrevenue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'delivered',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('delivered'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'plant',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('plant'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'projectmanager',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('projectmanager'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ordermanager',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('ordermanager'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'csm',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('csm'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'spec',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('spec'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'street',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('street'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'city',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('city'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'state',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('state'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'eta',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('eta'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'commissiongrp',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('commissiongrp'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'bu',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('bu'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'custpoline',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('custpoline'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'countbilldoc',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('countbilldoc'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'lastbilldoc',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('lastbilldoc'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'lastbilldate',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('lastbilldate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billqty',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billqty'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billvalue',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billvalue'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'billvaluecurrqtr',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('billvaluecurrqtr'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'pcd',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('pcd'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'itembb',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('itembb'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'sobb',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('sobb'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customergroup',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('customergroup'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'pm',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('pm'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'businessdivision2',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('businessdivision2'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'businessdivisioncode',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('businessdivisioncode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'salesorder',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('salesorder'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customerponumber',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('customerponumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'salesorderbp',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('salesorderbp'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'specitem',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('specitem'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'customeritemnumber',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('customeritemnumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'materialcodetrim',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('materialcodetrim'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'specitemqty',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('specitemqty'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'openitemqty',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('openitemqty'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'itemamount',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('itemamount'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'totalitemamount',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('totalitemamount'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'podate',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('podate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'orderbookeddate',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('orderbookeddate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'crd',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('crd'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'promiseshipdate',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('promiseshipdate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'promisedateweek',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('promisedateweek'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'crdweek',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('crdweek'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contractdate',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('contractdate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'streetaddress',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('streetaddress'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'shiptocity',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('shiptocity'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'shiptostate',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('shiptostate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'zipcode',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('zipcode'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'purchaseordernumber',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('purchaseordernumber'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'contract',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('contract'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'salesinternalcomments',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('salesinternalcomments'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'street3',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('street3'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'businessunit3',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('businessunit3'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'isactive',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('isactive'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'islatest',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('islatest'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'lastmodifieddate',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('lastmodifieddate'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'description',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('description'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'lastmodifiedby',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('lastmodifiedby'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'name',
      type: FieldDataTypes.datetime,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('name'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'ownerid',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('ownerid'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'qwextid',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('qwextid'),
      span: 12
    },
    {
      cellClass: 'cell',
      name: 'tags',
      type: FieldDataTypes.text,
      hide: true,
      isEditable: false,
      isViewable: true,
      label: jobNameLabelMap?.get('tags'),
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
