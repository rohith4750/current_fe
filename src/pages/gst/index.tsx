import React, { useState } from 'react';
import {
  Card,
  Tabs,
  Typography,
  Row,
  Col,
  Statistic,
  Alert,
  Space,
  Button
} from 'antd';
import {
  SettingOutlined,
  CalculatorOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  DollarOutlined,
  PercentageOutlined
} from '@ant-design/icons';
import GSTConfigurationPage from './configuration';
import GSTCalculator from './calculator';
import GSTReportsPage from './reports';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const GSTManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  const gstStats = {
    totalConfigurations: 3,
    activeConfigurations: 3,
    defaultState: 'Maharashtra',
    businessGstin: '27AAPFU0939F1Z5',
    totalSales: 3330000,
    totalGst: 599400,
    pendingReturns: 1
  };

  return (
    <div style={{ padding: '24px' }}>
      <Card>
        <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
          <Col>
            <Title level={2} style={{ margin: 0 }}>
              <CalculatorOutlined style={{ marginRight: 8 }} />
              GST Management System
            </Title>
            <Text type="secondary">
              Complete GST configuration, calculation, and compliance management
            </Text>
          </Col>
        </Row>

        <Tabs activeKey={activeTab} onChange={setActiveTab} size="large">
          <TabPane 
            tab={
              <span>
                <FileTextOutlined />
                Overview
              </span>
            } 
            key="overview"
          >
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Total Configurations"
                    value={gstStats.totalConfigurations}
                    prefix={<SettingOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Active Configurations"
                    value={gstStats.activeConfigurations}
                    prefix={<CheckCircleOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Total Sales (Period)"
                    value={gstStats.totalSales}
                    prefix="₹"
                    precision={0}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Total GST Collected"
                    value={gstStats.totalGst}
                    prefix="₹"
                    precision={0}
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>
            </Row>

            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={12}>
                <Card title="Business Information" size="small">
                  <Row gutter={16}>
                    <Col span={12}>
                      <div style={{ marginBottom: 16 }}>
                        <Text strong>Default State:</Text>
                        <br />
                        <Text>{gstStats.defaultState}</Text>
                      </div>
                      <div>
                        <Text strong>Business GSTIN:</Text>
                        <br />
                        <Text copyable>{gstStats.businessGstin}</Text>
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ marginBottom: 16 }}>
                        <Text strong>GST Rate Structure:</Text>
                        <br />
                        <Text>CGST: 9% | SGST: 9% | IGST: 18%</Text>
                      </div>
                      <div>
                        <Text strong>Compliance Status:</Text>
                        <br />
                        <Text type="warning">{gstStats.pendingReturns} pending returns</Text>
                      </div>
                    </Col>
                  </Row>
                </Card>
              </Col>
              <Col span={12}>
                <Card title="Quick Actions" size="small">
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Button 
                      type="primary" 
                      block 
                      icon={<CalculatorOutlined />}
                      onClick={() => setActiveTab('calculator')}
                    >
                      Calculate GST
                    </Button>
                    <Button 
                      block 
                      icon={<FileTextOutlined />}
                      onClick={() => setActiveTab('reports')}
                    >
                      View Reports
                    </Button>
                    <Button 
                      block 
                      icon={<SettingOutlined />}
                      onClick={() => setActiveTab('configuration')}
                    >
                      Manage Configurations
                    </Button>
                  </Space>
                </Card>
              </Col>
            </Row>

            {gstStats.pendingReturns > 0 && (
              <Alert
                message="Pending GST Returns"
                description={`You have ${gstStats.pendingReturns} pending GST return(s) that need to be filed. Please review the Reports tab for details.`}
                type="warning"
                showIcon
                action={
                  <Button size="small" type="primary" onClick={() => setActiveTab('reports')}>
                    View Reports
                  </Button>
                }
              />
            )}

            <Row gutter={16} style={{ marginTop: 24 }}>
              <Col span={24}>
                <Card title="GST System Features" size="small">
                  <Row gutter={16}>
                    <Col span={8}>
                      <div style={{ textAlign: 'center', padding: '16px' }}>
                        <SettingOutlined style={{ fontSize: '32px', color: '#1890ff', marginBottom: '8px' }} />
                        <div><Text strong>Configuration Management</Text></div>
                        <Text type="secondary">State-wise GST rates and business settings</Text>
                      </div>
                    </Col>
                    <Col span={8}>
                      <div style={{ textAlign: 'center', padding: '16px' }}>
                        <CalculatorOutlined style={{ fontSize: '32px', color: '#52c41a', marginBottom: '8px' }} />
                        <div><Text strong>GST Calculator</Text></div>
                        <Text type="secondary">Real-time GST calculation for bills</Text>
                      </div>
                    </Col>
                    <Col span={8}>
                      <div style={{ textAlign: 'center', padding: '16px' }}>
                        <FileTextOutlined style={{ fontSize: '32px', color: '#fa8c16', marginBottom: '8px' }} />
                        <div><Text strong>Reports & Compliance</Text></div>
                        <Text type="secondary">GSTR-1, GSTR-3B and compliance tracking</Text>
                      </div>
                    </Col>
                  </Row>
                </Card>
              </Col>
            </Row>
          </TabPane>

          <TabPane 
            tab={
              <span>
                <SettingOutlined />
                Configuration
              </span>
            } 
            key="configuration"
          >
            <GSTConfigurationPage />
          </TabPane>

          <TabPane 
            tab={
              <span>
                <CalculatorOutlined />
                Calculator
              </span>
            } 
            key="calculator"
          >
            <GSTCalculator />
          </TabPane>

          <TabPane 
            tab={
              <span>
                <FileTextOutlined />
                Reports
              </span>
            } 
            key="reports"
          >
            <GSTReportsPage />
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
};

export default GSTManagement;
