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
  QRCode,
  Badge,
  Tooltip,
  Popconfirm,
  Upload,
  Progress
} from 'antd';
import {
  CalculatorOutlined,
  FileTextOutlined,
  DollarOutlined,
  PercentageOutlined,
  SwapOutlined,
  PlusOutlined,
  QrcodeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  DownloadOutlined,
  UploadOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PrinterOutlined,
  SendOutlined,
  VerifiedOutlined,
  SettingOutlined,
  BarChartOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined
} from '@ant-design/icons';
import { gstService } from '../../services/gst-service';
import { 
  GstCalculationRequest, 
  GstCalculationResponse,
  EnhancedGstConfig,
  EInvoice,
  GstCompliance,
  GstinValidationResponse,
  StateCode
} from '../../types';
import dayjs from 'dayjs';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { RangePicker } = DatePicker;

interface GstCalculationItem {
  id: string;
  stockItemId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  gstRate: number;
  gstConfigId?: string;
  hsnCode: string;
  sacCode: string;
  isReverseCharge: boolean;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  cessAmount: number;
  totalAmount: number;
}

interface GstCalculationResult {
  subtotal: number;
  totalTaxableAmount: number;
  totalCgstAmount: number;
  totalSgstAmount: number;
  totalIgstAmount: number;
  totalCessAmount: number;
  grandTotal: number;
  isInterState: boolean;
  businessState: string;
  customerState: string;
  placeOfSupply: string;
  supplyType: string;
  reverseCharge: boolean;
}

const GSTCalculator: React.FC = () => {
  const [form] = Form.useForm();
  const [items, setItems] = useState<GstCalculationItem[]>([]);
  const [calculationResult, setCalculationResult] = useState<GstCalculationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [enhancedGstConfigs, setEnhancedGstConfigs] = useState<EnhancedGstConfig[]>([]);
  const [stateCodes, setStateCodes] = useState<StateCode[]>([]);
  const [activeTab, setActiveTab] = useState('calculator');
  const [gstinValidation, setGstinValidation] = useState<GstinValidationResponse | null>(null);
  const [eInvoiceModalVisible, setEInvoiceModalVisible] = useState(false);
  const [selectedBillId, setSelectedBillId] = useState<string>('');
  const [eInvoiceData, setEInvoiceData] = useState<any>(null);
  const [complianceRecords, setComplianceRecords] = useState<GstCompliance[]>([]);
  const [complianceLoading, setComplianceLoading] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      await Promise.all([
        loadEnhancedGstConfigs(),
        loadStateCodes(),
        loadComplianceRecords()
      ]);
    } catch (error) {
      console.error('Failed to load initial data:', error);
      message.error('Failed to load initial data');
    }
  };

  const loadEnhancedGstConfigs = async () => {
    try {
      const response = await gstService.getEnhancedGstConfigs();
      setEnhancedGstConfigs(response.configs || []);
    } catch (error) {
      console.error('Failed to load enhanced GST configs:', error);
      // Load mock configs for development
      setEnhancedGstConfigs([
        {
          id: '1',
          name: 'Standard Goods',
          description: 'Standard GST configuration for goods',
          category: 'goods',
          gstType: 'cgst_sgst',

          cgstRate: 9,
          sgstRate: 9,
          igstRate: 18,
          cessRate: 0,
          hsnCode: '8516.40.00',
          sacCode: undefined,
          effectiveFrom: new Date().toISOString(),
          isDefault: false,
          isActive: true,
          usageCount: 0,
          isRecommended: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]);
    }
  };

  const loadStateCodes = async () => {
    try {
      const response = await gstService.getStateCodes();
      setStateCodes(response || []);
    } catch (error) {
      console.error('Failed to load state codes:', error);
      // Load mock state codes for development
      setStateCodes([
        { code: '01', name: 'Jammu & Kashmir' },
        { code: '24', name: 'Gujarat' },
        { code: '27', name: 'Maharashtra' },
        { code: '29', name: 'Karnataka' },
        { code: '07', name: 'Delhi' }
      ]);
    }
  };

  const loadComplianceRecords = async () => {
    try {
      setComplianceLoading(true);
      const response = await gstService.getComplianceRecords({ limit: 10 });
      setComplianceRecords(response.complianceRecords || []);
    } catch (error) {
      console.error('Failed to load compliance records:', error);
    } finally {
      setComplianceLoading(false);
    }
  };

  const addItem = () => {
    const newItem: GstCalculationItem = {
      id: Date.now().toString(),
      stockItemId: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      gstRate: 18,
      gstConfigId: enhancedGstConfigs[0]?.id || '',
      hsnCode: '',
      sacCode: '',
      isReverseCharge: false,
      taxableAmount: 0,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      cessAmount: 0,
      totalAmount: 0
    };
    setItems([...items, newItem]);
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const updateItem = (id: string, field: keyof GstCalculationItem, value: any) => {
    setItems(items.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        // Recalculate item totals
        updatedItem.taxableAmount = updatedItem.quantity * updatedItem.unitPrice;
        const gstAmount = (updatedItem.taxableAmount * updatedItem.gstRate) / 100;
        updatedItem.cgstAmount = gstAmount / 2;
        updatedItem.sgstAmount = gstAmount / 2;
        updatedItem.igstAmount = 0; // Will be calculated based on state
        updatedItem.totalAmount = updatedItem.taxableAmount + gstAmount;
        return updatedItem;
      }
      return item;
    }));
  };

  const validateGstin = async (gstin: string) => {
    if (!gstin || gstin.length !== 15) {
      setGstinValidation(null);
      return;
    }

    try {
      const response = await gstService.validateGstin(gstin);
      setGstinValidation(response);
      if (response.isValid) {
        message.success('Valid GSTIN format');
      } else {
        message.error('Invalid GSTIN format');
      }
    } catch (error) {
      console.error('GSTIN validation failed:', error);
      message.error('GSTIN validation failed');
    }
  };

  const calculateGST = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();
      
      if (items.length === 0) {
        message.warning('Please add at least one item');
        return;
      }

      // Prepare calculation request
      const calculationRequest: GstCalculationRequest = {
        items: items.map(item => ({
          amount: item.quantity * item.unitPrice,
          gstConfigId: item.gstConfigId || '',
          discountPercentage: 0
        })),
        isInterState: values.customerState !== values.businessState,
        customerState: values.customerState,
        businessState: values.businessState
      };

      // Try backend calculation first
      try {
        const response = await gstService.calculateGst(calculationRequest);
        const calculation = response.calculation;
        
        const result = {
          taxableValue: (calculation as any).taxableValue || (calculation as any).taxableAmount || 0,
          discountAmount: calculation.discountAmount || 0,
          cgstAmount: calculation.cgstAmount || 0,
          sgstAmount: calculation.sgstAmount || 0,
          igstAmount: calculation.igstAmount || 0,
          cessAmount: calculation.cessAmount || 0,
          totalGstAmount: (calculation.cgstAmount || 0) + (calculation.sgstAmount || 0) + (calculation.igstAmount || 0),
          totalAmount: calculation.totalAmount || 0,
          gstConfig: enhancedGstConfigs.find(config => config.id === (items[0]?.gstConfigId || '')) || enhancedGstConfigs[0]
        } as any;

        setCalculationResult(result);
        message.success('GST calculation completed successfully');
      } catch (error) {
        console.log('Backend calculation failed, using frontend calculation');
        // Fallback to frontend calculation
        performFrontendCalculation(values);
      }

    } catch (error) {
      console.error('Calculation error:', error);
      message.error('Please check your input values');
    } finally {
      setLoading(false);
    }
  };

  const performFrontendCalculation = (values: any) => {
    // Determine if inter-state supply
    const isInterState = values.businessState !== values.customerState;
    
    // Calculate totals
    let subtotal = 0;
    let totalTaxableAmount = 0;
    let totalCgstAmount = 0;
    let totalSgstAmount = 0;
    let totalIgstAmount = 0;
    let totalCessAmount = 0;

    items.forEach(item => {
      subtotal += item.taxableAmount;
      totalTaxableAmount += item.taxableAmount;
      
      if (isInterState) {
        // IGST for inter-state
        totalIgstAmount += (item.taxableAmount * item.gstRate) / 100;
      } else {
        // CGST + SGST for intra-state
        totalCgstAmount += (item.taxableAmount * item.gstRate) / 200;
        totalSgstAmount += (item.taxableAmount * item.gstRate) / 200;
      }
    });

    const grandTotal = subtotal + totalCgstAmount + totalSgstAmount + totalIgstAmount + totalCessAmount;

    const result: GstCalculationResult = {
      subtotal,
      totalTaxableAmount,
      totalCgstAmount: Math.round(totalCgstAmount * 100) / 100,
      totalSgstAmount: Math.round(totalSgstAmount * 100) / 100,
      totalIgstAmount: Math.round(totalIgstAmount * 100) / 100,
      totalCessAmount,
      grandTotal: Math.round(grandTotal * 100) / 100,
      isInterState,
      businessState: values.businessState,
      customerState: values.customerState,
      placeOfSupply: values.customerState,
      supplyType: values.supplyType || 'b2b',
      reverseCharge: values.isReverseCharge || false
    };

    setCalculationResult(result);
  };

  const resetCalculator = () => {
    form.resetFields();
    setItems([]);
    setCalculationResult(null);
    setGstinValidation(null);
  };

  const generateEInvoice = async () => {
    if (!calculationResult) {
      message.warning('Please calculate GST first');
      return;
    }

    try {
      const billId = `BILL_${Date.now()}`; // In real app, this would be the actual bill ID
      setSelectedBillId(billId);
      setEInvoiceModalVisible(true);
    } catch (error) {
      console.error('Failed to prepare E-Invoice generation:', error);
      message.error('Failed to prepare E-Invoice generation');
    }
  };

  const handleEInvoiceGeneration = async (eInvoiceFormData: any) => {
    try {
      const eInvoiceRequest = {
        billId: selectedBillId,
        gstin: eInvoiceFormData.gstin,
        placeOfSupply: calculationResult?.placeOfSupply || '',
        supplyType: (calculationResult?.supplyType || 'b2b') as 'b2b' | 'b2c' | 'export' | 'sez',
        reverseCharge: calculationResult?.reverseCharge || false,
        ecommerceOperator: eInvoiceFormData.ecommerceOperator,
        transportDetails: eInvoiceFormData.transportDetails
      };

      const response = await gstService.generateEInvoice(eInvoiceRequest);
      setEInvoiceData(response);
      message.success('E-Invoice generated successfully');
    } catch (error) {
      console.error('Failed to generate E-Invoice:', error);
      message.error('Failed to generate E-Invoice');
    }
  };

  const itemColumns = [
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (text: string, record: GstCalculationItem) => (
        <Input
          value={text}
          onChange={(e) => updateItem(record.id, 'description', e.target.value)}
          placeholder="Item description"
        />
      )
    },
    {
      title: 'HSN/SAC',
      dataIndex: 'hsnCode',
      key: 'hsnCode',
      render: (text: string, record: GstCalculationItem) => (
        <Input
          value={text}
          onChange={(e) => updateItem(record.id, 'hsnCode', e.target.value)}
          placeholder="HSN/SAC code"
        />
      )
    },
    {
      title: 'Qty',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (value: number, record: GstCalculationItem) => (
        <InputNumber
          value={value}
          onChange={(val) => updateItem(record.id, 'quantity', val || 1)}
          min={1}
          style={{ width: 80 }}
        />
      )
    },
    {
      title: 'Unit Price',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      render: (value: number, record: GstCalculationItem) => (
        <InputNumber
          value={value}
          onChange={(val) => updateItem(record.id, 'unitPrice', val || 0)}
          min={0}
          prefix="₹"
          style={{ width: 120 }}
        />
      )
    },
    {
      title: 'GST Rate',
      dataIndex: 'gstRate',
      key: 'gstRate',
      render: (value: number, record: GstCalculationItem) => (
        <Select
          value={value}
          onChange={(val) => updateItem(record.id, 'gstRate', val)}
          style={{ width: 100 }}
        >
          <Option value={0}>0%</Option>
          <Option value={5}>5%</Option>
          <Option value={12}>12%</Option>
          <Option value={18}>18%</Option>
          <Option value={28}>28%</Option>
        </Select>
      )
    },
    {
      title: 'Reverse Charge',
      dataIndex: 'isReverseCharge',
      key: 'isReverseCharge',
      render: (value: boolean, record: GstCalculationItem) => (
        <Switch
          checked={value}
          onChange={(checked) => updateItem(record.id, 'isReverseCharge', checked)}
          size="small"
        />
      )
    },
    {
      title: 'Taxable Amount',
      dataIndex: 'taxableAmount',
      key: 'taxableAmount',
      render: (value: number) => (
        <Text strong>₹{value.toFixed(2)}</Text>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: GstCalculationItem) => (
        <Button
          type="text"
          danger
          onClick={() => removeItem(record.id)}
          icon={<DeleteOutlined />}
        >
          Remove
        </Button>
      )
    }
  ];

  const complianceColumns = [
    {
      title: 'Type',
      dataIndex: 'complianceType',
      key: 'complianceType',
      render: (type: string) => (
        <Tag color={type === 'gstr_1' ? 'blue' : type === 'gstr_3b' ? 'green' : 'orange'}>
          {type.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Badge 
          status={status === 'completed' ? 'success' : status === 'pending' ? 'processing' : 'error'} 
          text={status.toUpperCase()} 
        />
      )
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (date: string) => dayjs(date).format('DD/MM/YYYY')
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => (
        <Tag color={priority === 'high' ? 'red' : priority === 'medium' ? 'orange' : 'green'}>
          {priority.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: GstCompliance) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} size="small" />
          <Button type="text" icon={<EditOutlined />} size="small" />
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
          <Col>
            <Title level={2} style={{ margin: 0 }}>
              <CalculatorOutlined style={{ marginRight: 8 }} />
              Comprehensive GST System
            </Title>
            <Text type="secondary">
              Advanced GST calculation, e-invoicing, compliance tracking, and reporting
            </Text>
          </Col>
        </Row>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="GST Calculator" key="calculator">
            <Form form={form} layout="vertical">
              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={8}>
                  <Form.Item
                    name="businessState"
                    label="Business State"
                    rules={[{ required: true, message: 'Please select business state' }]}
                  >
                    <Select placeholder="Select business state">
                      {stateCodes.map(state => (
                        <Option key={state.code} value={state.name}>
                          {state.name} ({state.code})
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="customerState"
                    label="Customer State"
                    rules={[{ required: true, message: 'Please select customer state' }]}
                  >
                    <Select placeholder="Select customer state">
                      {stateCodes.map(state => (
                        <Option key={state.code} value={state.name}>
                          {state.name} ({state.code})
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="supplyType"
                    label="Supply Type"
                    initialValue="b2b"
                  >
                    <Select placeholder="Select supply type">
                      <Option value="b2b">B2B</Option>
                      <Option value="b2c">B2C</Option>
                      <Option value="export">Export</Option>
                      <Option value="sez">SEZ</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={8}>
                  <Form.Item
                    name="businessGstin"
                    label="Business GSTIN"
                  >
                    <Input 
                      placeholder="Enter GSTIN"
                      onChange={(e) => validateGstin(e.target.value)}
                      suffix={
                        gstinValidation ? (
                          gstinValidation.isValid ? (
                            <CheckCircleOutlined style={{ color: 'green' }} />
                          ) : (
                            <CloseCircleOutlined style={{ color: 'red' }} />
                          )
                        ) : null
                      }
                    />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="customerGstin"
                    label="Customer GSTIN"
                  >
                    <Input placeholder="Enter customer GSTIN" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="isReverseCharge"
                    label="Reverse Charge"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </Col>
              </Row>

              <Divider>Items</Divider>

              <div style={{ marginBottom: 16 }}>
                <Button type="dashed" onClick={addItem} block icon={<PlusOutlined />}>
                  Add Item
                </Button>
              </div>

              {items.length > 0 && (
                <Table
                  columns={itemColumns}
                  dataSource={items}
                  rowKey={(record) => record.id || `calc-item-${Date.now()}`}
                  pagination={false}
                  size="small"
                  style={{ marginBottom: 24 }}
                />
              )}

              <Row justify="center" style={{ marginBottom: 24 }}>
                <Space>
                  <Button
                    type="primary"
                    size="large"
                    icon={<CalculatorOutlined />}
                    onClick={calculateGST}
                    loading={loading}
                    disabled={items.length === 0}
                  >
                    Calculate GST
                  </Button>
                  <Button onClick={resetCalculator}>
                    Reset
                  </Button>
                </Space>
              </Row>
            </Form>

            {calculationResult && (
              <>
                <Divider>Calculation Results</Divider>
                
                <Alert
                  message={calculationResult.isInterState ? 'Inter-State Supply (IGST)' : 'Intra-State Supply (CGST + SGST)'}
                  description={`${calculationResult.businessState} → ${calculationResult.customerState}`}
                  type={calculationResult.isInterState ? 'warning' : 'info'}
                  showIcon
                  style={{ marginBottom: 24 }}
                />

                <Row gutter={16} style={{ marginBottom: 24 }}>
                  <Col span={6}>
                    <Card>
                      <Statistic
                        title="Subtotal"
                        value={calculationResult.subtotal}
                        prefix="₹"
                        precision={2}
                        valueStyle={{ color: '#1890ff' }}
                      />
                    </Card>
                  </Col>
                  {!calculationResult.isInterState && (
                    <>
                      <Col span={6}>
                        <Card>
                          <Statistic
                            title="CGST"
                            value={calculationResult.totalCgstAmount}
                            prefix="₹"
                            precision={2}
                            valueStyle={{ color: '#52c41a' }}
                          />
                        </Card>
                      </Col>
                      <Col span={6}>
                        <Card>
                          <Statistic
                            title="SGST"
                            value={calculationResult.totalSgstAmount}
                            prefix="₹"
                            precision={2}
                            valueStyle={{ color: '#52c41a' }}
                          />
                        </Card>
                      </Col>
                    </>
                  )}
                  {calculationResult.isInterState && (
                    <Col span={6}>
                      <Card>
                        <Statistic
                          title="IGST"
                          value={calculationResult.totalIgstAmount}
                          prefix="₹"
                          precision={2}
                          valueStyle={{ color: '#fa8c16' }}
                        />
                      </Card>
                    </Col>
                  )}
                  <Col span={6}>
                    <Card>
                      <Statistic
                        title="Grand Total"
                        value={calculationResult.grandTotal}
                        prefix="₹"
                        precision={2}
                        valueStyle={{ color: '#f5222d', fontSize: '24px' }}
                      />
                    </Card>
                  </Col>
                </Row>

                <Card style={{ backgroundColor: '#f6ffed' }}>
                  <Title level={4}>Summary</Title>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Text strong>Supply Type:</Text> {calculationResult.supplyType.toUpperCase()}
                      <br />
                      <Text strong>Taxable Amount:</Text> ₹{calculationResult.totalTaxableAmount.toFixed(2)}
                      <br />
                      <Text strong>Total Tax:</Text> ₹{(calculationResult.totalCgstAmount + calculationResult.totalSgstAmount + calculationResult.totalIgstAmount).toFixed(2)}
                    </Col>
                    <Col span={12}>
                      <Text strong>Business State:</Text> {calculationResult.businessState}
                      <br />
                      <Text strong>Customer State:</Text> {calculationResult.customerState}
                      <br />
                      <Text strong>Place of Supply:</Text> {calculationResult.placeOfSupply}
                    </Col>
                  </Row>
                </Card>

                <Row justify="center" style={{ marginTop: 24 }}>
                  <Space>
                    <Button
                      type="primary"
                      icon={<QrcodeOutlined />}
                      onClick={generateEInvoice}
                    >
                      Generate E-Invoice
                    </Button>
                    <Button icon={<PrinterOutlined />}>
                      Print Invoice
                    </Button>
                    <Button icon={<DownloadOutlined />}>
                      Download PDF
                    </Button>
                  </Space>
                </Row>
              </>
            )}
          </TabPane>

          <TabPane tab="E-Invoicing" key="einvoice">
            <Card>
              <Title level={3}>E-Invoice Management</Title>
              <Paragraph>
                Generate and manage e-invoices with IRN (Invoice Reference Number) and QR codes for GST compliance.
              </Paragraph>
              
              <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={8}>
                  <Card>
                    <Statistic
                      title="Generated Today"
                      value={5}
                      prefix={<QrcodeOutlined />}
                      valueStyle={{ color: '#1890ff' }}
                    />
                  </Card>
                </Col>
                <Col span={8}>
                  <Card>
                    <Statistic
                      title="Pending Generation"
                      value={2}
                      prefix={<ClockCircleOutlined />}
                      valueStyle={{ color: '#fa8c16' }}
                    />
                  </Card>
                </Col>
                <Col span={8}>
                  <Card>
                    <Statistic
                      title="Cancelled"
                      value={1}
                      prefix={<CloseCircleOutlined />}
                      valueStyle={{ color: '#f5222d' }}
                    />
                  </Card>
                </Col>
              </Row>

              <Button type="primary" icon={<PlusOutlined />}>
                Generate New E-Invoice
              </Button>
            </Card>
          </TabPane>

          <TabPane tab="Compliance" key="compliance">
            <Card>
              <Title level={3}>GST Compliance Tracking</Title>
              <Paragraph>
                Monitor and manage GST compliance requirements including GSTR filings and deadlines.
              </Paragraph>

              <Table
                columns={complianceColumns}
                dataSource={complianceRecords}
                rowKey={(record) => record.id || `compliance-${Date.now()}`}
                loading={complianceLoading}
                pagination={{ pageSize: 10 }}
              />
            </Card>
          </TabPane>

          <TabPane tab="Reports" key="reports">
            <Card>
              <Title level={3}>GST Reports</Title>
              <Paragraph>
                Generate comprehensive GST reports including GSTR-1, GSTR-3B, and GSTR-9.
              </Paragraph>

              <Row gutter={16}>
                <Col span={8}>
                  <Card>
                    <Title level={4}>GSTR-1</Title>
                    <Paragraph>Outward supplies report</Paragraph>
                    <Button type="primary" block>
                      Generate Report
                    </Button>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card>
                    <Title level={4}>GSTR-3B</Title>
                    <Paragraph>Monthly summary return</Paragraph>
                    <Button type="primary" block>
                      Generate Report
                    </Button>
                  </Card>
                </Col>
                <Col span={8}>
                  <Card>
                    <Title level={4}>GSTR-9</Title>
                    <Paragraph>Annual return</Paragraph>
                    <Button type="primary" block>
                      Generate Report
                    </Button>
                  </Card>
                </Col>
              </Row>
            </Card>
          </TabPane>

          <TabPane tab="Validation" key="validation">
            <Card>
              <Title level={3}>GST Validation Tools</Title>
              <Paragraph>
                Validate GSTIN, PAN, and check inter-state supply requirements.
              </Paragraph>

              <Row gutter={16}>
                <Col span={12}>
                  <Card title="GSTIN Validation">
                    <Form layout="vertical">
                      <Form.Item label="GSTIN">
                        <Input placeholder="Enter GSTIN to validate" />
                      </Form.Item>
                      <Button type="primary" icon={<VerifiedOutlined />}>
                        Validate GSTIN
                      </Button>
                    </Form>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="Inter-State Check">
                    <Form layout="vertical">
                      <Form.Item label="Seller State">
                        <Select placeholder="Select seller state">
                          {stateCodes.map(state => (
                            <Option key={state.code} value={state.name}>
                              {state.name}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                      <Form.Item label="Buyer State">
                        <Select placeholder="Select buyer state">
                          {stateCodes.map(state => (
                            <Option key={state.code} value={state.name}>
                              {state.name}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                      <Button type="primary" icon={<SwapOutlined />}>
                        Check Supply Type
                      </Button>
                    </Form>
                  </Card>
                </Col>
              </Row>
            </Card>
          </TabPane>
        </Tabs>
      </Card>

      {/* E-Invoice Generation Modal */}
      <Modal
        title="Generate E-Invoice"
        visible={eInvoiceModalVisible}
        onCancel={() => setEInvoiceModalVisible(false)}
        footer={null}
        width={800}
      >
        <Form layout="vertical" onFinish={handleEInvoiceGeneration}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="gstin"
                label="Business GSTIN"
                rules={[{ required: true, message: 'Please enter GSTIN' }]}
              >
                <Input placeholder="Enter business GSTIN" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="ecommerceOperator"
                label="E-commerce Operator GSTIN (if applicable)"
              >
                <Input placeholder="Enter e-commerce operator GSTIN" />
              </Form.Item>
            </Col>
          </Row>

          <Divider>Transport Details</Divider>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name={['transportDetails', 'mode']} label="Transport Mode">
                <Select placeholder="Select mode">
                  <Option value="road">Road</Option>
                  <Option value="rail">Rail</Option>
                  <Option value="air">Air</Option>
                  <Option value="ship">Ship</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name={['transportDetails', 'vehicleNumber']} label="Vehicle Number">
                <Input placeholder="Enter vehicle number" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name={['transportDetails', 'transporterName']} label="Transporter Name">
                <Input placeholder="Enter transporter name" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name={['transportDetails', 'freightAmount']} label="Freight Amount">
                <InputNumber
                  placeholder="Enter freight amount"
                  prefix="₹"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name={['transportDetails', 'insuranceAmount']} label="Insurance Amount">
                <InputNumber
                  placeholder="Enter insurance amount"
                  prefix="₹"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name={['transportDetails', 'packingAmount']} label="Packing Amount">
                <InputNumber
                  placeholder="Enter packing amount"
                  prefix="₹"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row justify="center">
            <Space>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />}>
                Generate E-Invoice
              </Button>
              <Button onClick={() => setEInvoiceModalVisible(false)}>
                Cancel
              </Button>
            </Space>
          </Row>
        </Form>
      </Modal>

      {/* E-Invoice Display Modal */}
      <Modal
        title="E-Invoice Generated Successfully"
        visible={!!eInvoiceData}
        onCancel={() => setEInvoiceData(null)}
        footer={[
          <Button key="print" icon={<PrinterOutlined />}>
            Print
          </Button>,
          <Button key="download" icon={<DownloadOutlined />}>
            Download
          </Button>,
          <Button key="close" onClick={() => setEInvoiceData(null)}>
            Close
          </Button>
        ]}
        width={600}
      >
        {eInvoiceData && (
          <div style={{ textAlign: 'center' }}>
            <QRCode value={eInvoiceData.qrCode} size={200} />
            <Descriptions column={1} style={{ marginTop: 24 }}>
              <Descriptions.Item label="IRN Number">{eInvoiceData.irnNumber}</Descriptions.Item>
              <Descriptions.Item label="Acknowledgment Number">{eInvoiceData.acknowledgmentNumber}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Badge status="success" text={eInvoiceData.status.toUpperCase()} />
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default GSTCalculator;
