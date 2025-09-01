export type ConsumptionRule = {
  id: string;
  model: string;
  uomId: string;
  price: number;
  totalCredit: number;
  currencyId: string;
  validFrom: number;
  validTo: number;
  isActive: boolean;
};
