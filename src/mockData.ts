import type { EnterpriseGraphData, EnterpriseNode, EnterpriseOption } from './types';

function buildDetail(options: {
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
  tradeCount: number;
  tradeAmount: number;
  inflowCount: number;
  inflowAmount: number;
  outflowCount: number;
  outflowAmount: number;
  avgTradeAmount: number;
  monthlyTrend: number[];
  amountDistribution: Array<{ label: string; value: number }>;
  opportunity: {
    title: string;
    description: string;
    tags: string[];
  };
}) {
  return {
    basicInfo: {
      industryType: options.industryType,
      registeredCapital: options.registeredCapital,
      establishedAt: options.establishedAt,
      legalRepresentative: options.legalRepresentative,
      contactName: options.contactName,
      contactPhone: options.contactPhone,
      address: options.address,
      isCustomer: options.isCustomer,
      customerLevel: options.customerLevel,
      riskLevel: options.riskLevel,
    },
    transactionStats: {
      tradeCount: options.tradeCount,
      tradeAmount: options.tradeAmount,
      inflowCount: options.inflowCount,
      inflowAmount: options.inflowAmount,
      outflowCount: options.outflowCount,
      outflowAmount: options.outflowAmount,
      avgTradeAmount: options.avgTradeAmount,
      monthlyTrend: options.monthlyTrend,
      amountDistribution: options.amountDistribution,
    },
    opportunity: options.opportunity,
  };
}

function createEnterpriseNode(
  base: EnterpriseOption,
  extra: Omit<EnterpriseNode, keyof EnterpriseOption | 'detail'> & { detail: EnterpriseNode['detail'] },
): EnterpriseNode {
  return {
    ...base,
    ...extra,
  };
}

const baseOptions: EnterpriseOption[] = [
  { id: 'abc', name: 'ABC科技有限公司', customerNo: '368807', manager: '张弘', segment: '高价值户', tag: '行内客户' },
  { id: 'def', name: 'DEF制造集团', customerNo: '368812', manager: '宋岚', segment: '战略客户', tag: '行内客户' },
  { id: 'jkl', name: 'JKL贸易公司', customerNo: '368823', manager: '高宁', segment: '成长客户', tag: '重点培育' },
  { id: 'pqr', name: 'PQR电子科技', customerNo: '368836', manager: '于锋', segment: '高价值户', tag: '供应链核心' },
  { id: 'vwx', name: 'VWX食品集团', customerNo: '368841', manager: '杜欣', segment: '战略客户', tag: '产业链龙头' },
  { id: 'trade', name: '国际贸易集团有限公司', customerNo: '368855', manager: '林乔', segment: '跨境客户', tag: '跨境场景' },
  { id: 'supply', name: '供应链科技股份有限公司', customerNo: '368862', manager: '周衡', segment: '生态合作', tag: '数字平台' },
  { id: 'build', name: '建筑工程有限公司', customerNo: '368877', manager: '钱牧', segment: '成长客户', tag: '项目型客户' },
];

export const enterpriseOptions = baseOptions;
export const suggestionOptions = enterpriseOptions.slice(0, 7);

const abcDetail = buildDetail({
  industryType: '科技行业',
  registeredCapital: '5000万元',
  establishedAt: '2017-03-16',
  legalRepresentative: '张弘',
  contactName: '李经理',
  contactPhone: '138-8888-1234',
  address: '上海市浦东新区张江科技园',
  isCustomer: true,
  customerLevel: '高价值客户',
  riskLevel: '低风险',
  tradeCount: 105,
  tradeAmount: 791.7,
  inflowCount: 147,
  inflowAmount: 1181.3,
  outflowCount: 105,
  outflowAmount: 791.7,
  avgTradeAmount: 7.54,
  monthlyTrend: [66, 72, 69, 88, 90, 97, 102, 115, 123, 131, 149, 158],
  amountDistribution: [
    { label: '0-10万', value: 16 },
    { label: '10-50万', value: 34 },
    { label: '50-100万', value: 28 },
    { label: '100万以上', value: 22 },
  ],
  opportunity: {
    title: '业务机会',
    description: '企业交易活跃、上下游结构完整，适合推进现金管理、供应链融资和代发代扣场景。',
    tags: ['现金管理', '供应链金融', '代发工资', '跨境结算'],
  },
});

const defDetail = buildDetail({
  industryType: '智能制造',
  registeredCapital: '8000万元',
  establishedAt: '2015-09-28',
  legalRepresentative: '宋岚',
  contactName: '王经理',
  contactPhone: '139-7777-4321',
  address: '苏州市工业园区制造产业基地',
  isCustomer: true,
  customerLevel: '战略客户',
  riskLevel: '低风险',
  tradeCount: 88,
  tradeAmount: 645.9,
  inflowCount: 136,
  inflowAmount: 932.5,
  outflowCount: 88,
  outflowAmount: 645.9,
  avgTradeAmount: 6.27,
  monthlyTrend: [54, 62, 70, 73, 79, 85, 89, 95, 110, 118, 126, 137],
  amountDistribution: [
    { label: '0-10万', value: 12 },
    { label: '10-50万', value: 25 },
    { label: '50-100万', value: 31 },
    { label: '100万以上', value: 20 },
  ],
  opportunity: {
    title: '业务机会',
    description: '制造业采购和回款节奏稳定，可优先切入票据池、结算专户和设备融资需求。',
    tags: ['票据池', '结算专户', '设备融资'],
  },
});

const genericDetail = (industryType: string, legalRepresentative: string): EnterpriseNode['detail'] =>
  buildDetail({
    industryType,
    registeredCapital: '2000万元',
    establishedAt: '2018-06-01',
    legalRepresentative,
    contactName: '客户经理',
    contactPhone: '138-0000-0000',
    address: '全国多地',
    isCustomer: true,
    customerLevel: '成长客户',
    riskLevel: '低风险',
    tradeCount: 47,
    tradeAmount: 375.1,
    inflowCount: 58,
    inflowAmount: 490.6,
    outflowCount: 47,
    outflowAmount: 375.1,
    avgTradeAmount: 5.31,
    monthlyTrend: [28, 34, 39, 44, 48, 52, 58, 63, 70, 76, 82, 91],
    amountDistribution: [
      { label: '0-10万', value: 24 },
      { label: '10-50万', value: 14 },
      { label: '50-100万', value: 6 },
      { label: '100万以上', value: 3 },
    ],
    opportunity: {
      title: '业务机会',
      description: '建议关注收款归集与上下游联动，具备拓展供应链协同和交易增值服务的可能。',
      tags: ['收款归集', '供应链协同', '交易增值'],
    },
  });

const upstreamNodes = [
  createEnterpriseNode(
    { id: 'xyz', name: 'XYZ供应链公司', customerNo: '368808', manager: '赵六', segment: '价值户', tag: '行内客户' },
    {
      status: 'internal',
      relation: '上游供应',
      amount: 362.6,
      detail: genericDetail('供应链服务', '赵六'),
    },
  ),
  createEnterpriseNode(
    { id: 'stu', name: 'STU元器件厂', customerNo: 'N/A', manager: '新开户潜客', segment: '未开户', tag: '未开户' },
    {
      status: 'pending',
      relation: '原料采购',
      amount: 188.4,
      detail: genericDetail('元器件制造', '新开户潜客'),
    },
  ),
  createEnterpriseNode(
    { id: 'ghi', name: 'GHI物流有限公司', customerNo: '368809', manager: '王力', segment: '高价值户', tag: '行内客户' },
    {
      status: 'internal',
      relation: '仓配服务',
      amount: 240.8,
      detail: genericDetail('物流运输', '王力'),
    },
  ),
  createEnterpriseNode(
    { id: 'ghi11', name: 'GHI111物流有限公司', customerNo: '368809', manager: '王力', segment: '高价值户', tag: '行内客户' },
    {
      status: 'internal',
      relation: '仓配服务',
      amount: 240.8,
      detail: genericDetail('物流运输', '王力'),
    },
  ),
];

const downstreamNodes = [
  createEnterpriseNode(
    { id: 'mno', name: 'MNO进出口有限公司', customerNo: '368810', manager: '李四', segment: '价值户', tag: '行内客户' },
    {
      status: 'external',
      relation: '出口结算',
      amount: 491.7,
      detail: genericDetail('国际贸易', '李四'),
    },
  ),
  createEnterpriseNode(
    { id: 'yza', name: 'YZA农产品公司', customerNo: 'N/A', manager: '新开户潜客', segment: '未开户', tag: '未开户' },
    {
      status: 'pending',
      relation: '终端销售',
      amount: 214.1,
      detail: genericDetail('农产品加工', '新开户潜客'),
    },
  ),
  createEnterpriseNode(
    { id: 'opq', name: 'OPQ零售集团', customerNo: '368811', manager: '张三', segment: '价值户', tag: '行内客户' },
    {
      status: 'external',
      relation: '渠道分销',
      amount: 475.5,
      detail: genericDetail('零售渠道', '张三'),
    },
  ),
  createEnterpriseNode(
    { id: 'opq1', name: 'OPQ1零售集团', customerNo: '368811', manager: '张三', segment: '价值户', tag: '行内客户' },
    {
      status: 'external',
      relation: '渠道分销',
      amount: 475.5,
      detail: genericDetail('零售渠道', '张三'),
    },
  ),
];

export const graphDataMap: Record<string, EnterpriseGraphData> = {
  abc: {
    center: createEnterpriseNode(baseOptions[0], {
      status: 'target',
      relation: '核心企业',
      amount: 1181.3,
      detail: abcDetail,
    }),
    upstream: upstreamNodes,
    downstream: downstreamNodes,
    profile: {
      paymentAmount: 791.7,
      receiptAmount: 1181.3,
      paymentCount: 105,
      receiptCount: 147,
      internalCustomers: 5,
      externalCustomers: 2,
      monthlyTrend: [66, 72, 69, 88, 90, 97, 102, 115, 123, 131, 149, 158],
      monthlySnapshot: {
        paymentAmount: 86.5,
        receiptAmount: 132.4,
        paymentCount: 12,
        receiptCount: 18,
        internalCustomers: 3,
        externalCustomers: 1,
      },
      categoryShare: [
        { name: '货款结算', value: 45 },
        { name: '供应链采购', value: 24 },
        { name: '物流仓储', value: 18 },
        { name: '跨境收付', value: 13 },
      ],
    },
  },
  def: {
    center: createEnterpriseNode(baseOptions[1], {
      status: 'target',
      relation: '制造核心',
      amount: 932.5,
      detail: defDetail,
    }),
    upstream: [
      createEnterpriseNode(
        { id: 'steel', name: '华盛钢材有限公司', customerNo: '366102', manager: '曹骏', segment: '成熟客户', tag: '行内客户' },
        {
          status: 'internal',
          relation: '原材料',
          amount: 286.8,
          detail: genericDetail('钢材贸易', '曹骏'),
        },
      ),
      createEnterpriseNode(
        { id: 'chip', name: '芯联电子器件厂', customerNo: 'N/A', manager: '潜在客户', segment: '未开户', tag: '未开户' },
        {
          status: 'pending',
          relation: '部件采购',
          amount: 166.9,
          detail: genericDetail('电子器件', '潜在客户'),
        },
      ),
    ],
    downstream: [
      createEnterpriseNode(
        { id: 'auto', name: '智行汽车贸易', customerNo: '366231', manager: '尹柯', segment: '渠道客户', tag: '行内客户' },
        {
          status: 'external',
          relation: '经销渠道',
          amount: 328.4,
          detail: genericDetail('汽车贸易', '尹柯'),
        },
      ),
      createEnterpriseNode(
        { id: 'retail', name: '城芯零售平台', customerNo: '366244', manager: '谢蓉', segment: '成长客户', tag: '场景客户' },
        {
          status: 'external',
          relation: '线上零售',
          amount: 150.7,
          detail: genericDetail('零售平台', '谢蓉'),
        },
      ),
    ],
    profile: {
      paymentAmount: 645.9,
      receiptAmount: 932.5,
      paymentCount: 88,
      receiptCount: 136,
      internalCustomers: 4,
      externalCustomers: 3,
      monthlyTrend: [54, 62, 70, 73, 79, 85, 89, 95, 110, 118, 126, 137],
      monthlySnapshot: {
        paymentAmount: 73.1,
        receiptAmount: 108.7,
        paymentCount: 10,
        receiptCount: 16,
        internalCustomers: 2,
        externalCustomers: 2,
      },
      categoryShare: [
        { name: '设备采购', value: 39 },
        { name: '工业配件', value: 21 },
        { name: '产成品销售', value: 27 },
        { name: '售后服务', value: 13 },
      ],
    },
  },
};

export function getEnterpriseGraphData(id: string): EnterpriseGraphData {
  return graphDataMap[id] ?? graphDataMap.abc;
}
