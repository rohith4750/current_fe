import React, { useState, useEffect } from 'react';
import {
  Card,
  Tabs,
  Typography,
  Row,
  Col,
  Statistic,
  Alert,
  Space,
  Button,
  Spin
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
import { useGSTCalculationEnhanced } from '../../hooks/useGSTCalculationEnhanced';
import { gstService } from '../../services/gst-service';
import GSTConfigurationPage from './configuration';
import GSTCalculator from './calculator';
import GSTReportsPage from './reports';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

const GSTManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [gstStats, setGstStats] = useState({
    totalConfigurations: 0,
    activeConfigurations: 0,
    defaultState: 'Maharashtra',
    businessGstin: '',
    totalSales: 0,
    totalGst: 0,
    pendingReturns: 0,
    loading: true
  });

  const { gstConfigs } = useGSTCalculationEnhanced();

  // Load GST statistics from backend
  useEffect(() => {
    const loadGSTStats = async () => {
      try {
        console.log('🔄 Loading GST statistics from backend...');
        
        // Load GST configurations
        const configs = await gstService.getGSTConfigsEnhanced();
        const activeConfigs = configs.filter(config => config.isActive);
        
        // Get business information (this would come from settings/business API)
        const businessInfo = {
          defaultState: 'Maharashtra', // This should come from business settings
          businessGstin: '27AAPFU0939F1Z5', // This should come from business settings
        };

        // Get sales and GST data (this would come from reports/sales API)
        let salesData = {
          totalSales: 0,
          totalGst: 0,
          pendingReturns: 0
        };
        
        try {
          salesData = await (gstService as any).getGSTStats();
        } catch (error) {
          console.warn('GST stats API not available, using default values');
        }

        setGstStats({
          totalConfigurations: configs.length,
          activeConfigurations: activeConfigs.length,
          defaultState: businessInfo.defaultState,
          businessGstin: businessInfo.businessGstin,
          totalSales: salesData.totalSales,
          totalGst: salesData.totalGst,
          pendingReturns: salesData.pendingReturns,
          loading: false
        });

        console.log('✅ GST statistics loaded successfully:', {
          totalConfigurations: configs.length,
          activeConfigurations: activeConfigs.length,
          totalSales: salesData.totalSales,
          totalGst: salesData.totalGst
        });
      } catch (error) {
        console.error('❌ Failed to load GST statistics:', error);
        setGstStats(prev => ({ ...prev, loading: false }));
      }
    };

    loadGSTStats();
  }, []);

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
                    value={gstStats.loading ? 0 : gstStats.totalConfigurations}
                    prefix={<SettingOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                    loading={gstStats.loading}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Active Configurations"
                    value={gstStats.loading ? 0 : gstStats.activeConfigurations}
                    prefix={<CheckCircleOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                    loading={gstStats.loading}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Total Sales (Period)"
                    value={gstStats.loading ? 0 : gstStats.totalSales}
                    prefix="₹"
                    precision={0}
                    valueStyle={{ color: '#fa8c16' }}
                    loading={gstStats.loading}
                  />
                </Card>
              </Col>
              <Col span={6}>
                <Card>
                  <Statistic
                    title="Total GST Collected"
                    value={gstStats.loading ? 0 : gstStats.totalGst}
                    prefix="₹"
                    precision={0}
                    valueStyle={{ color: '#722ed1' }}
                    loading={gstStats.loading}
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
                        <Text>
                          {gstStats.loading ? (
                            <Spin size="small" />
                          ) : (
                            gstConfigs.length > 0 ? (
                              gstConfigs.map((config, index) => {
                                const rate = config.gstType === 'cgst_sgst' 
                                  ? `${config.cgstRate + config.sgstRate}%` 
                                  : `${config.igstRate}%`;
                                return (
                                  <span key={config.id}>
                                    {config.gstType === 'cgst_sgst' 
                                      ? `CGST: ${config.cgstRate}% | SGST: ${config.sgstRate}%` 
                                      : `IGST: ${config.igstRate}%`
                                    }
                                    {index < gstConfigs.length - 1 ? ' | ' : ''}
                                  </span>
                                );
                              })
                            ) : (
                              'No configurations available'
                            )
                          )}
                        </Text>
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
