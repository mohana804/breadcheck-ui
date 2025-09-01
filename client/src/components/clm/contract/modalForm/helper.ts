// Define TypeScript interfaces for type safety
export interface ContractPayload {
  accountId?: string;
  accountName?: string;
  companySignedById?: string;
  companySignedByName?: string;
  opportunityId?: string;
  opportunityName?: string;
  quoteId?: string;
  quoteName?: string;
  parentContractId?: string;
  parentContractName?: string;
  primaryContractId?: string;
  primaryContractName?: string;
  [key: string]: any; // Allow additional dynamic fields
}

export interface Entity {
  id?: string;
  name?: string;
}

export const addNameById = (
  payload: Record<string, any>,
  idKey: string,
  nameKey: string,
  source: Array<{ id?: string; name?: string }> = []
) => {
  if (payload?.[idKey]) {
    const match = source.find((item) => item?.id === payload[idKey]);
    payload[nameKey] = match?.name ?? '';
  }
};
