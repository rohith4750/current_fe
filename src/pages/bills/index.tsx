import React, { useState, useMemo, useEffect } from 'react';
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
  Tag,
  Tooltip,
  message,
  Row,
  Col,
  Typography,
  Avatar,
  Divider,
  Tabs,
  DatePicker,
  Spin
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FileTextOutlined,
  DownloadOutlined,
  ReloadOutlined,
  PrinterOutlined,
  UserOutlined,
  CalculatorOutlined
} from '@ant-design/icons';
import { Bill, Customer, StockItem } from '../../types';
import { stockService, productService, billService } from '../../services';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

// No static mock data - we'll use the actual API

const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'John Doe',
    phone: '9876543210',
    email: 'john@example.com',
    address: '123 Main St',
    type: 'regular',
    currentBalance: 0,
    gstNumber: '27AAPFU0939F1Z5',
    panNumber: 'AAPFU0939F',
    isActive: true,
    createdAt: '',
    updatedAt: ''
  }
];

// Sample data for testing when API is not available
const sampleStockItems: StockItem[] = [
  {
    id: '1',
    name: 'Single Pole Switch',
    sku: 'SPS001',
    categoryId: '1',
    category: { id: '1', name: 'Switches', description: 'Electrical switches', isActive: true, createdAt: '', updatedAt: '' },
    costPrice: 25,
    sellingPrice: 35,
    currentStock: 101,
    minimumStock: 10,
    description: 'Single pole electrical switch',
    unit: 'piece',
    isGstApplicable: true,
    gstRate: 18,
    isLowStock: false,
    stockValue: 3535,
    isActive: true,
    createdAt: '',
    updatedAt: ''
  },
  {
    id: '2',
    name: 'Double Pole Switch',
    sku: 'DPS002',
    categoryId: '1',
    category: { id: '1', name: 'Switches', description: 'Electrical switches', isActive: true, createdAt: '', updatedAt: '' },
    costPrice: 40,
    sellingPrice: 55,
    currentStock: 75,
    minimumStock: 10,
    description: 'Double pole electrical switch',
    unit: 'piece',
    isGstApplicable: true,
    gstRate: 18,
    isLowStock: false,
    stockValue: 4125,
    isActive: true,
    createdAt: '',
    updatedAt: ''
  },
  {
    id: '3',
    name: 'MCB 16A',
    sku: 'MCB001',
    categoryId: '2',
    category: { id: '2', name: 'Circuit Breakers', description: 'Miniature circuit breakers', isActive: true, createdAt: '', updatedAt: '' },
    costPrice: 120,
    sellingPrice: 180,
    currentStock: 25,
    minimumStock: 5,
    description: '16A Miniature Circuit Breaker',
    unit: 'piece',
    isGstApplicable: true,
    gstRate: 18,
    isLowStock: false,
    stockValue: 4500,
    isActive: true,
    createdAt: '',
    updatedAt: ''
  }
];

// Initialize with empty array - we'll load real bills from API
const mockBills: Bill[] = [];

const Bills: React.FC = () => {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [tabValue, setTabValue] = useState(0);
  const [openQuickBillDialog, setOpenQuickBillDialog] = useState(false);
  const [openNormalBillDialog, setOpenNormalBillDialog] = useState(false);
  const [openPrintPreviewDialog, setOpenPrintPreviewDialog] = useState(false);
  const [selectedBillForPrint, setSelectedBillForPrint] = useState<Bill | null>(null);
  
  // Bills State
  const [bills, setBills] = useState<Bill[]>([]);
  const [loadingBills, setLoadingBills] = useState(false);
  
  // Stock Items State
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [loadingStockItems, setLoadingStockItems] = useState(false);
  
  // Quick Bill Form State
  const [quickBillForm] = Form.useForm();
  const [normalBillForm] = Form.useForm();

  // Load bills and stock items on component mount
  useEffect(() => {
    loadBills();
    loadStockItems();
  }, [page, rowsPerPage, searchQuery, filterStatus]);

  const loadBills = async () => {
    try {
      setLoadingBills(true);
      console.log('🔍 Loading bills with params:', { page, limit: rowsPerPage, status: filterStatus === 'all' ? undefined : filterStatus });
      
      const response = await billService.getBills({
        page,
        limit: rowsPerPage,
        status: filterStatus === 'all' ? undefined : filterStatus
      });
      
      console.log('📥 Bills API response:', response);
      setBills(response.data || []);
    } catch (error: any) {
      console.error('❌ Failed to load bills:', error);
      console.error('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url
      });
      
      // Show more specific error message
      if (error.response?.status === 404) {
        message.error('Bills API endpoint not found. Please check if the backend is running.');
      } else if (error.response?.status === 401) {
        message.error('Unauthorized. Please check your authentication.');
      } else if (error.response?.status === 500) {
        message.error('Server error. Please try again later.');
      } else {
        message.error(`Failed to load bills: ${error.message || 'Unknown error'}`);
      }
      
      // For now, set empty array - you can add sample data here if needed
      setBills([]);
    } finally {
      setLoadingBills(false);
    }
  };

  const loadStockItems = async () => {
    try {
      setLoadingStockItems(true);
      console.log('🔍 Loading stock items...');
      
      const response = await stockService.getStockItems({ limit: 100 });
      console.log('📥 Stock items API response:', response);
      setStockItems(response.data || []);
    } catch (error: any) {
      console.error('❌ Failed to load stock items:', error);
      console.error('❌ Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        url: error.config?.url
      });
      
      // Show more specific error message
      if (error.response?.status === 404) {
        message.error('Products API endpoint not found. Please check if the backend is running.');
      } else if (error.response?.status === 401) {
        message.error('Unauthorized. Please check your authentication.');
      } else if (error.response?.status === 500) {
        message.error('Server error. Please try again later.');
      } else {
        message.error(`Failed to load products: ${error.message || 'Unknown error'}`);
      }
      
      // Fallback to sample data if API fails (for testing purposes)
      console.log('⚠️ Using sample data as fallback');
      setStockItems(sampleStockItems);
    } finally {
      setLoadingStockItems(false);
    }
  };

  // Filtered bills
  const filteredBills = useMemo(() => {
    console.log('🔍 Filtering bills, bills state:', bills);
    let filtered = bills || [];
    console.log('🔍 Filtered array:', filtered);
    
    if (searchQuery) {
      filtered = filtered.filter(bill => 
        bill.billNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (bill.customerName && bill.customerName.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    return filtered;
  }, [bills, searchQuery]);

  const handleQuickBillSubmit = async (values: any) => {
    try {
      console.log('🚀 Quick Bill Data:', values);
      
      // Ensure items array exists
      const items = values.items || [];
      if (items.length === 0) {
        message.error('Please add at least one item to the bill');
        return;
      }
      
      // Validate stock availability
      for (const item of items) {
        const stockItem = (stockItems || []).find(s => s.id === item.stockItemId);
        if (stockItem && item.quantity > stockItem.currentStock) {
          message.error(`Insufficient stock for ${stockItem.name}. Available: ${stockItem.currentStock}, Requested: ${item.quantity}`);
          return;
        }
      }
      
      // Calculate totals
      const subtotal = items.reduce((sum: number, item: any) => 
        sum + ((item.quantity || 0) * (item.unitPrice || 0)), 0
      );
      const discount = values.discountAmount || 0;
      const taxableValue = subtotal - discount;
      
      // Calculate GST (18% default)
      const gstRate = 18;
      const gstAmount = (taxableValue * gstRate) / 100;
      const cgstAmount = gstAmount / 2;
      const sgstAmount = gstAmount / 2;
      const totalAmount = taxableValue + gstAmount;
      
      const newBill: Bill = {
        id: `BILL${Date.now()}`,
        billNumber: `BILL${Date.now()}`,
        type: 'quick',
        customerName: values.customerName,
        customerPhone: values.customerPhone,
        createdById: '1',
        createdBy: {
          id: '1',
          firstName: 'Admin',
          lastName: 'User',
          email: 'admin@example.com',
          phone: '1234567890',
          role: 'admin',
          isActive: true,
          baseSalary: 0,
          currentSalary: 0,
          joiningDate: new Date().toISOString(),
          address: 'Admin Address',
          emergencyContact: 'Admin Contact',
          fullName: 'Admin User',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        billDate: new Date().toISOString(),
        paymentMode: values.paymentMode,
        subtotal,
        discountAmount: discount,
        cgstAmount,
        sgstAmount,
        igstAmount: 0,
        totalAmount,
        paidAmount: totalAmount,
        balanceAmount: 0,
        paymentStatus: 'completed',
        status: 'paid',
        isGstInvoice: true,
        items: items.map((item: any, index: number) => ({
          id: `${index + 1}`,
          stockItemId: item.stockItemId,
          stockItem: (stockItems || []).find(s => s.id === item.stockItemId) || null,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.quantity * item.unitPrice,
          cgstRate: 9,
          cgstAmount: (item.quantity * item.unitPrice * 9) / 100,
          sgstRate: 9,
          sgstAmount: (item.quantity * item.unitPrice * 9) / 100,
          igstRate: 0,
          igstAmount: 0,
          cessRate: 0,
          cessAmount: 0,
          totalAmount: (item.quantity * item.unitPrice * 1.18)
        })),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // Create the bill using the API
      const createdBill = await billService.createQuickBill({
        customerName: values.customerName,
        customerPhone: values.customerPhone,
        paymentMode: values.paymentMode,
        paymentStatus: 'completed',
        items: items,
        discountAmount: values.discountAmount || 0
      });
      
      // Add the new bill to the list
      setBills(prevBills => [createdBill, ...prevBills]);
      message.success('Quick bill generated successfully!');
      setOpenQuickBillDialog(false);
      quickBillForm.resetFields();
    } catch (error) {
      console.error('Quick bill submission error:', error);
      message.error('Failed to generate quick bill');
    }
  };

  const handleNormalBillSubmit = async (values: any) => {
    try {
      console.log('🚀 Normal Bill Data:', values);
      message.success('Normal bill created successfully!');
      setOpenNormalBillDialog(false);
      normalBillForm.resetFields();
    } catch (error) {
      console.error('Normal bill submission error:', error);
      message.error('Failed to create normal bill');
    }
  };

  const handlePrintPreview = (bill: Bill) => {
    setSelectedBillForPrint(bill);
    setOpenPrintPreviewDialog(true);
  };

  const handleDelete = async (bill: Bill) => {
    try {
      await billService.deleteBill(bill.id);
      setBills(prevBills => prevBills.filter(b => b.id !== bill.id));
      message.success('Bill deleted successfully!');
    } catch (error) {
      console.error('Failed to delete bill:', error);
      message.error('Failed to delete bill');
    }
  };

  const columns = [
    {
      title: 'Bill No',
      dataIndex: 'billNumber',
      key: 'billNumber',
      render: (text: string) => <Text strong>{text}</Text>
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_: any, record: Bill) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar icon={<UserOutlined />} />
          <div>
            <div>{record.customerName || record.customer?.name || 'Unknown'}</div>
            <Text type="secondary">{record.customerPhone || record.customer?.phone}</Text>
          </div>
        </div>
      )
    },
    {
      title: 'Date',
      dataIndex: 'billDate',
      key: 'billDate',
      render: (date: string) => new Date(date).toLocaleDateString()
    },
    {
      title: 'Amount',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (amount: number) => (
        <Text strong style={{ color: '#1890ff' }}>
          ₹{amount?.toLocaleString()}
        </Text>
      )
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusConfig: Record<string, { color: string; text: string }> = {
          paid: { color: 'success', text: 'Paid' },
          pending: { color: 'warning', text: 'Pending' },
          cancelled: { color: 'error', text: 'Cancelled' }
        };
        const config = statusConfig[status] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: Bill) => (
        <Space>
          <Tooltip title="View/Print">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handlePrintPreview(record)}
            />
          </Tooltip>
          <Tooltip title="Delete">
            <Button
              type="text"
              size="small"
              icon={<DeleteOutlined />}
              danger
              onClick={() => handleDelete(record)}
            />
          </Tooltip>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <FileTextOutlined style={{ fontSize: 24, color: '#1890ff' }} />
            <span>Bill Management</span>
          </div>
        }
        extra={
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setOpenQuickBillDialog(true)}
            >
              Quick Bill
            </Button>
            <Button
              icon={<PlusOutlined />}
              onClick={() => setOpenNormalBillDialog(true)}
            >
              Normal Bill
            </Button>
          </Space>
        }
        style={{ marginBottom: 24 }}
      >
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={8}>
            <Search
              placeholder="Search bills..."
              prefix={<SearchOutlined />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </Col>
          <Col span={8}>
            <Select
              placeholder="Filter by status"
              value={filterStatus}
              onChange={setFilterStatus}
              style={{ width: '100%' }}
              allowClear
            >
              <Option value="all">All Status</Option>
              <Option value="paid">Paid</Option>
              <Option value="pending">Pending</Option>
              <Option value="cancelled">Cancelled</Option>
            </Select>
          </Col>
          <Col span={8}>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                setSearchQuery('');
                setFilterStatus('all');
              }}
            >
              Reset Filters
            </Button>
          </Col>
        </Row>

        {/* Bills Table */}
        <Table
          dataSource={filteredBills || []}
          columns={columns}
          rowKey={(record) => record.id || `bill-${record.billNumber || Date.now()}`}
          loading={loadingBills}
          pagination={{
            current: page,
            pageSize: rowsPerPage,
            total: (filteredBills || []).length,
            onChange: (page) => setPage(page),
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} bills`
          }}
        />
      </Card>

      {/* Quick Bill Dialog */}
      <Modal
        title="Create Quick Bill"
        open={openQuickBillDialog}
        onCancel={() => setOpenQuickBillDialog(false)}
        footer={null}
        width={800}
      >
        <Form
          form={quickBillForm}
          layout="vertical"
          onFinish={handleQuickBillSubmit}
          initialValues={{
            items: [{ stockItemId: '', quantity: 1, unitPrice: 0 }],
            paymentMode: 'cash',
            discountAmount: 0
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="customerName"
                label="Customer Name"
                rules={[{ required: true, message: 'Please enter customer name' }]}
              >
                <Input placeholder="Enter customer name" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="customerPhone"
                label="Customer Phone"
                rules={[{ required: true, message: 'Please enter customer phone' }]}
              >
                <Input placeholder="Enter customer phone" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Items">
            <div style={{ marginBottom: 16 }}>
              <Button 
                type="link" 
                icon={<ReloadOutlined />} 
                onClick={loadStockItems}
                loading={loadingStockItems}
                size="small"
              >
                Refresh Products
              </Button>
              {loadingStockItems && <Spin size="small" style={{ marginLeft: 8 }} />}
              {stockItems.length > 0 && stockItems === sampleStockItems && (
                <Text type="secondary" style={{ marginLeft: 8, fontSize: '12px' }}>
                  (Using sample data - API not available)
                </Text>
              )}
            </div>
            <Form.List name="items">
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }) => (
                    <Form.Item
                      {...restField}
                      key={key}
                      name={[name, 'stockItemId']}
                      rules={[{ required: true, message: 'Please select a product' }]}
                      style={{ marginBottom: 8 }}
                    >
                      <Row gutter={16} style={{ width: '100%' }}>
                        <Col span={8}>
                          <Select
                            placeholder="Select product"
                            loading={loadingStockItems}
                            showSearch
                            value={quickBillForm.getFieldValue('items')?.[name]?.stockItemId || undefined}
                            filterOption={(input, option) =>
                              (option?.children as any)?.props?.children?.[0]?.props?.children?.toLowerCase().includes(input.toLowerCase())
                            }
                            onChange={(value) => {
                              console.log('Product selected:', value);
                              const stockItem = stockItems.find(item => item.id === value);
                              if (stockItem) {
                                console.log('Stock item found:', stockItem);
                                // Update the specific item in the form
                                const currentItems = quickBillForm.getFieldValue('items') || [];
                                const updatedItems = currentItems.map((item: any, index: number) => 
                                  index === name ? { 
                                    ...item, 
                                    stockItemId: value,
                                    unitPrice: stockItem.sellingPrice 
                                  } : item
                                );
                                
                                console.log('Updated items:', updatedItems);
                                quickBillForm.setFieldsValue({
                                  items: updatedItems
                                });
                                
                                // Show warning if stock is low
                                if (stockItem.currentStock <= stockItem.minimumStock) {
                                  message.warning(`Low stock alert: ${stockItem.name} has only ${stockItem.currentStock} units remaining`);
                                }
                              }
                            }}
                          >
                            {(stockItems || []).map((stockItem) => (
                              <Select.Option key={stockItem.id} value={stockItem.id}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span>{stockItem.name}</span>
                                  <span style={{ 
                                    color: stockItem.currentStock <= stockItem.minimumStock ? '#ff4d4f' : '#52c41a',
                                    fontSize: '12px'
                                  }}>
                                    ₹{stockItem.sellingPrice} | Stock: {stockItem.currentStock}
                                  </span>
                                </div>
                              </Select.Option>
                            ))}
                          </Select>
                        </Col>
                        <Col span={4}>
                          <Form.Item
                            {...restField}
                            name={[name, 'quantity']}
                            rules={[{ required: true, message: 'Required' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <InputNumber
                              placeholder="Qty"
                              min={1}
                              style={{ width: '100%' }}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={4}>
                          <Form.Item
                            {...restField}
                            name={[name, 'unitPrice']}
                            rules={[{ required: true, message: 'Required' }]}
                            style={{ marginBottom: 0 }}
                          >
                            <InputNumber
                              placeholder="Price"
                              min={0}
                              step={0.01}
                              style={{ width: '100%' }}
                              prefix="₹"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={4}>
                          <Text strong>
                            ₹{(quickBillForm.getFieldValue('items')?.[name]?.quantity || 0) * (quickBillForm.getFieldValue('items')?.[name]?.unitPrice || 0)}
                          </Text>
                        </Col>
                        <Col span={4}>
                          <Button
                            type="text"
                            danger
                            icon={<DeleteOutlined />}
                            onClick={() => {
                              if (fields.length > 1) {
                                remove(name);
                              } else {
                                message.warning('Cannot remove the last item. Please add another item first.');
                              }
                            }}
                          />
                        </Col>
                      </Row>
                    </Form.Item>
                  ))}
                  <Form.Item>
                    <Button
                      type="dashed"
                      onClick={() => add({ stockItemId: '', quantity: 1, unitPrice: 0 })}
                      icon={<PlusOutlined />}
                      style={{ width: '100%' }}
                    >
                      Add Item
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="paymentMode"
                label="Payment Mode"
                rules={[{ required: true, message: 'Please select payment mode' }]}
              >
                <Select placeholder="Select payment mode">
                  <Option value="cash">Cash</Option>
                  <Option value="debit">Debit Card</Option>
                  <Option value="card">Credit Card</Option>
                  <Option value="upi">UPI</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="discountAmount"
                label="Discount Amount"
              >
                <InputNumber
                  placeholder="Enter discount amount"
                  min={0}
                  step={0.01}
                  style={{ width: '100%' }}
                  prefix="₹"
                />
              </Form.Item>
            </Col>
          </Row>

          {/* GST Calculation Display */}
          <Card size="small" style={{ marginBottom: 16, background: '#f8f9fa' }}>
            <Row gutter={16}>
              <Col span={6}>
                <Text strong>Subtotal:</Text>
                <br />
                <Text>₹{(() => {
                  const items = quickBillForm.getFieldValue('items') || [];
                  return items.reduce((sum: number, item: any) => 
                    sum + ((item.quantity || 0) * (item.unitPrice || 0)), 0
                  ).toFixed(2);
                })()}</Text>
              </Col>
              <Col span={6}>
                <Text strong>CGST (9%):</Text>
                <br />
                <Text style={{ color: '#1890ff' }}>₹{(() => {
                  const items = quickBillForm.getFieldValue('items') || [];
                  const discount = quickBillForm.getFieldValue('discountAmount') || 0;
                  const subtotal = items.reduce((sum: number, item: any) => 
                    sum + ((item.quantity || 0) * (item.unitPrice || 0)), 0
                  );
                  const taxableValue = subtotal - discount;
                  return ((taxableValue * 9) / 100).toFixed(2);
                })()}</Text>
              </Col>
              <Col span={6}>
                <Text strong>SGST (9%):</Text>
                <br />
                <Text style={{ color: '#1890ff' }}>₹{(() => {
                  const items = quickBillForm.getFieldValue('items') || [];
                  const discount = quickBillForm.getFieldValue('discountAmount') || 0;
                  const subtotal = items.reduce((sum: number, item: any) => 
                    sum + ((item.quantity || 0) * (item.unitPrice || 0)), 0
                  );
                  const taxableValue = subtotal - discount;
                  return ((taxableValue * 9) / 100).toFixed(2);
                })()}</Text>
              </Col>
              <Col span={6}>
                <Text strong>Total:</Text>
                <br />
                <Text style={{ color: '#52c41a', fontSize: '16px', fontWeight: 'bold' }}>₹{(() => {
                  const items = quickBillForm.getFieldValue('items') || [];
                  const discount = quickBillForm.getFieldValue('discountAmount') || 0;
                  const subtotal = items.reduce((sum: number, item: any) => 
                    sum + ((item.quantity || 0) * (item.unitPrice || 0)), 0
                  );
                  const taxableValue = subtotal - discount;
                  const gstAmount = (taxableValue * 18) / 100;
                  return (taxableValue + gstAmount).toFixed(2);
                })()}</Text>
              </Col>
            </Row>
          </Card>

          <Form.Item>
            <Button type="primary" htmlType="submit" size="large" icon={<CalculatorOutlined />}>
              Generate Bill
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* Print Preview Dialog */}
      <Modal
        title="Bill Preview"
        open={openPrintPreviewDialog}
        onCancel={() => setOpenPrintPreviewDialog(false)}
        footer={[
          <Button key="print" type="primary" icon={<PrinterOutlined />} onClick={() => window.print()}>
            Print
          </Button>,
          <Button key="close" onClick={() => setOpenPrintPreviewDialog(false)}>
            Close
          </Button>
        ]}
        width={600}
      >
        {selectedBillForPrint && (
          <div style={{ padding: 20, border: '1px solid #d9d9d9', borderRadius: 8 }}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <Title level={3}>ELECTRICAL SHOP</Title>
              <Text>123 Main Street, City, State</Text>
              <br />
              <Text>Phone: 123-456-7890</Text>
            </div>
            
            <Divider />
            
            <Row justify="space-between" style={{ marginBottom: 16 }}>
              <Col>
                <Text strong>Bill No:</Text> {selectedBillForPrint.billNumber}
                <br />
                <Text strong>Date:</Text> {new Date(selectedBillForPrint.billDate).toLocaleDateString()}
              </Col>
              <Col>
                <Text strong>Customer:</Text> {selectedBillForPrint.customerName || selectedBillForPrint.customer?.name}
                <br />
                <Text strong>Phone:</Text> {selectedBillForPrint.customerPhone || selectedBillForPrint.customer?.phone}
              </Col>
            </Row>
            
            <Divider />
            
            <div style={{ marginBottom: 16 }}>
              {(selectedBillForPrint.items || []).map((item, index) => (
                <Row key={item.id || `print-item-${index}`} justify="space-between" style={{ marginBottom: 8 }}>
                  <Col span={12}>
                    <Text>{item.stockItem?.name || 'Unknown Item'}</Text>
                  </Col>
                  <Col span={4}>
                    <Text>{item.quantity} x ₹{item.unitPrice}</Text>
                  </Col>
                  <Col span={4}>
                    <Text>₹{item.subtotal}</Text>
                  </Col>
                </Row>
              ))}
            </div>
            
            <Divider />
            
            <Row justify="space-between" style={{ marginBottom: 8 }}>
              <Text>Subtotal:</Text>
              <Text>₹{selectedBillForPrint.subtotal}</Text>
            </Row>
            {selectedBillForPrint.discountAmount > 0 && (
              <Row justify="space-between" style={{ marginBottom: 8 }}>
                <Text style={{ color: 'red' }}>Discount:</Text>
                <Text style={{ color: 'red' }}>-₹{selectedBillForPrint.discountAmount}</Text>
              </Row>
            )}
            <Row justify="space-between" style={{ marginBottom: 8 }}>
              <Text style={{ color: '#1890ff' }}>CGST (9%):</Text>
              <Text style={{ color: '#1890ff' }}>₹{selectedBillForPrint.cgstAmount}</Text>
            </Row>
            <Row justify="space-between" style={{ marginBottom: 8 }}>
              <Text style={{ color: '#1890ff' }}>SGST (9%):</Text>
              <Text style={{ color: '#1890ff' }}>₹{selectedBillForPrint.sgstAmount}</Text>
            </Row>
            <Row justify="space-between" style={{ marginBottom: 16 }}>
              <Text strong>Total:</Text>
              <Text strong style={{ fontSize: '18px', color: '#52c41a' }}>₹{selectedBillForPrint.totalAmount}</Text>
            </Row>
            
            <Divider />
            
            <div style={{ textAlign: 'center' }}>
              <Text>Payment Mode: {selectedBillForPrint.paymentMode.toUpperCase()}</Text>
              <br />
              <Text>Thank you for your business!</Text>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Bills;
