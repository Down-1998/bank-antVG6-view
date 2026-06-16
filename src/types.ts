export type EnterpriseStatus = 'target' | 'internal' | 'pending' | 'external';

export interface EnterpriseOption {
  id: string;
  name: string;
  customerNo: string;
  manager: string;
  segment: string;
  tag: string;
}

export interface EnterpriseBasicInfo {
  industryType: string;
  registeredCapital: string;
  establishedAt: string;
  legalRepresentative: string;
  contactName: string;
  contactPhone: string;
  address: string;
  isCustomer: boolean;
  customerLevel: string;
  riskLevel: string;
}

export interface EnterpriseTransactionStats {
  tradeCount: number;
  tradeAmount: number;
  inflowCount: number;
  inflowAmount: number;
  outflowCount: number;
  outflowAmount: number;
  avgTradeAmount: number;
  monthlyTrend: number[];
  amountDistribution: Array<{
    label: string;
    value: number;
  }>;
}

export interface EnterpriseDetail {
  basicInfo: EnterpriseBasicInfo;
  transactionStats: EnterpriseTransactionStats;
  opportunity: {
    title: string;
    description: string;
    tags: string[];
  };
}

export interface EnterpriseNode extends EnterpriseOption {
  status: EnterpriseStatus;
  relation: string;
  amount: number;
  detail: EnterpriseDetail;
}

export interface EnterpriseProfile {
  paymentAmount: number;
  receiptAmount: number;
  paymentCount: number;
  receiptCount: number;
  internalCustomers: number;
  externalCustomers: number;
  monthlyTrend: number[];
  monthlySnapshot: {
    paymentAmount: number;
    receiptAmount: number;
    paymentCount: number;
    receiptCount: number;
    internalCustomers: number;
    externalCustomers: number;
  };
  categoryShare: Array<{
    name: string;
    value: number;
  }>;
}

export interface EnterpriseGraphData {
  center: EnterpriseNode;
  upstream: EnterpriseNode[];
  downstream: EnterpriseNode[];
  profile: EnterpriseProfile;
}
