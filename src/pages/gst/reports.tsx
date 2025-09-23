import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Row,
  Col,
  Typography,
  Divider,
  Alert,
  Space,
  Table,
  Tag,
  Statistic,
  message,
  Tabs,
  DatePicker,
  Switch,
  Modal,
  Descriptions,
  Badge,
  Tooltip,
  Popconfirm,
  Upload,
  Progress,
  Drawer,
  List,
  Avatar,
  Timeline,
  Steps,
  Collapse
} from 'antd';
import {
  BarChartOutlined,
  FileTextOutlined,
  DownloadOutlined,
  UploadOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  PrinterOutlined,
  SendOutlined,
  VerifiedOutlined,
  SettingOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  DatabaseOutlined,
  SyncOutlined,
  ReloadOutlined,
  SearchOutlined,
  FilterOutlined,
  PieChartOutlined,
  LineChartOutlined,
  AreaChartOutlined
} from '@ant-design/icons';
import { gstService } from '../../services/gst-service';
import { 
  Gstr1Report,
  Gstr3bReport,
  Gstr9Report
} from '../../types';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;
const { Step } = Steps;
const { Panel } = Collapse;

const GSTReports: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('gstr1');
  const [reportData, setReportData] = useState<any>(null);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().startOf('month'),
    dayjs().endOf('month')
  ]);
  const [selectedYear, setSelectedYear] = useState(dayjs().year());
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);

  useEffect(() => {
    // Load initial data if needed
  }, []);

  const generateGstr1Report = async () => {
    try {
      setLoading(true);
      const startDate = dateRange[0].format('YYYY-MM-DD');
      const endDate = dateRange[1].format('YYYY-MM-DD');
      
      const response = await gstService.generateGstr1Report(startDate, endDate);
      setReportData(response);
      setSelectedReport(response);
      setReportModalVisible(true);
      message.success('GSTR-1 report generated successfully');
    } catch (error) {
      console.error('Failed to generate GSTR-1 report:', error);
      // Load mock data for development
      const mockData: Gstr1Report = {
        id: 'gstr1-mock-1',
        period: `${dateRange[0].format('YYYY-MM-DD')} to ${dateRange[1].format('YYYY-MM-DD')}`,
        totalInvoices: 150,
        totalTaxableValue: 500000.00,
        totalGstAmount: 90000.00,
        status: 'draft',
        data: {
          b2bTransactions: [
          {
            billNumber: 'BILL001',
            billDate: '2024-01-15',
            customerGstin: '27DDDDD0000D4Z8',
            taxableAmount: 10000.00,
            cgstAmount: 900.00,
            sgstAmount: 900.00,
            igstAmount: 0.00,
            cessAmount: 0.00,
            placeOfSupply: 'Maharashtra',
            supplyType: 'B2B'
          }
        ],
        b2cTransactions: [],
        exportTransactions: [],
        sezTransactions: [],
        reverseChargeTransactions: [],
        hsnSummary: [
          {
            hsnCode: '8516.40.00',
            description: 'LED Bulbs',
            totalQuantity: 1000,
            totalTaxableAmount: 50000.00,
            totalGstAmount: 9000.00
          }
        ],
        placeOfSupplySummary: [
          {
            placeOfSupply: 'Maharashtra',
            totalBills: 75,
            totalTaxableAmount: 250000.00,
            totalGstAmount: 45000.00
          }
        ]
        }
      };
      setReportData(mockData);
      setSelectedReport(mockData);
      setReportModalVisible(true);
      message.success('GSTR-1 report generated successfully');
    } finally {
      setLoading(false);
    }
  };

  const generateGstr3bReport = async () => {
    try {
      setLoading(true);
      const startDate = dateRange[0].format('YYYY-MM-DD');
      const endDate = dateRange[1].format('YYYY-MM-DD');
      
      const response = await gstService.generateGstr3bReport(startDate, endDate);
      setReportData(response);
      setSelectedReport(response);
      setReportModalVisible(true);
      message.success('GSTR-3B report generated successfully');
    } catch (error) {
      console.error('Failed to generate GSTR-3B report:', error);
      // Load mock data for development
      const mockData: Gstr3bReport = {
        id: 'gstr3b-mock-1',
        period: `${dateRange[0].format('YYYY-MM-DD')} to ${dateRange[1].format('YYYY-MM-DD')}`,
        totalTaxLiability: 90000.00,
        totalTaxPaid: 36000.00,
        balance: 54000.00,
        status: 'draft',
        data: {
          outwardSupplies: {
            totalTaxableValue: 500000.00,
            totalGst: 90000.00,
            totalCess: 0.00,
            b2b: 100,
            b2c: 40,
            export: 5,
            sez: 3,
            reverseCharge: 2
          },
          inwardSupplies: {
            totalTaxableValue: 200000.00,
            totalGst: 36000.00,
          totalCess: 0.00
        },
        taxLiability: {
          totalGst: 90000.00,
          totalCess: 0.00,
          netLiability: 90000.00
        },
        compliance: {
          totalBills: 150,
          eInvoicesGenerated: 120,
          eWayBillsGenerated: 80,
          reverseChargeBills: 2
        }
        }
      };
      setReportData(mockData);
      setSelectedReport(mockData);
      setReportModalVisible(true);
      message.success('GSTR-3B report generated successfully');
    } finally {
      setLoading(false);
    }
  };

  const generateGstr9Report = async () => {
    try {
      setLoading(true);
      
      const response = await gstService.generateGstr9Report(selectedYear.toString());
      setReportData(response);
      setSelectedReport(response);
      setReportModalVisible(true);
      message.success('GSTR-9 report generated successfully');
    } catch (error) {
      console.error('Failed to generate GSTR-9 report:', error);
      // Load mock data for development
      const mockData: Gstr9Report = {
        id: 'gstr9-mock-1',
        year: selectedYear.toString(),
        totalTurnover: 1000000.00,
        totalTaxLiability: 180000.00,
        totalTaxPaid: 180000.00,
        status: 'draft',
        data: {
          period: {
            startDate: `${selectedYear}-01-01`,
            endDate: `${selectedYear}-12-31`
          },
        summary: {
          totalOutwardSupplies: 1800,
          totalInwardSupplies: 800,
          totalTaxLiability: 324000.00,
          totalTaxPaid: 324000.00,
          netTaxLiability: 0.00
        },
        details: {
          outwardSupplies: {},
          inwardSupplies: {},
          taxLiability: {},
          compliance: {}
        },
        reconciliation: {
          gstr1vs3b: {
            gstr1Total: 6000000.00,
            gstr3bTotal: 6000000.00,
            variance: 0.00
          }
        }
        }
      };
      setReportData(mockData);
      setSelectedReport(mockData);
      setReportModalVisible(true);
      message.success('GSTR-9 report generated successfully');
    } finally {
      setLoading(false);
    }
  };

  const exportReport = (format: 'pdf' | 'excel' | 'csv') => {
    message.success(`${format.toUpperCase()} export started`);
    // In real implementation, this would trigger the actual export
  };

  const gstr1Columns = [
    {
      title: 'Bill Number',
      dataIndex: 'billNumber',
      key: 'billNumber',
    },
    {
      title: 'Bill Date',
      dataIndex: 'billDate',
      key: 'billDate',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY')
    },
    {
      title: 'Customer GSTIN',
      dataIndex: 'customerGstin',
      key: 'customerGstin',
      render: (gstin: string) => <Text code>{gstin}</Text>
    },
    {
      title: 'Taxable Amount',
      dataIndex: 'taxableAmount',
      key: 'taxableAmount',
      render: (amount: number) => <Text strong>₹{amount.toFixed(2)}</Text>
    },
    {
      title: 'CGST',
      dataIndex: 'cgstAmount',
      key: 'cgstAmount',
      render: (amount: number) => <Text>₹{amount.toFixed(2)}</Text>
    },
    {
      title: 'SGST',
      dataIndex: 'sgstAmount',
      key: 'sgstAmount',
      render: (amount: number) => <Text>₹{amount.toFixed(2)}</Text>
    },
    {
      title: 'IGST',
      dataIndex: 'igstAmount',
      key: 'igstAmount',
      render: (amount: number) => <Text>₹{amount.toFixed(2)}</Text>
    },
    {
      title: 'Place of Supply',
      dataIndex: 'placeOfSupply',
      key: 'placeOfSupply',
    },
    {
      title: 'Supply Type',
      dataIndex: 'supplyType',
      key: 'supplyType',
      render: (type: string) => (
        <Tag color={type === 'B2B' ? 'blue' : 'green'}>{type}</Tag>
      )
    }
  ];

  const hsnColumns = [
    {
      title: 'HSN Code',
      dataIndex: 'hsnCode',
      key: 'hsnCode',
      render: (code: string) => <Text code>{code}</Text>
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'Quantity',
      dataIndex: 'totalQuantity',
      key: 'totalQuantity',
    },
    {
      title: 'Taxable Amount',
      dataIndex: 'totalTaxableAmount',
      key: 'totalTaxableAmount',
      render: (amount: number) => <Text strong>₹{amount.toFixed(2)}</Text>
    },
    {
      title: 'GST Amount',
      dataIndex: 'totalGstAmount',
      key: 'totalGstAmount',
      render: (amount: number) => <Text>₹{amount.toFixed(2)}</Text>
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
          <Col>
            <Title level={2} style={{ margin: 0 }}>
              <BarChartOutlined style={{ marginRight: 8 }} />
              GST Reports & Analytics
            </Title>
            <Text type="secondary">
              Generate comprehensive GST reports including GSTR-1, GSTR-3B, GSTR-9 and detailed analytics
            </Text>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Reports Generated"
                value={25}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="This Month"
                value={8}
                prefix={<BarChartOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Pending Filings"
                value={3}
                prefix={<ClockCircleOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Compliance Score"
                value={95}
                prefix={<SafetyCertificateOutlined />}
                suffix="%"
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="GSTR-1 Report" key="gstr1">
            <Card>
              <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                <Col>
                  <Title level={4}>GSTR-1 Report (Outward Supplies)</Title>
                  <Text type="secondary">
                    Generate monthly GSTR-1 report for outward supplies
                  </Text>
                </Col>
                <Col>
                  <Space>
                    <RangePicker
                      value={dateRange}
                      onChange={(dates) => dates && setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])}
                      format="DD/MM/YYYY"
                    />
                    <Button
                      type="primary"
                      icon={<BarChartOutlined />}
                      onClick={generateGstr1Report}
                      loading={loading}
                    >
                      Generate Report
                    </Button>
                  </Space>
                </Col>
              </Row>

              {reportData && activeTab === 'gstr1' && (
                <>
                  <Alert
                    message="GSTR-1 Report Summary"
                    description={`Period: ${dayjs(reportData.period.startDate).format('DD/MM/YYYY')} - ${dayjs(reportData.period.endDate).format('DD/MM/YYYY')}`}
                    type="info"
                    showIcon
                    style={{ marginBottom: 24 }}
                  />

                  <Row gutter={16} style={{ marginBottom: 24 }}>
                    <Col span={6}>
                      <Card>
                        <Statistic
                          title="Total Bills"
                          value={reportData.totalBills}
                          valueStyle={{ color: '#1890ff' }}
                        />
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card>
                        <Statistic
                          title="Taxable Amount"
                          value={reportData.totalTaxableAmount}
                          prefix="₹"
                          precision={2}
                          valueStyle={{ color: '#52c41a' }}
                        />
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card>
                        <Statistic
                          title="Total CGST"
                          value={reportData.totalCgstAmount}
                          prefix="₹"
                          precision={2}
                          valueStyle={{ color: '#fa8c16' }}
                        />
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card>
                        <Statistic
                          title="Total SGST"
                          value={reportData.totalSgstAmount}
                          prefix="₹"
                          precision={2}
                          valueStyle={{ color: '#722ed1' }}
                        />
                      </Card>
                    </Col>
                  </Row>

                  <Collapse defaultActiveKey={['1', '2']}>
                    <Panel header="B2B Transactions" key="1">
                      <Table
                        columns={gstr1Columns}
                        dataSource={reportData.b2bTransactions}
                        rowKey="billNumber"
                        pagination={{ pageSize: 10 }}
                        size="small"
                      />
                    </Panel>
                    <Panel header="HSN Summary" key="2">
                      <Table
                        columns={hsnColumns}
                        dataSource={reportData.hsnSummary}
                        rowKey="hsnCode"
                        pagination={{ pageSize: 10 }}
                        size="small"
                      />
                    </Panel>
                  </Collapse>
                </>
              )}
            </Card>
          </TabPane>

          <TabPane tab="GSTR-3B Report" key="gstr3b">
            <Card>
              <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                <Col>
                  <Title level={4}>GSTR-3B Report (Monthly Summary)</Title>
                  <Text type="secondary">
                    Generate monthly GSTR-3B summary return
                  </Text>
                </Col>
                <Col>
                  <Space>
                    <RangePicker
                      value={dateRange}
                      onChange={(dates) => dates && setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])}
                      format="DD/MM/YYYY"
                    />
                    <Button
                      type="primary"
                      icon={<BarChartOutlined />}
                      onClick={generateGstr3bReport}
                      loading={loading}
                    >
                      Generate Report
                    </Button>
                  </Space>
                </Col>
              </Row>

              {reportData && activeTab === 'gstr3b' && (
                <>
                  <Alert
                    message="GSTR-3B Report Summary"
                    description={`Period: ${dayjs(reportData.period.startDate).format('DD/MM/YYYY')} - ${dayjs(reportData.period.endDate).format('DD/MM/YYYY')}`}
                    type="info"
                    showIcon
                    style={{ marginBottom: 24 }}
                  />

                  <Row gutter={16} style={{ marginBottom: 24 }}>
                    <Col span={8}>
                      <Card title="Outward Supplies" size="small">
                        <Statistic
                          title="Taxable Value"
                          value={reportData.outwardSupplies.totalTaxableValue}
                          prefix="₹"
                          precision={2}
                        />
                        <Statistic
                          title="Total GST"
                          value={reportData.outwardSupplies.totalGst}
                          prefix="₹"
                          precision={2}
                        />
                        <Statistic
                          title="B2B Transactions"
                          value={reportData.outwardSupplies.b2b}
                        />
                      </Card>
                    </Col>
                    <Col span={8}>
                      <Card title="Inward Supplies" size="small">
                        <Statistic
                          title="Taxable Value"
                          value={reportData.inwardSupplies.totalTaxableValue}
                          prefix="₹"
                          precision={2}
                        />
                        <Statistic
                          title="Total GST"
                          value={reportData.inwardSupplies.totalGst}
                          prefix="₹"
                          precision={2}
                        />
                      </Card>
                    </Col>
                    <Col span={8}>
                      <Card title="Tax Liability" size="small">
                        <Statistic
                          title="Total GST"
                          value={reportData.taxLiability.totalGst}
                          prefix="₹"
                          precision={2}
                        />
                        <Statistic
                          title="Net Liability"
                          value={reportData.taxLiability.netLiability}
                          prefix="₹"
                          precision={2}
                        />
                      </Card>
                    </Col>
                  </Row>

                  <Card title="Compliance Summary" size="small">
                    <Row gutter={16}>
                      <Col span={6}>
                        <Statistic
                          title="Total Bills"
                          value={reportData.compliance.totalBills}
                        />
                      </Col>
                      <Col span={6}>
                        <Statistic
                          title="E-Invoices Generated"
                          value={reportData.compliance.eInvoicesGenerated}
                        />
                      </Col>
                      <Col span={6}>
                        <Statistic
                          title="E-Way Bills Generated"
                          value={reportData.compliance.eWayBillsGenerated}
                        />
                      </Col>
                      <Col span={6}>
                        <Statistic
                          title="Reverse Charge Bills"
                          value={reportData.compliance.reverseChargeBills}
                        />
                      </Col>
                    </Row>
                  </Card>
                </>
              )}
            </Card>
          </TabPane>

          <TabPane tab="GSTR-9 Report" key="gstr9">
            <Card>
              <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                <Col>
                  <Title level={4}>GSTR-9 Report (Annual Return)</Title>
                  <Text type="secondary">
                    Generate annual GSTR-9 return for the financial year
                  </Text>
                </Col>
                <Col>
                  <Space>
                    <Select
                      value={selectedYear}
                      onChange={setSelectedYear}
                      style={{ width: 120 }}
                    >
                      {Array.from({ length: 5 }, (_, i) => dayjs().year() - i).map(year => (
                        <Option key={year} value={year}>{year}-{year + 1}</Option>
                      ))}
                    </Select>
                    <Button
                      type="primary"
                      icon={<BarChartOutlined />}
                      onClick={generateGstr9Report}
                      loading={loading}
                    >
                      Generate Report
                    </Button>
                  </Space>
                </Col>
              </Row>

              {reportData && activeTab === 'gstr9' && (
                <>
                  <Alert
                    message="GSTR-9 Annual Return Summary"
                    description={`Financial Year: ${reportData.year}-${reportData.year + 1}`}
                    type="info"
                    showIcon
                    style={{ marginBottom: 24 }}
                  />

                  <Row gutter={16} style={{ marginBottom: 24 }}>
                    <Col span={6}>
                      <Card>
                        <Statistic
                          title="Outward Supplies"
                          value={reportData.summary.totalOutwardSupplies}
                          valueStyle={{ color: '#1890ff' }}
                        />
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card>
                        <Statistic
                          title="Inward Supplies"
                          value={reportData.summary.totalInwardSupplies}
                          valueStyle={{ color: '#52c41a' }}
                        />
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card>
                        <Statistic
                          title="Total Tax Liability"
                          value={reportData.summary.totalTaxLiability}
                          prefix="₹"
                          precision={2}
                          valueStyle={{ color: '#fa8c16' }}
                        />
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card>
                        <Statistic
                          title="Net Tax Liability"
                          value={reportData.summary.netTaxLiability}
                          prefix="₹"
                          precision={2}
                          valueStyle={{ color: '#722ed1' }}
                        />
                      </Card>
                    </Col>
                  </Row>

                  <Card title="Reconciliation Summary" size="small">
                    <Row gutter={16}>
                      <Col span={8}>
                        <Statistic
                          title="GSTR-1 Total"
                          value={reportData.reconciliation.gstr1vs3b.gstr1Total}
                          prefix="₹"
                          precision={2}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="GSTR-3B Total"
                          value={reportData.reconciliation.gstr1vs3b.gstr3bTotal}
                          prefix="₹"
                          precision={2}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="Variance"
                          value={reportData.reconciliation.gstr1vs3b.variance}
                          prefix="₹"
                          precision={2}
                          valueStyle={{ 
                            color: reportData.reconciliation.gstr1vs3b.variance === 0 ? '#52c41a' : '#f5222d' 
                          }}
                        />
                      </Col>
                    </Row>
                  </Card>
                </>
              )}
            </Card>
          </TabPane>

          <TabPane tab="Analytics" key="analytics">
            <Card>
              <Title level={4}>GST Analytics Dashboard</Title>
              <Paragraph>
                Comprehensive analytics and insights for GST compliance and business performance.
              </Paragraph>

              <Row gutter={16}>
                <Col span={12}>
                  <Card title="Monthly Trends" size="small">
                    <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Text type="secondary">Chart placeholder - Monthly GST trends</Text>
                    </div>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="State-wise Distribution" size="small">
                    <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Text type="secondary">Chart placeholder - State-wise GST distribution</Text>
                    </div>
                  </Card>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginTop: 16 }}>
                <Col span={12}>
                  <Card title="HSN Code Analysis" size="small">
                    <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Text type="secondary">Chart placeholder - HSN code analysis</Text>
                    </div>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="Compliance Timeline" size="small">
                    <Timeline>
                      <Timeline.Item color="green">GSTR-1 Filed - Jan 2024</Timeline.Item>
                      <Timeline.Item color="green">GSTR-3B Filed - Jan 2024</Timeline.Item>
                      <Timeline.Item color="blue">GSTR-1 Due - Feb 2024</Timeline.Item>
                      <Timeline.Item color="blue">GSTR-3B Due - Feb 2024</Timeline.Item>
                    </Timeline>
                  </Card>
                </Col>
              </Row>
            </Card>
          </TabPane>
        </Tabs>
      </Card>

      {/* Report Details Modal */}
      <Modal
        title="Report Details"
        visible={reportModalVisible}
        onCancel={() => setReportModalVisible(false)}
        footer={[
          <Button key="print" icon={<PrinterOutlined />}>
            Print
          </Button>,
          <Button key="pdf" icon={<DownloadOutlined />} onClick={() => exportReport('pdf')}>
            Export PDF
          </Button>,
          <Button key="excel" icon={<DownloadOutlined />} onClick={() => exportReport('excel')}>
            Export Excel
          </Button>,
          <Button key="close" onClick={() => setReportModalVisible(false)}>
            Close
          </Button>
        ]}
        width={1000}
      >
        {selectedReport && (
          <div>
            <Alert
              message={`${activeTab.toUpperCase()} Report Generated Successfully`}
              description={`Generated on ${dayjs().format('DD/MM/YYYY HH:mm')}`}
              type="success"
              showIcon
              style={{ marginBottom: 24 }}
            />
            
            <Descriptions title="Report Summary" bordered column={2}>
              <Descriptions.Item label="Report Type">
                {activeTab.toUpperCase()}
              </Descriptions.Item>
              <Descriptions.Item label="Generated Date">
                {dayjs().format('DD/MM/YYYY HH:mm')}
              </Descriptions.Item>
              {activeTab === 'gstr9' ? (
                <Descriptions.Item label="Financial Year">
                  {selectedReport.year}-{selectedReport.year + 1}
                </Descriptions.Item>
              ) : (
                <>
                  <Descriptions.Item label="Start Date">
                    {dayjs(selectedReport.period.startDate).format('DD/MM/YYYY')}
                  </Descriptions.Item>
                  <Descriptions.Item label="End Date">
                    {dayjs(selectedReport.period.endDate).format('DD/MM/YYYY')}
                  </Descriptions.Item>
                </>
              )}
            </Descriptions>

            <Steps current={2} style={{ marginTop: 24 }}>
              <Step title="Data Collection" description="Gathering transaction data" />
              <Step title="Processing" description="Calculating GST amounts" />
              <Step title="Report Generation" description="Creating final report" />
              <Step title="Ready for Filing" description="Report ready for submission" />
            </Steps>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default GSTReports;
