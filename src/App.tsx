import { useEffect, useMemo, useState } from 'react';
import {
  AutoComplete,
  Button,
  Card,
  Col,
  ConfigProvider,
  Flex,
  Input,
  Row,
  Space,
  Statistic,
  Tag,
  Typography,
  Upload,
  message,
} from 'antd';
import { InboxOutlined, SearchOutlined, UploadOutlined } from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd';
import { EnterpriseDetailModal } from './components/EnterpriseDetailModal';
import { GraphLegend } from './components/GraphLegend';
import { RelationshipGraph } from './components/RelationshipGraph';
import { StatCharts } from './components/StatCharts';
import { enterpriseOptions, getEnterpriseGraphData, suggestionOptions } from './mockData';
import type { EnterpriseNode } from './types';

const { Title, Paragraph, Text } = Typography;
const { Dragger } = Upload;

const periodOptions = [
  { key: 'month', label: '当月' },
  { key: 'year', label: '本年度' },
] as const;

type PeriodType = (typeof periodOptions)[number]['key'];

function formatEnterpriseLabel(name: string, customerNo: string) {
  return `${name}：${customerNo}`;
}

function App() {
  const [messageApi, contextHolder] = message.useMessage();
  const [query, setQuery] = useState('ABC科技有限公司');
  const [selectedId, setSelectedId] = useState('abc');
  const [period, setPeriod] = useState<PeriodType>('month');
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailEnterprise, setDetailEnterprise] = useState<EnterpriseNode | undefined>();

  const currentData = useMemo(() => getEnterpriseGraphData(selectedId), [selectedId]);
  const currentEnterprise = useMemo(
    () => enterpriseOptions.find((item) => item.id === selectedId) ?? enterpriseOptions[0],
    [selectedId],
  );

  useEffect(() => {
    setQuery(currentEnterprise.name);
  }, [currentEnterprise]);

  useEffect(() => {
    return () => {
      fileList.forEach((file) => {
        if (file.url) {
          URL.revokeObjectURL(file.url);
        }
      });
    };
  }, [fileList]);

  const autoOptions = useMemo(() => {
    const keyword = query.trim();

    return enterpriseOptions
      .filter((item) => {
        if (!keyword) {
          return true;
        }

        return item.name.includes(keyword) || item.customerNo.includes(keyword);
      })
      .map((item) => ({
        value: formatEnterpriseLabel(item.name, item.customerNo),
        label: (
          <div className="enterprise-option">
            <span>{formatEnterpriseLabel(item.name, item.customerNo)}</span>
            <Tag color="blue">{item.tag}</Tag>
          </div>
        ),
      }));
  }, [query]);

  const summary = useMemo(() => {
    if (period === 'month') {
      return currentData.profile.monthlySnapshot;
    }

    return {
      paymentAmount: currentData.profile.paymentAmount,
      receiptAmount: currentData.profile.receiptAmount,
      paymentCount: currentData.profile.paymentCount,
      receiptCount: currentData.profile.receiptCount,
      internalCustomers: currentData.profile.internalCustomers,
      externalCustomers: currentData.profile.externalCustomers,
    };
  }, [currentData.profile, period]);

  const statItems = useMemo(
    () => [
      { label: '付款总金额', value: summary.paymentAmount, unit: '万元', color: '#ff4d4f' },
      { label: '收款总金额', value: summary.receiptAmount, unit: '万元', color: '#52c41a' },
      { label: '付款笔数', value: summary.paymentCount, unit: '笔', color: '#ff4d4f' },
      { label: '收款笔数', value: summary.receiptCount, unit: '笔', color: '#52c41a' },
      { label: '行内客户', value: summary.internalCustomers, unit: '家', color: '#1677ff' },
      { label: '行外客户', value: summary.externalCustomers, unit: '家', color: '#faad14' },
    ],
    [summary],
  );

  const applySelectedEnterprise = (displayValue: string) => {
    const matched = enterpriseOptions.find(
      (item) => formatEnterpriseLabel(item.name, item.customerNo) === displayValue || item.name === displayValue,
    );

    if (matched) {
      setSelectedId(matched.id);
      setQuery(matched.name);
    } else {
      setQuery(displayValue);
    }
  };

  const uploadProps: UploadProps = {
    multiple: false,
    accept: 'image/*',
    fileList,
    beforeUpload: (file) => {
      setFileList((prev) => {
        prev.forEach((item) => {
          if (item.url) {
            URL.revokeObjectURL(item.url);
          }
        });

        return [
          {
            uid: file.uid,
            name: file.name,
            status: 'done',
            url: URL.createObjectURL(file),
            originFileObj: file,
          },
        ];
      });

      messageApi.success(`已上传图片：${file.name}`);
      return false;
    },
    onRemove: (file) => {
      if (file.url) {
        URL.revokeObjectURL(file.url);
      }
      setFileList([]);
      messageApi.info('已移除上传图片');
    },
  };

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 16,
          fontFamily: "'PingFang SC', 'Microsoft YaHei', sans-serif",
        },
      }}
    >
      {contextHolder}
      <div className="page-shell">
        <div className="page-backdrop page-backdrop--left" />
        <div className="page-backdrop page-backdrop--right" />

        <header className="hero-card">
          <div className="hero-card__head">
            <Title level={2}>企业资金地图</Title>
            <Paragraph>
              基于企业检索、图片上传和上下游关系分析，快速洞察客户链路、资金流向和潜在拓客机会。
            </Paragraph>
          </div>

          <Row gutter={[24, 24]} align="middle">
            <Col xs={24} lg={15}>
              <Space direction="vertical" size={18} className="full-width">
                <AutoComplete
                  className="enterprise-search"
                  options={autoOptions}
                  value={query}
                  onSearch={setQuery}
                  onChange={applySelectedEnterprise}
                  onSelect={applySelectedEnterprise}
                  placeholder="请输入企业名称或客户号"
                >
                  <Input
                    size="large"
                    prefix={<SearchOutlined />}
                    className="enterprise-search__input"
                    placeholder="请输入企业名称或客户号"
                  />
                </AutoComplete>

                <div>
                  <Text className="section-caption">可能要搜索的企业：</Text>
                  <Flex gap={12} wrap="wrap" className="suggestion-list">
                    {suggestionOptions.map((item) => (
                      <Button
                        key={item.id}
                        className={item.id === selectedId ? 'suggestion-chip suggestion-chip--active' : 'suggestion-chip'}
                        onClick={() => {
                          setSelectedId(item.id);
                          setQuery(item.name);
                        }}
                      >
                        {item.name}
                      </Button>
                    ))}
                  </Flex>
                </div>
              </Space>
            </Col>

            <Col xs={24} lg={9}>
              <Card className="upload-card" bordered={false}>
                <Space direction="vertical" size={14} className="full-width">
                  <div>
                    <Text className="upload-card__title">上传辅助材料</Text>
                    <Paragraph className="upload-card__desc">
                      支持上传企业关联图、授信资料或客户截图，便于客户经理快速比对信息。
                    </Paragraph>
                  </div>
                  <Dragger {...uploadProps} className="upload-dragger">
                    <p className="ant-upload-drag-icon">
                      <InboxOutlined />
                    </p>
                    <p className="ant-upload-text">点击或拖拽图片到这里上传</p>
                    <p className="ant-upload-hint">支持 PNG / JPG / JPEG，上传后本地预览，不自动提交服务器</p>
                  </Dragger>
                  {fileList[0]?.url ? (
                    <div className="upload-preview">
                      <img src={fileList[0].url} alt={fileList[0].name} />
                      <Button
                        icon={<UploadOutlined />}
                        onClick={() => messageApi.info('当前演示为本地上传预览，可继续接入后端上传接口')}
                      >
                        查看上传说明
                      </Button>
                    </div>
                  ) : null}
                </Space>
              </Card>
            </Col>
          </Row>
        </header>

        <div className="period-switch">
          {periodOptions.map((item) => (
            <Button
              key={item.key}
              type={period === item.key ? 'primary' : 'default'}
              className="period-switch__btn"
              onClick={() => setPeriod(item.key)}
            >
              {item.label}
            </Button>
          ))}
        </div>

        <section className="content-grid">
          <div className="graph-panel">
            <GraphLegend />
            <RelationshipGraph
              data={currentData}
              onNodeClick={(node) => {
                setSelectedId(node.id);
                setQuery(node.name);
                setDetailEnterprise(node);
                setDetailOpen(true);
              }}
            />
          </div>

          <aside className="side-panel">
            <Card className="stat-panel" bordered={false}>
              <div className="stat-panel__header">
                <span>企业统计信息</span>
                <span className="stat-panel__caret">{period === 'month' ? '月度视图' : '年度视图'}</span>
              </div>
              <Space direction="vertical" size={4} className="full-width">
                {statItems.map((item) => (
                  <div className="stat-panel__row" key={item.label}>
                    <span>{item.label}</span>
                    <span style={{ color: item.color }}>
                      {item.value}
                      {item.unit}
                    </span>
                  </div>
                ))}
              </Space>
            </Card>

            <Row gutter={[14, 14]}>
              {statItems.slice(0, 4).map((item) => (
                <Col span={12} key={item.label}>
                  <Card className="metric-card" bordered={false}>
                    <Statistic title={item.label} value={item.value} suffix={item.unit} valueStyle={{ color: item.color }} />
                  </Card>
                </Col>
              ))}
            </Row>
          </aside>
        </section>

        <StatCharts profile={currentData.profile} periodLabel={period === 'month' ? '近12个月' : '年度累计'} />

        <EnterpriseDetailModal
          open={detailOpen}
          enterprise={detailEnterprise}
          onClose={() => {
            setDetailOpen(false);
          }}
        />
      </div>
    </ConfigProvider>
  );
}

export default App;
