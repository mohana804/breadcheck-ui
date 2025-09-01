export type Wallet = {
  id: string;
  isActive: boolean;
  status: string;
  createdDate: Date;
  lastModifiedBy: string;
  lastModifiedDate: Date;
  uomId: string;
  uomName: string;
  accountId: string;
  activationDate: Date;
  expirationDate: Date;
  expirationLogic: string;
  carryOver: boolean;
  balance: number;
  topupAllowed: boolean;
};

export type WalletTransaction = {
  id: string;
  status: string;
  isActive: true;
  createdDate: Date;
  lastModifiedBy: string;
  lastModifiedDate: Date;
  walletId: string;
  billingScheduleId: string;
  uomId: string;
  transactionType: string;
  consumedUOM: number;
  balanceAfter: number;
  transactionDate: Date;
};
