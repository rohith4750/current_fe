import React, { useState, useMemo } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Select,
  Space,
  Modal,
  Form,
  InputNumber,
  Switch,
  Tag,
  Tooltip,
  message,
  Row,
  Col,
  Typography,
  Avatar,
  Alert,
  Statistic,
  Progress,
  Badge,
  Divider,
  List,
  Tabs,
  DatePicker,
  TimePicker
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  CreditCardOutlined,
  FileTextOutlined,
  DownloadOutlined,
  ReloadOutlined,
  MailOutlined,
  PrinterOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined,
  RiseOutlined,
  FallOutlined,
  BankOutlined,
  CalendarOutlined
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { paymentService, billService, customerService } from '../../services';
import { Payment as PaymentType, Bill, Customer, CreatePaymentData } from '../../types';
import Loading from '../../components/common/loading';

interface PaymentFormData {
  billId: string;
  amount: number;
  paymentMethod: 'cash' | 'card' | 'bank_transfer' | 'upi';
  reference: string;
  notes?: string;
  paymentDate: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`payment-tabpanel-${index}`}
      aria-labelledby={`payment-tab-${index}`}
      {...other}
    >
      {value === index && <div style={{ padding: 16 }}>{children}</div>}
    </div>
  );
}

const Payments: React.FC = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterMethod, setFilterMethod] = useState<string>('all');
  const [tabValue, setTabValue] = useState(0);
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentType | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<PaymentType | null>(null);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  
  // Payment Form State
  const [paymentForm] = Form.useForm<PaymentFormData>();

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch payments with pagination and filters
  const { data: paymentsData, isLoading, error } = useQuery(
    ['payments', page, rowsPerPage, filterStatus, filterMethod],
    async () => {
      console.log('🚀 Fetching payments with params:', {
      page: page + 1,
      limit: rowsPerPage,
        status: filterStatus === 'all' ? undefined : filterStatus as 'pending' | 'completed' | 'failed',
        paymentMethod: filterMethod === 'all' ? undefined : filterMethod as 'cash' | 'card' | 'bank_transfer' | 'upi'
      });
      
      const result = await paymentService.getPayments({
        page: page + 1,
        limit: rowsPerPage,
        status: filterStatus === 'all' ? undefined : filterStatus as 'pending' | 'completed' | 'failed',
        paymentMethod: filterMethod === 'all' ? undefined : filterMethod as 'cash' | 'card' | 'bank_transfer' | 'upi'
      });
      
      console.log('📥 Payments API response:', result);
      return result;
    },
    {
      keepPreviousData: true,
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch bills for form
  const { data: bills } = useQuery(
    ['bills'],
    async () => {
      console.log('🚀 Fetching bills...');
      
      const result = await billService.getBills({ limit: 100 });
      
      console.log('📥 Bills API response:', result);
      return result;
    },
    {
      staleTime: 600000, // 10 minutes
    }
  );

  // Fetch customers for form
  const { data: customers } = useQuery(
    ['customers'],
    async () => {
      console.log('🚀 Fetching customers...');
      
      const result = await customerService.getCustomers({ limit: 100 });
      
      console.log('📥 Customers API response:', result);
      return result;
    },
    {
      staleTime: 600000, // 10 minutes
    }
  );

  // Ensure bills is always an array with additional safety checks
  const safeBills: Bill[] = React.useMemo(() => {
    console.log('🔍 Processing bills:', bills);
    
    if (Array.isArray(bills)) {
      console.log('✅ Bills is array:', bills);
      return bills;
    }
    if (bills && typeof bills === 'object' && bills !== null) {
      const data = bills as any;
      console.log('📋 Bills object structure:', data);
      
      // Check for different possible structures
      if ('bills' in data && Array.isArray(data.bills)) {
        console.log('✅ Found bills array:', data.bills);
        return data.bills;
      }
      if ('data' in data && Array.isArray(data.data)) {
        console.log('✅ Found data array:', data.data);
        return data.data;
      }
    }
    // Fallback to empty array if all else fails
    console.log('❌ No valid bills structure found, using empty array');
    return [];
  }, [bills]);

  // Ensure customers is always an array with additional safety checks
  const safeCustomers: Customer[] = React.useMemo(() => {
    console.log('🔍 Processing customers:', customers);
    
    if (Array.isArray(customers)) {
      console.log('✅ Customers is array:', customers);
      return customers;
    }
    if (customers && typeof customers === 'object' && customers !== null) {
      const data = customers as any;
      console.log('📋 Customers object structure:', data);
      
      // Check for different possible structures
      if ('customers' in data && Array.isArray(data.customers)) {
        console.log('✅ Found customers array:', data.customers);
        return data.customers;
      }
      if ('data' in data && Array.isArray(data.data)) {
        console.log('✅ Found data array:', data.data);
        return data.data;
      }
    }
    // Fallback to empty array if all else fails
    console.log('❌ No valid customers structure found, using empty array');
    return [];
  }, [customers]);

  // Create payment mutation
  const createPaymentMutation = useMutation(
    paymentService.createPayment,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['payments']);
        setSnackbar({
          open: true,
          message: 'Payment created successfully!',
          severity: 'success'
        });
        handleClosePaymentDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to create payment',
          severity: 'error'
        });
      }
    }
  );

  // Update payment mutation
  const updatePaymentMutation = useMutation(
    ({ id, ...paymentData }: { id: string } & Partial<CreatePaymentData>) => 
      paymentService.updatePayment(id, paymentData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['payments']);
        setSnackbar({
          open: true,
          message: 'Payment updated successfully!',
          severity: 'success'
        });
        handleClosePaymentDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to update payment',
          severity: 'error'
        });
      }
    }
  );

  // Delete payment mutation
  const deletePaymentMutation = useMutation(
    paymentService.deletePayment,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['payments']);
        setSnackbar({
          open: true,
          message: 'Payment deleted successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to delete payment',
          severity: 'error'
        });
      }
    }
  );

  const handleTabChange = (newValue: number) => {
    setTabValue(newValue);
  };

  const handleOpenPaymentDialog = () => {
    paymentForm.resetFields();
      setEditingPayment(null);
    setOpenPaymentDialog(true);
  };

  const handleClosePaymentDialog = () => {
    setOpenPaymentDialog(false);
    setEditingPayment(null);
  };

  const handleEditPayment = (payment: PaymentType) => {
    setEditingPayment(payment);
    paymentForm.setFieldsValue({
      billId: payment.billId,
      amount: payment.amount,
      paymentMethod: payment.paymentMethod,
      reference: payment.reference,
      notes: payment.notes,
      paymentDate: payment.paymentDate
    });
    setOpenPaymentDialog(true);
  };

  const handlePaymentSubmit = async () => {
    try {
      const values = await paymentForm.validateFields();
      
      if (editingPayment) {
        await updatePaymentMutation.mutateAsync({
          id: editingPayment.id,
          ...values
        });
      } else {
        await createPaymentMutation.mutateAsync(values);
      }
    } catch (error) {
      console.error('Payment submission error:', error);
    }
  };

  const handleDeletePayment = async (payment: PaymentType) => {
    if (window.confirm(`Are you sure you want to delete payment ${payment.reference}?`)) {
      try {
        await deletePaymentMutation.mutateAsync(payment.id);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handleViewPayment = (payment: PaymentType) => {
    setSelectedPayment(payment);
    setOpenViewDialog(true);
  };

  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setSelectedPayment(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'pending': return 'warning';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircleOutlined style={{ color: '#52c41a' }} />;
      case 'pending': return <ExclamationCircleOutlined style={{ color: '#faad14' }} />;
      case 'failed': return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;
      default: return <FileTextOutlined style={{ color: '#1890ff' }} />;
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'cash': return <BankOutlined />;
      case 'card': return <CreditCardOutlined />;
      case 'bank_transfer': return <BankOutlined />;
      case 'upi': return <CreditCardOutlined />;
      default: return <CreditCardOutlined />;
    }
  };

  const filteredPayments = useMemo(() => {
    console.log('🔍 Processing payments data:', paymentsData);
    
    if (!paymentsData?.data) {
      console.log('❌ No payments data available');
      return [];
    }
    
    console.log('✅ Payments data found:', paymentsData.data);
    console.log('📊 Payments pagination:', paymentsData.pagination);
    
    return paymentsData.data;
  }, [paymentsData]);

  if (isLoading) {
    return <Loading text="Loading payments..." size="large" />;
  }

  if (error) {
    return (
      <Alert
        message="Failed to load payments. Please try again."
        type="error"
        style={{ margin: 16 }}
      />
    );
  }

  return (
    <div style={{ 
      padding: 24, 
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', 
      minHeight: '100vh' 
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        padding: 24,
        borderRadius: 8,
        color: 'white',
        boxShadow: '0 10px 25px rgba(16, 185, 129, 0.15)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ 
            width: 48, 
            height: 48, 
            backgroundColor: '#f59e0b', 
            borderRadius: 8, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            marginRight: 16
          }}>
            <CreditCardOutlined style={{ fontSize: 24, color: 'white' }} />
          </div>
          <div>
            <Typography.Title level={2} style={{ fontWeight: 700, marginBottom: 8, color: 'white', margin: 0 }}>
              Payment Management
            </Typography.Title>
            <Typography.Text style={{ opacity: 0.9, fontSize: '1.125rem', color: 'white' }}>
              💳 Track and manage all payment transactions
            </Typography.Text>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenPaymentDialog}
            style={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
              border: 'none',
              height: 40
            }}
          >
            New Payment
          </Button>
        </div>
      </div>

      {/* Payment Creation Tabs */}
      <Card style={{ marginBottom: 24 }}>
        <Tabs activeKey={tabValue.toString()} onChange={(key) => handleTabChange(parseInt(key))}>
          <Tabs.TabPane tab="Payment Form" key="0">
            <TabPanel value={tabValue} index={0}>
              {/* Payment Form */}
              <Form
                form={paymentForm}
                layout="vertical"
                onFinish={handlePaymentSubmit}
                style={{ maxWidth: 800, margin: '0 auto' }}
              >
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      name="billId"
                      label="Bill"
                      rules={[{ required: true, message: 'Please select a bill' }]}
                    >
                      <Select
                        placeholder="Select a bill"
                        showSearch
                        filterOption={(input, option) =>
                          String(option?.children || '').toLowerCase().indexOf(input.toLowerCase()) >= 0
                        }
                      >
                        {safeBills.map((bill) => (
                          <Select.Option key={bill.id} value={bill.id}>
                            {bill.billNumber} - {bill.customer?.name || 'Unknown Customer'}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="amount"
                      label="Amount"
                      rules={[{ required: true, message: 'Please enter amount' }]}
                    >
                      <InputNumber
                        placeholder="Enter amount"
                        min={0}
                        step={0.01}
                        style={{ width: '100%' }}
                        prefix="₹"
                      />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      name="paymentMethod"
                      label="Payment Method"
                      rules={[{ required: true, message: 'Please select payment method' }]}
                    >
                      <Select placeholder="Select payment method">
                        <Select.Option value="cash">Cash</Select.Option>
                        <Select.Option value="card">Card</Select.Option>
                        <Select.Option value="bank_transfer">Bank Transfer</Select.Option>
                        <Select.Option value="upi">UPI</Select.Option>
                      </Select>
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="paymentDate"
                      label="Payment Date"
                      rules={[{ required: true, message: 'Please select payment date' }]}
                    >
                      <DatePicker
                        style={{ width: '100%' }}
                        placeholder="Select payment date"
                      />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item
                      name="reference"
                      label="Reference Number"
                      rules={[{ required: true, message: 'Please enter reference number' }]}
                    >
                      <Input placeholder="Enter reference number" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item
                      name="notes"
                      label="Notes"
                    >
                      <Input.TextArea placeholder="Enter notes (optional)" rows={3} />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item>
                  <Button type="primary" htmlType="submit" size="large">
                    {editingPayment ? 'Update Payment' : 'Create Payment'}
                  </Button>
                </Form.Item>
              </Form>
            </TabPanel>
          </Tabs.TabPane>
        </Tabs>
      </Card>

      {/* Payments Table */}
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <CreditCardOutlined style={{ fontSize: 24, color: '#10b981' }} />
            <span>Payments</span>
          </div>
        }
        extra={
          <Space>
            <Input
                  placeholder="Search payments..."
              prefix={<SearchOutlined />}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: 300 }}
            />
                  <Select
              placeholder="Filter by status"
                    value={filterStatus}
              onChange={setFilterStatus}
              style={{ width: 150 }}
              allowClear
            >
              <Select.Option value="completed">Completed</Select.Option>
              <Select.Option value="pending">Pending</Select.Option>
              <Select.Option value="failed">Failed</Select.Option>
                  </Select>
                  <Select
              placeholder="Filter by method"
                    value={filterMethod}
              onChange={setFilterMethod}
              style={{ width: 150 }}
              allowClear
            >
              <Select.Option value="cash">Cash</Select.Option>
              <Select.Option value="card">Card</Select.Option>
              <Select.Option value="bank_transfer">Bank Transfer</Select.Option>
              <Select.Option value="upi">UPI</Select.Option>
                  </Select>
            <Button
              icon={<ReloadOutlined />}
                  onClick={() => queryClient.invalidateQueries(['payments'])}
                >
                  Refresh
            </Button>
          </Space>
        }
        style={{ marginBottom: 24 }}
      >
        <Table
          dataSource={filteredPayments}
          columns={[
            {
              title: 'Reference',
              dataIndex: 'reference',
              key: 'reference',
              render: (text) => <Typography.Text strong>{text}</Typography.Text>
            },
            {
              title: 'Bill',
              dataIndex: 'bill',
              key: 'bill',
              render: (bill) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileTextOutlined style={{ color: '#1890ff' }} />
                  <div>
                    <div>{bill?.billNumber}</div>
                    <Typography.Text type="secondary">{bill?.customer?.name}</Typography.Text>
                  </div>
                </div>
              )
            },
            {
              title: 'Amount',
              dataIndex: 'amount',
              key: 'amount',
              render: (amount) => (
                <Typography.Text strong style={{ color: '#10b981' }}>
                  ₹{amount?.toLocaleString()}
                </Typography.Text>
              )
            },
            {
              title: 'Method',
              dataIndex: 'paymentMethod',
              key: 'paymentMethod',
              render: (method) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {getMethodIcon(method)}
                  <span>{method?.replace('_', ' ').toUpperCase()}</span>
                </div>
              )
            },
            {
              title: 'Date',
              dataIndex: 'paymentDate',
              key: 'paymentDate',
              render: (date) => new Date(date).toLocaleDateString()
            },
            {
              title: 'Status',
              dataIndex: 'status',
              key: 'status',
              render: (status: string) => {
                const statusConfig: Record<string, { color: string; text: string }> = {
                  completed: { color: 'success', text: 'Completed' },
                  pending: { color: 'warning', text: 'Pending' },
                  failed: { color: 'error', text: 'Failed' }
                };
                const config = statusConfig[status] || { color: 'default', text: status };
                return <Tag color={config.color}>{config.text}</Tag>;
              }
            },
            {
              title: 'Actions',
              key: 'actions',
              render: (_, record) => (
                <Space>
                  <Button
                    type="text"
                    icon={<EyeOutlined />}
                    onClick={() => handleViewPayment(record)}
                  />
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={() => handleEditPayment(record)}
                  />
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => handleDeletePayment(record)}
                  />
                </Space>
              )
            }
          ]}
          pagination={{
            current: page + 1,
            pageSize: rowsPerPage,
            total: paymentsData?.pagination?.total || 0,
            onChange: (page) => setPage(page - 1),
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} payments`
          }}
          rowKey="id"
        />
      </Card>

      {/* Payment Dialog */}
      <Modal
        title={editingPayment ? 'Edit Payment' : 'Create Payment'}
        open={openPaymentDialog}
        onCancel={handleClosePaymentDialog}
        footer={null}
        width={800}
      >
        <Form
          form={paymentForm}
          layout="vertical"
          onFinish={handlePaymentSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="billId"
                    label="Bill"
                rules={[{ required: true, message: 'Please select a bill' }]}
              >
                <Select
                  placeholder="Select a bill"
                  showSearch
                  filterOption={(input, option) =>
                    String(option?.children || '').toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {safeBills.map((bill) => (
                    <Select.Option key={bill.id} value={bill.id}>
                      {bill.billNumber} - {bill.customer?.name || 'Unknown Customer'}
                    </Select.Option>
                  ))}
                  </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="Amount"
                rules={[{ required: true, message: 'Please enter amount' }]}
              >
                <InputNumber
                  placeholder="Enter amount"
                  min={0}
                  step={0.01}
                  style={{ width: '100%' }}
                  prefix="₹"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="paymentMethod"
                    label="Payment Method"
                rules={[{ required: true, message: 'Please select payment method' }]}
              >
                <Select placeholder="Select payment method">
                  <Select.Option value="cash">Cash</Select.Option>
                  <Select.Option value="card">Card</Select.Option>
                  <Select.Option value="bank_transfer">Bank Transfer</Select.Option>
                  <Select.Option value="upi">UPI</Select.Option>
                  </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="paymentDate"
                  label="Payment Date"
                rules={[{ required: true, message: 'Please select payment date' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  placeholder="Select payment date"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="reference"
                label="Reference Number"
                rules={[{ required: true, message: 'Please enter reference number' }]}
              >
                <Input placeholder="Enter reference number" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="notes"
                  label="Notes"
              >
                <Input.TextArea placeholder="Enter notes (optional)" rows={3} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button type="primary" htmlType="submit" size="large">
              {editingPayment ? 'Update Payment' : 'Create Payment'}
          </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Payment Dialog */}
      <Modal
        title="Payment Details"
        open={openViewDialog}
        onCancel={handleCloseViewDialog}
        footer={null}
        width={600}
      >
        {selectedPayment && (
          <div>
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={12}>
                <Statistic
                  title="Reference"
                  value={selectedPayment.reference}
                  prefix={<CreditCardOutlined />}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Amount"
                  value={selectedPayment.amount}
                  prefix="₹"
                  precision={2}
                />
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Typography.Text strong>Payment Method:</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  {getMethodIcon(selectedPayment.paymentMethod)}
                  <span style={{ marginLeft: 8 }}>
                    {selectedPayment.paymentMethod?.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              </Col>
              <Col span={12}>
                <Typography.Text strong>Status:</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  <Tag color={getStatusColor(selectedPayment.status)}>
                    {selectedPayment.status}
                  </Tag>
                </div>
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Typography.Text strong>Payment Date:</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  {new Date(selectedPayment.paymentDate).toLocaleDateString()}
                </div>
              </Col>
              <Col span={12}>
                <Typography.Text strong>Created:</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  {new Date(selectedPayment.createdAt).toLocaleString()}
                </div>
              </Col>
            </Row>
            
            {selectedPayment.notes && (
              <>
                <Divider />
                <Typography.Text strong>Notes:</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  {selectedPayment.notes}
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      {/* Snackbar for notifications */}
        <Alert
        message={snackbar.message}
        type={snackbar.severity}
        style={{ margin: 16 }}
        closable
        afterClose={() => setSnackbar({ ...snackbar, open: false })}
      />

      {/* Floating Action Button for mobile */}
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={handleOpenPaymentDialog}
        style={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          display: 'none',
          background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
          border: 'none',
          height: 48,
          width: 48,
          borderRadius: 24,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
        }}
      />
    </div>
  );
};

export default Payments;
