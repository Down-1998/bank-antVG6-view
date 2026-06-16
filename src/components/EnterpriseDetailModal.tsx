import { Card, Col, Descriptions, Modal, Row, Space, Statistic, Tag, Typography } from 'antd';
import type { EnterpriseNode } from '../types';

const { Title, Text, Paragraph } = Typography;

interface EnterpriseDetailModalProps {
  open: boolean;
  enterprise?: EnterpriseNode;
  onClose: () => void;
}

function toMoney(value: number) {
  return `${value.toFixed(1)} 万元`;
}

export function EnterpriseDetailModal({ open, enterprise, onClose }: EnterpriseDetailModalProps) {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={920}
      centered
      destroyOnClose
      className="enterprise-detail-modal"
      title={null}
    >
      {enterprise ? (
        <div className="enterprise-detail">
          <div className="enterprise-detail__header">
            <div>
              <Title level={4} className="enterprise-detail__title">
                企业交易统计
              </Title>
              <Space wrap size={8}>
                <Tag color="blue">{enterprise.name}</Tag>
                <Tag color="red">{enterprise.tag}</Tag>
                <Tag color="gold">{enterprise.relation}</Tag>
              </Space>
            </div>
            <Text className="enterprise-detail__sub">客户号：{enterprise.customerNo}</Text>
          </div>

          <Card className="enterprise-detail__card" bordered={false}>
            <div className="enterprise-detail__section-title">企业基础信息</div>
            <Descriptions column={2} size="small" colon={false} className="enterprise-detail__descriptions">
              <Descriptions.Item label="行业类型">{enterprise.detail.basicInfo.industryType}</Descriptions.Item>
              <Descriptions.Item label="注册资本">{enterprise.detail.basicInfo.registeredCapital}</Descriptions.Item>
              <Descriptions.Item label="成立时间">{enterprise.detail.basicInfo.establishedAt}</Descriptions.Item>
              <Descriptions.Item label="法定代表人">{enterprise.detail.basicInfo.legalRepresentative}</Descriptions.Item>
              <Descriptions.Item label="联系人">{enterprise.detail.basicInfo.contactName}</Descriptions.Item>
              <Descriptions.Item label="联系电话">{enterprise.detail.basicInfo.contactPhone}</Descriptions.Item>
              <Descriptions.Item label="联系地址" span={2}>
                {enterprise.detail.basicInfo.address}
              </Descriptions.Item>
              <Descriptions.Item label="是否我行客户">
                <Tag color={enterprise.detail.basicInfo.isCustomer ? 'green' : 'default'}>
                  {enterprise.detail.basicInfo.isCustomer ? '是' : '否'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="客户等级">{enterprise.detail.basicInfo.customerLevel}</Descriptions.Item>
              <Descriptions.Item label="风险等级">{enterprise.detail.basicInfo.riskLevel}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Row gutter={[16, 16]} className="enterprise-detail__stats-grid">
            <Col xs={24} md={8}>
              <Card bordered={false} className="detail-stat detail-stat--primary">
                <Statistic title="交易频次" value={enterprise.detail.transactionStats.tradeCount} suffix="笔" />
                <Paragraph className="detail-stat__hint">近12个月累计</Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card bordered={false} className="detail-stat detail-stat--blue">
                <Statistic title="交易金额" value={enterprise.detail.transactionStats.tradeAmount} suffix="万元" />
                <Paragraph className="detail-stat__hint">
                  平均单笔 {enterprise.detail.transactionStats.avgTradeAmount.toFixed(2)} 万元
                </Paragraph>
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card bordered={false} className="detail-stat detail-stat--green">
                <Statistic title="收支概览" value={enterprise.detail.transactionStats.inflowAmount} suffix="万元" />
                <Paragraph className="detail-stat__hint">
                  流入 {enterprise.detail.transactionStats.inflowCount} 笔，流出 {enterprise.detail.transactionStats.outflowCount} 笔
                </Paragraph>
              </Card>
            </Col>
          </Row>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={14}>
              <Card bordered={false} className="enterprise-detail__card">
                <div className="enterprise-detail__section-title">交易统计数据</div>
                <div className="detail-metrics">
                  <div className="detail-metrics__item">
                    <span>流入金额</span>
                    <strong>{toMoney(enterprise.detail.transactionStats.inflowAmount)}</strong>
                  </div>
                  <div className="detail-metrics__item">
                    <span>流出金额</span>
                    <strong>{toMoney(enterprise.detail.transactionStats.outflowAmount)}</strong>
                  </div>
                  <div className="detail-metrics__item">
                    <span>交易笔数</span>
                    <strong>{enterprise.detail.transactionStats.tradeCount} 笔</strong>
                  </div>
                  <div className="detail-metrics__item">
                    <span>平均单笔</span>
                    <strong>{enterprise.detail.transactionStats.avgTradeAmount.toFixed(2)} 万元</strong>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} lg={10}>
              <Card bordered={false} className="enterprise-detail__card opportunity-card">
                <div className="enterprise-detail__section-title">{enterprise.detail.opportunity.title}</div>
                <Paragraph className="opportunity-card__desc">{enterprise.detail.opportunity.description}</Paragraph>
                <Space wrap size={8}>
                  {enterprise.detail.opportunity.tags.map((tag) => (
                    <Tag key={tag} color="orange">
                      {tag}
                    </Tag>
                  ))}
                </Space>
              </Card>
            </Col>
          </Row>
        </div>
      ) : null}
    </Modal>
  );
}
