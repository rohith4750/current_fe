import React, { useState, useEffect } from 'react';
import {
  Card,
  Row,
  Col,
  Typography,
  Button,
  Space,
  Tooltip,
  Statistic,
  Progress,
  Alert,
  Spin,
  Avatar,
  Divider,
  Tag
} from 'antd';
import {
  LineChartOutlined,
  UserOutlined,
  InboxOutlined,
  FileTextOutlined,
  CreditCardOutlined,
  ScheduleOutlined,
  ReloadOutlined,
  DownloadOutlined,
  EyeOutlined,
  ThunderboltOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { useQuery } from 'react-query';
import { dashboardService } from '../../services';
import { DashboardData, DashboardSummary, DashboardSummaryEnhanced } from '../../types';
import Loading from '../../components/common/loading';

const { Title, Text } = Typography;

const Dashboard: React.FC = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch dashboard data
  const { data: dashboardData, isLoading, error, refetch } = useQuery(
    ['dashboard', refreshKey],
    dashboardService.getDashboardData,
    {
      refetchInterval: 300000, // Refresh every 5 minutes
      staleTime: 300000,
    }
  );

  // Fetch summary data
  const { data: summary } = useQuery(
    ['dashboard-summary', refreshKey],
    dashboardService.getDashboardSummary,
    {
      refetchInterval: 300000,
      staleTime: 300000,
    }
  );

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    refetch();
  };

  const handleExportReport = async () => {
    try {
      const blob = await dashboardService.exportDashboardReport('pdf');
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashboard-report-${new Date().toISOString().split('T')[0]}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export dashboard report:', error);
    }
  };

  if (isLoading) {
    return <Loading text="Loading dashboard..." size="large" />;
  }

  if (error) {
    return (
      <Alert
        message="Failed to load dashboard data"
        description="Please try again later."
        type="error"
        showIcon
        style={{ margin: 16 }}
      />
    );
  }

  const data = dashboardData as DashboardData;
  const summaryData = summary as DashboardSummaryEnhanced;

  return (
    <div style={{ 
      padding: 24, 
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', 
      minHeight: '100vh' 
    }}>
      {/* Header */}
      <Card
        style={{
          marginBottom: 24,
        background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
          border: 'none',
          borderRadius: 12,
        color: 'white',
        boxShadow: '0 10px 25px rgba(30, 64, 175, 0.15)'
        }}
        bodyStyle={{ padding: 24 }}
      >
        <Row justify="space-between" align="middle">
          <Col>
            <Row align="middle" gutter={16}>
              <Col>
                <Avatar 
                  size={48} 
                  icon={<LineChartOutlined />} 
                  style={{ backgroundColor: '#f59e0b' }}
                />
              </Col>
              <Col>
                <Title level={2} style={{ color: 'white', margin: 0, fontWeight: 700 }}>
              Dashboard
                </Title>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '18px' }}>
              ⚡ Powering Your Business Insights
                </Text>
              </Col>
            </Row>
          </Col>
          <Col>
            <Space>
          <Tooltip title="Refresh Data">
                <Button
                  type="text"
                  icon={<ReloadOutlined />}
              onClick={handleRefresh} 
                  style={{ color: 'white' }}
                  size="large"
                />
          </Tooltip>
          <Button
                type="primary"
                icon={<DownloadOutlined />}
            onClick={handleExportReport}
                style={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
                  border: 'none',
                  borderRadius: 8,
                }}
                size="large"
          >
            Export Report
          </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Summary Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
            background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
              color: 'white',
              borderRadius: 12,
              border: 'none',
            }}
            bodyStyle={{ padding: 24, textAlign: 'center' }}
          >
            <Avatar
              size={48}
              icon={<FileTextOutlined />}
              style={{ 
                backgroundColor: 'rgba(255,255,255,0.1)', 
                marginBottom: 16 
              }}
            />
            <Statistic
              title={<Text style={{ color: 'white', fontSize: '16px' }}>Today's Sales</Text>}
              value={summaryData?.today?.sales || 0}
              prefix="₹"
              valueStyle={{ color: 'white', fontSize: '28px', fontWeight: 700 }}
              formatter={(value) => value?.toLocaleString()}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
            background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
              color: 'white',
              borderRadius: 12,
              border: 'none',
            }}
            bodyStyle={{ padding: 24, textAlign: 'center' }}
          >
            <Avatar
              size={48}
              icon={<ShoppingCartOutlined />}
              style={{ 
                backgroundColor: 'rgba(255,255,255,0.1)', 
                marginBottom: 16 
              }}
            />
            <Statistic
              title={<Text style={{ color: 'white', fontSize: '16px' }}>Pending Payments</Text>}
              value={summaryData?.pendingPayments?.count || 0}
              valueStyle={{ color: 'white', fontSize: '28px', fontWeight: 700 }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
            background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
              color: 'white',
              borderRadius: 12,
              border: 'none',
            }}
            bodyStyle={{ padding: 24, textAlign: 'center' }}
          >
            <Avatar
              size={48}
              icon={<UserOutlined />}
              style={{ 
                backgroundColor: 'rgba(255,255,255,0.1)', 
                marginBottom: 16 
              }}
            />
            <Statistic
              title={<Text style={{ color: 'white', fontSize: '16px' }}>Total Customers</Text>}
              value={summaryData?.totalCustomers || 0}
              valueStyle={{ color: 'white', fontSize: '28px', fontWeight: 700 }}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
            color: 'white',
              borderRadius: 12,
              border: 'none',
            }}
            bodyStyle={{ padding: 24, textAlign: 'center' }}
          >
            <Avatar
              size={48}
              icon={<InboxOutlined />}
              style={{ 
                  backgroundColor: 'rgba(255,255,255,0.1)',
                marginBottom: 16 
              }}
            />
            <Statistic
              title={<Text style={{ color: 'white', fontSize: '16px' }}>Low Stock Products</Text>}
              value={summaryData?.lowStockProducts || 0}
              valueStyle={{ color: 'white', fontSize: '28px', fontWeight: 700 }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} md={6}>
          <Card
            style={{
              background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
              color: 'white',
              borderRadius: 12,
              border: 'none',
            }}
            bodyStyle={{ padding: 24, textAlign: 'center' }}
          >
            <Avatar
              size={48}
              icon={<InboxOutlined />}
              style={{ 
                backgroundColor: 'rgba(255,255,255,0.1)', 
                marginBottom: 16 
              }}
            />
            <Statistic
              title={<Text style={{ color: 'white', fontSize: '16px' }}>Total Products</Text>}
              value={summaryData?.totalProducts || 0}
              valueStyle={{ color: 'white', fontSize: '28px', fontWeight: 700 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Additional Summary Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={8}>
          <Card
            title={
              <Row align="middle" gutter={8}>
                <Col>
                  <CalendarOutlined style={{ color: '#1e40af', fontSize: 20 }} />
                </Col>
                <Col>
                  <Title level={5} style={{ margin: 0 }}>Monthly Summary</Title>
                </Col>
              </Row>
            }
            style={{ borderRadius: 12 }}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="Sales"
                  value={summaryData?.month?.sales || 0}
                  prefix="₹"
                  valueStyle={{ color: '#1e40af', fontSize: '24px', fontWeight: 600 }}
                  formatter={(value) => value?.toLocaleString()}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Orders"
                  value={summaryData?.month?.count || 0}
                  valueStyle={{ color: '#10b981', fontSize: '24px', fontWeight: 600 }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
        
        <Col xs={24} sm={12} md={8}>
          <Card
            title={
              <Row align="middle" gutter={8}>
                <Col>
                  <CalendarOutlined style={{ color: '#f59e0b', fontSize: 20 }} />
                </Col>
                <Col>
                  <Title level={5} style={{ margin: 0 }}>Yearly Summary</Title>
                </Col>
              </Row>
            }
            style={{ borderRadius: 12 }}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="Sales"
                  value={summaryData?.year?.sales || 0}
                  prefix="₹"
                  valueStyle={{ color: '#f59e0b', fontSize: '24px', fontWeight: 600 }}
                  formatter={(value) => value?.toLocaleString()}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Orders"
                  value={summaryData?.year?.count || 0}
                  valueStyle={{ color: '#8b5cf6', fontSize: '24px', fontWeight: 600 }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
        
        <Col xs={24} sm={12} md={8}>
          <Card
            title={
              <Row align="middle" gutter={8}>
                <Col>
                  <DollarOutlined style={{ color: '#ef4444', fontSize: 20 }} />
                </Col>
                <Col>
                  <Title level={5} style={{ margin: 0 }}>Pending Payments</Title>
                </Col>
              </Row>
            }
            style={{ borderRadius: 12 }}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Statistic
                  title="Amount"
                  value={summaryData?.pendingPayments?.amount || 0}
                  prefix="₹"
                  valueStyle={{ color: '#ef4444', fontSize: '24px', fontWeight: 600 }}
                  formatter={(value) => value?.toLocaleString()}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Count"
                  value={summaryData?.pendingPayments?.count || 0}
                  valueStyle={{ color: '#8b5cf6', fontSize: '24px', fontWeight: 600 }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Charts and Analytics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <Row justify="space-between" align="middle">
                <Col>
                  <Title level={4} style={{ margin: 0 }}>
                    Sales Overview
                  </Title>
                  <Text type="secondary">Monthly sales performance</Text>
                </Col>
                <Col>
                  <Space>
                    <Tag color="blue">This Month</Tag>
                    <Tag color="green">+12.5%</Tag>
                  </Space>
                </Col>
              </Row>
            }
            style={{ borderRadius: 12 }}
          >
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Text type="secondary">Chart component will be implemented here</Text>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title={
              <Row align="middle" gutter={8}>
                <Col>
                  <ThunderboltOutlined style={{ color: '#f59e0b', fontSize: 20 }} />
                </Col>
                <Col>
                  <Title level={4} style={{ margin: 0 }}>
                    Quick Stats
                  </Title>
                </Col>
              </Row>
            }
            style={{ borderRadius: 12 }}
          >
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div>
                <Text strong>Revenue Growth</Text>
                <Progress
                  percent={75}
                  strokeColor="#10b981"
                  showInfo={false}
                  style={{ marginTop: 8 }}
                />
                <Text type="secondary">+15.3% vs last month</Text>
              </div>

              <div>
                <Text strong>Customer Satisfaction</Text>
                <Progress
                  percent={92}
                  strokeColor="#3b82f6"
                  showInfo={false}
                  style={{ marginTop: 8 }}
                />
                <Text type="secondary">4.6/5.0 rating</Text>
              </div>

              <div>
                <Text strong>Inventory Turnover</Text>
                <Progress
                  percent={68}
                  strokeColor="#f59e0b"
                  showInfo={false}
                  style={{ marginTop: 8 }}
                />
                <Text type="secondary">Every 45 days</Text>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Recent Activity */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Row align="middle" gutter={8}>
                <Col>
                  <ScheduleOutlined style={{ color: '#3b82f6', fontSize: 20 }} />
                </Col>
                <Col>
                  <Title level={4} style={{ margin: 0 }}>
                    Recent Orders
                  </Title>
                </Col>
              </Row>
            }
            style={{ borderRadius: 12 }}
          >
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {data?.recentBills?.slice(0, 5).map((bill: any, index: number) => (
                <div key={index} style={{ 
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: index < 4 ? '1px solid #f0f0f0' : 'none'
                }}>
                  <div>
                    <Text strong>Bill #{bill.billNumber}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {bill.customerName} • {bill.date}
                    </Text>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <Text strong style={{ color: '#10b981' }}>
                      ₹{bill.totalAmount?.toLocaleString()}
                    </Text>
                    <br />
                    <Tag color={bill.status === 'paid' ? 'success' : 'processing'}>
                      {bill.status}
                    </Tag>
                  </div>
                </div>
              ))}
            </Space>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={
              <Row align="middle" gutter={8}>
                <Col>
                  <InboxOutlined style={{ color: '#f59e0b', fontSize: 20 }} />
                </Col>
                <Col>
                  <Title level={4} style={{ margin: 0 }}>
                    Stock Alerts
                  </Title>
                </Col>
              </Row>
            }
            style={{ borderRadius: 12 }}
          >
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {data?.topProducts?.slice(0, 5).map((product: any, index: number) => (
                <div key={index} style={{ 
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                  padding: '12px 0',
                  borderBottom: index < 4 ? '1px solid #f0f0f0' : 'none'
                }}>
                  <div>
                    <Text strong>{product.name}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                          {product.totalSold} units sold
                    </Text>
                  </div>
                  <div>
                    <Text strong style={{ color: '#10b981' }}>
                      ₹{product.totalRevenue?.toLocaleString()}
                    </Text>
                  </div>
                </div>
              ))}
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
