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
  Avatar
} from 'antd';
import {
  SettingOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  DownloadOutlined,
  UploadOutlined,
  SaveOutlined,
  ReloadOutlined,
  SearchOutlined,
  FilterOutlined,
  BarChartOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  FileTextOutlined,
  DatabaseOutlined,
  SyncOutlined
} from '@ant-design/icons';
import { gstService } from '../../services/gst-service';
import { 
  EnhancedGstConfig,
  GstConfiguration,
  StateCode
} from '../../types';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { TextArea } = Input;

const GSTConfiguration: React.FC = () => {
  const [form] = Form.useForm();
  const [enhancedConfigs, setEnhancedConfigs] = useState<EnhancedGstConfig[]>([]);
  const [stateConfigs, setStateConfigs] = useState<GstConfiguration[]>([]);
  const [stateCodes, setStateCodes] = useState<StateCode[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('enhanced');
  const [configModalVisible, setConfigModalVisible] = useState(false);
  const [editingConfig, setEditingConfig] = useState<EnhancedGstConfig | null>(null);
  const [configDrawerVisible, setConfigDrawerVisible] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState<EnhancedGstConfig | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadEnhancedConfigs(),
        loadStateConfigs(),
        loadStateCodes()
      ]);
    } catch (error) {
      console.error('Failed to load initial data:', error);
      message.error('Failed to load configuration data');
    } finally {
      setLoading(false);
    }
  };

  const loadEnhancedConfigs = async () => {
    try {
      const response = await gstService.getEnhancedGstConfigs();
      setEnhancedConfigs(response.configs || []);
    } catch (error) {
      console.error('Failed to load enhanced configs:', error);
      // Load mock data for development
      setEnhancedConfigs([
        {
          id: '1',
          name: 'Standard Goods',
          category: 'goods',
          gstType: 'cgst_sgst',
          gstSlab: '18',
          cgstRate: 9,
          sgstRate: 9,
          igstRate: 18,
          cessRate: 0,
          hsnCode: '8516.40.00',
          sacCode: undefined,
          isReverseCharge: false,
          requiresEwayBill: true,
          requiresEInvoice: true,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: '2',
          name: 'Premium Services',
          category: 'services',
          gstType: 'cgst_sgst',
          gstSlab: '18',
          cgstRate: 9,
          sgstRate: 9,
          igstRate: 18,
          cessRate: 0,
          hsnCode: undefined,
          sacCode: '998314',
          isReverseCharge: false,
          requiresEwayBill: false,
          requiresEInvoice: true,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]);
    }
  };

  const loadStateConfigs = async () => {
    try {
      const response = await gstService.getGstConfigurations();
      setStateConfigs(response.configurations || []);
    } catch (error) {
      console.error('Failed to load state configs:', error);
      // Load mock data for development
      setStateConfigs([
        {
          id: '1',
          state: 'Gujarat',
          stateCode: '24',
          cgstRate: 9,
          sgstRate: 9,
          igstRate: 18,
          cessRate: 0,
          businessState: 'Gujarat',
          businessGstin: '24AAAAA0000A1Z5',
          isActive: true,
          description: 'Standard GST rates for Gujarat',
          category: 'goods',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]);
    }
  };

  const loadStateCodes = async () => {
    try {
      const response = await gstService.getStateCodes();
      setStateCodes(response.stateCodes || []);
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

  const handleCreateConfig = () => {
    setEditingConfig(null);
    form.resetFields();
    setConfigModalVisible(true);
  };

  const handleEditConfig = (config: EnhancedGstConfig) => {
    setEditingConfig(config);
    form.setFieldsValue(config);
    setConfigModalVisible(true);
  };

  const handleDeleteConfig = async (id: string) => {
    try {
      await gstService.deleteEnhancedGstConfig(id);
      message.success('Configuration deleted successfully');
      loadEnhancedConfigs();
    } catch (error) {
      console.error('Failed to delete configuration:', error);
      message.error('Failed to delete configuration');
    }
  };

  const handleSaveConfig = async (values: any) => {
    try {
      if (editingConfig) {
        await gstService.updateEnhancedGstConfig(editingConfig.id, values);
        message.success('Configuration updated successfully');
      } else {
        await gstService.createEnhancedGstConfig(values);
        message.success('Configuration created successfully');
      }
      setConfigModalVisible(false);
      loadEnhancedConfigs();
    } catch (error) {
      console.error('Failed to save configuration:', error);
      message.error('Failed to save configuration');
    }
  };

  const handleViewConfig = (config: EnhancedGstConfig) => {
    setSelectedConfig(config);
    setConfigDrawerVisible(true);
  };

  const enhancedConfigColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => (
        <Tag color={category === 'goods' ? 'blue' : 'green'}>
          {category.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'GST Type',
      dataIndex: 'gstType',
      key: 'gstType',
      render: (type: string) => (
        <Tag color={type === 'cgst_sgst' ? 'purple' : 'orange'}>
          {type.toUpperCase()}
        </Tag>
      )
    },
    {
      title: 'GST Slab',
      dataIndex: 'gstSlab',
      key: 'gstSlab',
      render: (slab: string) => <Text>{slab}%</Text>
    },
    {
      title: 'HSN/SAC',
      dataIndex: 'hsnCode',
      key: 'hsnCode',
      render: (hsnCode: string, record: EnhancedGstConfig) => (
        <Text>{hsnCode || record.sacCode || '-'}</Text>
      )
    },
    {
      title: 'Reverse Charge',
      dataIndex: 'isReverseCharge',
      key: 'isReverseCharge',
      render: (value: boolean) => (
        <Badge status={value ? 'error' : 'success'} text={value ? 'Yes' : 'No'} />
      )
    },
    {
      title: 'E-Invoice',
      dataIndex: 'requiresEInvoice',
      key: 'requiresEInvoice',
      render: (value: boolean) => (
        <Badge status={value ? 'processing' : 'default'} text={value ? 'Required' : 'Not Required'} />
      )
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (value: boolean) => (
        <Badge status={value ? 'success' : 'error'} text={value ? 'Active' : 'Inactive'} />
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: EnhancedGstConfig) => (
        <Space>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handleViewConfig(record)}
            size="small"
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEditConfig(record)}
            size="small"
          />
          <Popconfirm
            title="Are you sure you want to delete this configuration?"
            onConfirm={() => handleDeleteConfig(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
        </Space>
      )
    }
  ];

  const stateConfigColumns = [
    {
      title: 'State',
      dataIndex: 'state',
      key: 'state',
      render: (text: string, record: GstConfiguration) => (
        <Text strong>{text} ({record.stateCode})</Text>
      )
    },
    {
      title: 'CGST Rate',
      dataIndex: 'cgstRate',
      key: 'cgstRate',
      render: (value: number) => <Text>{value}%</Text>
    },
    {
      title: 'SGST Rate',
      dataIndex: 'sgstRate',
      key: 'sgstRate',
      render: (value: number) => <Text>{value}%</Text>
    },
    {
      title: 'IGST Rate',
      dataIndex: 'igstRate',
      key: 'igstRate',
      render: (value: number) => <Text>{value}%</Text>
    },
    {
      title: 'Business GSTIN',
      dataIndex: 'businessGstin',
      key: 'businessGstin',
      render: (text: string) => <Text code>{text}</Text>
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (value: boolean) => (
        <Badge status={value ? 'success' : 'error'} text={value ? 'Active' : 'Inactive'} />
      )
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: GstConfiguration) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined />}
            size="small"
          />
          <Popconfirm
            title="Are you sure you want to delete this configuration?"
            onConfirm={() => handleDeleteConfig(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              size="small"
            />
          </Popconfirm>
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
              <SettingOutlined style={{ marginRight: 8 }} />
              GST Configuration Management
            </Title>
            <Text type="secondary">
              Manage enhanced GST configurations, state-based settings, and HSN/SAC codes
            </Text>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total Configurations"
                value={enhancedConfigs.length}
                prefix={<DatabaseOutlined />}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Active Configurations"
                value={enhancedConfigs.filter(c => c.isActive).length}
                prefix={<CheckCircleOutlined />}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="State Configurations"
                value={stateConfigs.length}
                prefix={<BarChartOutlined />}
                valueStyle={{ color: '#fa8c16' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="States Supported"
                value={stateCodes.length}
                prefix={<SafetyCertificateOutlined />}
                valueStyle={{ color: '#722ed1' }}
              />
            </Card>
          </Col>
        </Row>

        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab="Enhanced Configurations" key="enhanced">
            <Card>
              <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                <Col>
                  <Title level={4}>Enhanced GST Configurations</Title>
                  <Text type="secondary">
                    Manage HSN/SAC based configurations with e-invoicing and e-way bill requirements
                  </Text>
                </Col>
                <Col>
                  <Space>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={handleCreateConfig}
                    >
                      Add Configuration
                    </Button>
                    <Button
                      icon={<ReloadOutlined />}
                      onClick={loadEnhancedConfigs}
                      loading={loading}
                    >
                      Refresh
                    </Button>
                  </Space>
                </Col>
              </Row>

              <Table
                columns={enhancedConfigColumns}
                dataSource={enhancedConfigs}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 10 }}
              />
            </Card>
          </TabPane>

          <TabPane tab="State Configurations" key="state">
            <Card>
              <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
                <Col>
                  <Title level={4}>State-based GST Configurations</Title>
                  <Text type="secondary">
                    Manage GST rates and settings for different states
                  </Text>
                </Col>
                <Col>
                  <Space>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                    >
                      Add State Config
                    </Button>
                    <Button
                      icon={<ReloadOutlined />}
                      onClick={loadStateConfigs}
                      loading={loading}
                    >
                      Refresh
                    </Button>
                  </Space>
                </Col>
              </Row>

              <Table
                columns={stateConfigColumns}
                dataSource={stateConfigs}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 10 }}
              />
            </Card>
          </TabPane>

          <TabPane tab="HSN/SAC Codes" key="hsn">
            <Card>
              <Title level={4}>HSN/SAC Code Management</Title>
              <Paragraph>
                Manage Harmonized System of Nomenclature (HSN) codes for goods and 
                Service Accounting Codes (SAC) for services.
              </Paragraph>

              <Row gutter={16}>
                <Col span={12}>
                  <Card title="HSN Codes (Goods)" size="small">
                    <List
                      size="small"
                      dataSource={[
                        { code: '8516.40.00', description: 'LED Bulbs and Tubes' },
                        { code: '8471.30.00', description: 'Laptop Computers' },
                        { code: '8528.72.00', description: 'LCD/LED TVs' }
                      ]}
                      renderItem={(item) => (
                        <List.Item>
                          <List.Item.Meta
                            title={<Text code>{item.code}</Text>}
                            description={item.description}
                          />
                        </List.Item>
                      )}
                    />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="SAC Codes (Services)" size="small">
                    <List
                      size="small"
                      dataSource={[
                        { code: '998314', description: 'IT Software Services' },
                        { code: '998315', description: 'IT Support Services' },
                        { code: '998316', description: 'IT Consulting Services' }
                      ]}
                      renderItem={(item) => (
                        <List.Item>
                          <List.Item.Meta
                            title={<Text code>{item.code}</Text>}
                            description={item.description}
                          />
                        </List.Item>
                      )}
                    />
                  </Card>
                </Col>
              </Row>
            </Card>
          </TabPane>

          <TabPane tab="Import/Export" key="import">
            <Card>
              <Title level={4}>Configuration Import/Export</Title>
              <Paragraph>
                Import and export GST configurations in various formats for backup and migration.
              </Paragraph>

              <Row gutter={16}>
                <Col span={12}>
                  <Card title="Export Configurations" size="small">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Button icon={<DownloadOutlined />} block>
                        Export as JSON
                      </Button>
                      <Button icon={<DownloadOutlined />} block>
                        Export as Excel
                      </Button>
                      <Button icon={<DownloadOutlined />} block>
                        Export as CSV
                      </Button>
                    </Space>
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="Import Configurations" size="small">
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <Upload>
                        <Button icon={<UploadOutlined />} block>
                          Import JSON File
                        </Button>
                      </Upload>
                      <Upload>
                        <Button icon={<UploadOutlined />} block>
                          Import Excel File
                        </Button>
                      </Upload>
                      <Upload>
                        <Button icon={<UploadOutlined />} block>
                          Import CSV File
                        </Button>
                      </Upload>
                    </Space>
                  </Card>
                </Col>
              </Row>
            </Card>
          </TabPane>
        </Tabs>
      </Card>

      {/* Configuration Modal */}
      <Modal
        title={editingConfig ? 'Edit Configuration' : 'Add Configuration'}
        visible={configModalVisible}
        onCancel={() => setConfigModalVisible(false)}
        footer={null}
        width={800}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveConfig}
          initialValues={{
            category: 'goods',
            gstType: 'cgst_sgst',
            gstSlab: '18',
            isReverseCharge: false,
            requiresEwayBill: false,
            requiresEInvoice: false,
            isActive: true
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Configuration Name"
                rules={[{ required: true, message: 'Please enter configuration name' }]}
              >
                <Input placeholder="Enter configuration name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="category"
                label="Category"
                rules={[{ required: true, message: 'Please select category' }]}
              >
                <Select placeholder="Select category">
                  <Option value="goods">Goods</Option>
                  <Option value="services">Services</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="gstType"
                label="GST Type"
                rules={[{ required: true, message: 'Please select GST type' }]}
              >
                <Select placeholder="Select GST type">
                  <Option value="cgst_sgst">CGST + SGST</Option>
                  <Option value="igst">IGST</Option>
                  <Option value="exempt">Exempt</Option>
                  <Option value="nil">Nil</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="gstSlab"
                label="GST Slab"
                rules={[{ required: true, message: 'Please select GST slab' }]}
              >
                <Select placeholder="Select GST slab">
                  <Option value="0">0%</Option>
                  <Option value="5">5%</Option>
                  <Option value="12">12%</Option>
                  <Option value="18">18%</Option>
                  <Option value="28">28%</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="cessRate"
                label="Cess Rate"
                initialValue={0}
              >
                <InputNumber
                  placeholder="Enter cess rate"
                  min={0}
                  max={100}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="hsnCode"
                label="HSN Code (for Goods)"
              >
                <Input placeholder="Enter HSN code" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="sacCode"
                label="SAC Code (for Services)"
              >
                <Input placeholder="Enter SAC code" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="isReverseCharge"
                label="Reverse Charge"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="requiresEwayBill"
                label="Requires E-Way Bill"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="requiresEInvoice"
                label="Requires E-Invoice"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="isActive"
            label="Active Status"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Row justify="center">
            <Space>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
                {editingConfig ? 'Update' : 'Create'}
              </Button>
              <Button onClick={() => setConfigModalVisible(false)}>
                Cancel
              </Button>
            </Space>
          </Row>
        </Form>
      </Modal>

      {/* Configuration Details Drawer */}
      <Drawer
        title="Configuration Details"
        placement="right"
        width={600}
        onClose={() => setConfigDrawerVisible(false)}
        visible={configDrawerVisible}
      >
        {selectedConfig && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Name">{selectedConfig.name}</Descriptions.Item>
            <Descriptions.Item label="Category">
              <Tag color={selectedConfig.category === 'goods' ? 'blue' : 'green'}>
                {selectedConfig.category.toUpperCase()}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="GST Type">
              <Tag color="purple">{selectedConfig.gstType.toUpperCase()}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="GST Slab">{selectedConfig.gstSlab}%</Descriptions.Item>
            <Descriptions.Item label="CGST Rate">{selectedConfig.cgstRate}%</Descriptions.Item>
            <Descriptions.Item label="SGST Rate">{selectedConfig.sgstRate}%</Descriptions.Item>
            <Descriptions.Item label="IGST Rate">{selectedConfig.igstRate}%</Descriptions.Item>
            <Descriptions.Item label="Cess Rate">{selectedConfig.cessRate}%</Descriptions.Item>
            <Descriptions.Item label="HSN Code">{selectedConfig.hsnCode || '-'}</Descriptions.Item>
            <Descriptions.Item label="SAC Code">{selectedConfig.sacCode || '-'}</Descriptions.Item>
            <Descriptions.Item label="Reverse Charge">
              <Badge status={selectedConfig.isReverseCharge ? 'error' : 'success'} 
                     text={selectedConfig.isReverseCharge ? 'Yes' : 'No'} />
            </Descriptions.Item>
            <Descriptions.Item label="E-Way Bill Required">
              <Badge status={selectedConfig.requiresEwayBill ? 'processing' : 'default'} 
                     text={selectedConfig.requiresEwayBill ? 'Yes' : 'No'} />
            </Descriptions.Item>
            <Descriptions.Item label="E-Invoice Required">
              <Badge status={selectedConfig.requiresEInvoice ? 'processing' : 'default'} 
                     text={selectedConfig.requiresEInvoice ? 'Yes' : 'No'} />
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <Badge status={selectedConfig.isActive ? 'success' : 'error'} 
                     text={selectedConfig.isActive ? 'Active' : 'Inactive'} />
            </Descriptions.Item>
            <Descriptions.Item label="Created At">
              {new Date(selectedConfig.createdAt).toLocaleDateString()}
            </Descriptions.Item>
            <Descriptions.Item label="Updated At">
              {new Date(selectedConfig.updatedAt).toLocaleDateString()}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};

export default GSTConfiguration;
