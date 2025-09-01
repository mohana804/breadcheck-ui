/* eslint-disable */
export enum Mode {
  Create = 'create',
  Edit = 'edit',
  Delete = 'delete',
  View = 'View',
  MassUpdate = 'mass_update',
  Custom = 'custom',
  Clone = 'clone'
}
/* eslint-enable */

export type AccountModalType =
  | 'create_account'
  | 'edit_account'
  | 'create_address'
  | 'edit_address'
  | 'edit_contact'
  | 'create_contact'
  | 'edit_note'
  | 'create_note'
  | 'edit_opportunity'
  | 'create_opportunity'
  | 'edit_legalEntity'
  | 'create_legalEntity'
  | 'delete_account'
  | 'delete_address'
  | 'delete_contact'
  | 'delete_note'
  | 'delete_opportunity'
  | 'delete_legalEntity'
  | null;

export type ContractModalType =
  | 'create_contract'
  | 'edit_contract'
  | 'delete_contract'
  | 'create_msa'
  | 'edit_msa'
  | 'delete_msa'
  | 'create_tc'
  | 'edit_tc'
  | 'delete_tc'
  | null;

export type LeadModalType = 'create_lead' | 'edit_lead' | 'delete_lead' | null;
