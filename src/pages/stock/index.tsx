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
  InboxOutlined,
  ExclamationCircleOutlined,
  RiseOutlined,
  FallOutlined,
  ReloadOutlined,
  DownloadOutlined,
  CarOutlined,
  ShoppingCartOutlined,
  ToolOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { stockService, productService } from '../../services';
import { StockMovement, Product, StockItem, CreateStockMovementData } from '../../types';
import Loading from '../../components/common/loading';

interface StockMovementFormData {
  stockItemId: string;
  quantity: number;
  type: 'purchase' | 'sale' | 'adjustment' | 'restock';
  reference: string;
  notes?: string;
  unitPrice: number;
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
      id={`stock-tabpanel-${index}`}
      aria-labelledby={`stock-tab-${index}`}
      {...other}
    >
      {value === index && <div style={{ padding: 16 }}>{children}</div>}
    </div>
  );
}

const Stock: React.FC = () => {
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [openMovementDialog, setOpenMovementDialog] = useState(false);
  const [editingMovement, setEditingMovement] = useState<StockMovement | null>(null);
  const [selectedMovement, setSelectedMovement] = useState<StockMovement | null>(null);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  
  // Stock Movement Form State
  const [movementForm] = Form.useForm<StockMovementFormData>();

  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info';
  }>({ open: false, message: '', severity: 'info' });

  // Fetch stock movements
  const { data: movementsData, isLoading: movementsLoading, error: movementsError } = useQuery(
    ['stockMovements'],
    async () => {
      console.log('🚀 Fetching stock movements...');
      
      const result = await stockService.getStockMovements({ limit: 100 });
      
      console.log('📥 Stock movements API response:', result);
        return result;
    },
    {
      staleTime: 300000, // 5 minutes
    }
  );

  // Fetch stock items
  const { data: stockItemsData, isLoading: stockItemsLoading, error: stockItemsError } = useQuery(
    ['stockItems'],
    async () => {
      console.log('🚀 Fetching stock items...');
      
        const result = await stockService.getStockItems({ limit: 100 });
        
      console.log('📥 Stock items API response:', result);
        return result;
    },
    {
      staleTime: 300000, // 5 minutes
    }
  );

  // Ensure stock items is always an array with additional safety checks
  const safeStockItems: StockItem[] = React.useMemo(() => {
    console.log('🔍 Processing stock items:', stockItemsData);
    
    if (Array.isArray(stockItemsData)) {
      console.log('✅ Stock items is array:', stockItemsData);
      return stockItemsData;
    }
    if (stockItemsData && typeof stockItemsData === 'object' && stockItemsData !== null) {
      const data = stockItemsData as any;
      console.log('📋 Stock items object structure:', data);
      
      // Check for different possible structures
      if ('stockItems' in data && Array.isArray(data.stockItems)) {
        console.log('✅ Found stockItems array:', data.stockItems);
        return data.stockItems;
      }
      if ('data' in data && Array.isArray(data.data)) {
        console.log('✅ Found data array:', data.data);
        return data.data;
      }
    }
    // Fallback to empty array if all else fails
    console.log('❌ No valid stock items structure found, using empty array');
    return [];
  }, [stockItemsData]);

  // Ensure movements is always an array with additional safety checks
  const safeMovements: StockMovement[] = React.useMemo(() => {
    console.log('🔍 Processing stock movements:', movementsData);
    
    if (Array.isArray(movementsData)) {
      console.log('✅ Stock movements is array:', movementsData);
      return movementsData;
    }
    if (movementsData && typeof movementsData === 'object' && movementsData !== null) {
      const data = movementsData as any;
      console.log('📋 Stock movements object structure:', data);
      
      // Check for different possible structures
      if ('movements' in data && Array.isArray(data.movements)) {
        console.log('✅ Found movements array:', data.movements);
        return data.movements;
      }
      if ('data' in data && Array.isArray(data.data)) {
        console.log('✅ Found data array:', data.data);
        return data.data;
      }
    }
    // Fallback to empty array if all else fails
    console.log('❌ No valid stock movements structure found, using empty array');
    return [];
  }, [movementsData]);

  // Create stock movement mutation
  const createMovementMutation = useMutation(
    stockService.createStockMovement,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stockMovements']);
        queryClient.invalidateQueries(['stockItems']);
        setSnackbar({
          open: true,
          message: 'Stock movement created successfully!',
          severity: 'success'
        });
        handleCloseMovementDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to create stock movement',
          severity: 'error'
        });
      }
    }
  );

  // Update stock movement mutation
  const updateMovementMutation = useMutation(
    ({ id, ...movementData }: { id: string } & Partial<CreateStockMovementData>) => 
      stockService.updateStockMovement(id, movementData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stockMovements']);
        queryClient.invalidateQueries(['stockItems']);
        setSnackbar({
          open: true,
          message: 'Stock movement updated successfully!',
          severity: 'success'
        });
        handleCloseMovementDialog();
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to update stock movement',
          severity: 'error'
        });
      }
    }
  );

  // Delete stock movement mutation
  const deleteMovementMutation = useMutation(
    stockService.deleteStockMovement,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stockMovements']);
        queryClient.invalidateQueries(['stockItems']);
        setSnackbar({
          open: true,
          message: 'Stock movement deleted successfully!',
          severity: 'success'
        });
      },
      onError: (error: any) => {
        setSnackbar({
          open: true,
          message: error.message || 'Failed to delete stock movement',
          severity: 'error'
        });
      }
    }
  );

  const handleTabChange = (newValue: number) => {
    setTabValue(newValue);
  };

  const handleOpenMovementDialog = () => {
    movementForm.resetFields();
    setEditingMovement(null);
    setOpenMovementDialog(true);
  };

  const handleCloseMovementDialog = () => {
    setOpenMovementDialog(false);
    setEditingMovement(null);
  };

  const handleEditMovement = (movement: StockMovement) => {
      setEditingMovement(movement);
    movementForm.setFieldsValue({
        stockItemId: movement.stockItemId,
        quantity: movement.quantity,
        type: movement.type,
        reference: movement.reference,
        notes: movement.notes,
        unitPrice: movement.unitPrice
      });
    setOpenMovementDialog(true);
  };

  const handleMovementSubmit = async () => {
    try {
      const values = await movementForm.validateFields();
      
      if (editingMovement) {
        await updateMovementMutation.mutateAsync({
          id: editingMovement.id,
          ...values
        });
      } else {
        await createMovementMutation.mutateAsync(values);
      }
    } catch (error) {
      console.error('Stock movement submission error:', error);
    }
  };

  const handleDeleteMovement = async (movement: StockMovement) => {
    if (window.confirm(`Are you sure you want to delete stock movement ${movement.reference}?`)) {
      try {
        await deleteMovementMutation.mutateAsync(movement.id);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handleViewMovement = (movement: StockMovement) => {
    setSelectedMovement(movement);
    setOpenViewDialog(true);
  };

  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setSelectedMovement(null);
  };

  const getMovementTypeColor = (type: string) => {
    switch (type) {
      case 'purchase': return 'success';
      case 'sale': return 'error';
      case 'adjustment': return 'warning';
      case 'restock': return 'processing';
      default: return 'default';
    }
  };

  const getMovementTypeIcon = (type: string) => {
    switch (type) {
      case 'purchase': return <RiseOutlined style={{ color: '#52c41a' }} />;
      case 'sale': return <FallOutlined style={{ color: '#ff4d4f' }} />;
      case 'adjustment': return <ToolOutlined style={{ color: '#faad14' }} />;
      case 'restock': return <InboxOutlined style={{ color: '#1890ff' }} />;
      default: return <InfoCircleOutlined style={{ color: '#1890ff' }} />;
    }
  };

  const getStockStatus = (currentStock: number, minimumStock: number) => {
    if (currentStock <= 0) return { status: 'out', color: 'error', text: 'Out of Stock' };
    if (currentStock <= minimumStock) return { status: 'low', color: 'warning', text: 'Low Stock' };
    return { status: 'normal', color: 'success', text: 'In Stock' };
  };

  const getStockPercentage = (currentStock: number, minimumStock: number) => {
    if (minimumStock === 0) return 100;
    return Math.min((currentStock / minimumStock) * 100, 100);
  };

  if (stockItemsLoading || movementsLoading) {
    return <Loading text="Loading stock data..." size="large" />;
  }

  if (stockItemsError || movementsError) {
    return (
      <Alert
        message="Failed to load stock data. Please try again."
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
        background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
        padding: 24,
        borderRadius: 8,
        color: 'white',
        boxShadow: '0 10px 25px rgba(139, 92, 246, 0.15)'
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
            <InboxOutlined style={{ fontSize: 24, color: 'white' }} />
          </div>
          <div>
            <Typography.Title level={2} style={{ fontWeight: 700, marginBottom: 8, color: 'white', margin: 0 }}>
          Stock Management
            </Typography.Title>
            <Typography.Text style={{ opacity: 0.9, fontSize: '1.125rem', color: 'white' }}>
              📦 Monitor inventory levels and track stock movements
            </Typography.Text>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenMovementDialog}
            style={{
              background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
              border: 'none',
              height: 40
            }}
          >
            New Movement
            </Button>
        </div>
      </div>

             {/* Stock Statistics Cards */}
       <Row gutter={16} style={{ marginBottom: 24 }}>
         <Col span={6}>
           <Card>
             <Statistic
               title="Total Stock Items"
               value={safeStockItems.length}
               prefix={<InboxOutlined />}
               valueStyle={{ color: '#3b82f6' }}
             />
           </Card>
         </Col>
         <Col span={6}>
           <Card>
             <Statistic
               title="Low Stock Items"
               value={safeStockItems.filter(item => 
                 Number(item.currentStock) > 0 && Number(item.currentStock) <= Number(item.minimumStock)
               ).length}
               prefix={<ExclamationCircleOutlined />}
               valueStyle={{ color: '#f59e0b' }}
             />
           </Card>
         </Col>
         <Col span={6}>
           <Card>
             <Statistic
               title="Out of Stock"
               value={safeStockItems.filter(item => Number(item.currentStock) <= 0).length}
               prefix={<CloseCircleOutlined />}
               valueStyle={{ color: '#ef4444' }}
             />
           </Card>
         </Col>
         <Col span={6}>
           <Card>
             <Statistic
               title="Total Stock Value"
               value={safeStockItems.reduce((total, item) => 
                 total + (Number(item.currentStock) * Number(item.costPrice)), 0
               ).toLocaleString()}
               prefix="₹"
               valueStyle={{ color: '#10b981' }}
             />
           </Card>
         </Col>
       </Row>

       {/* Stock Management Tabs */}
       <Card style={{ marginBottom: 24 }}>
        <Tabs activeKey={tabValue.toString()} onChange={(key) => handleTabChange(parseInt(key))}>
          <Tabs.TabPane tab="Stock Items" key="0">
      <TabPanel value={tabValue} index={0}>
              {/* Stock Items Table */}
              <Table
                dataSource={safeStockItems}
                columns={[
                  {
                    title: 'Product',
                    dataIndex: 'name',
                    key: 'name',
                    render: (name, record) => (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar icon={<InboxOutlined />} />
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{name}</div>
                          <Typography.Text type="secondary">{record.category?.name || 'No Category'}</Typography.Text>
                        </div>
                      </div>
                    )
                  },
                  {
                    title: 'Current Stock',
                    dataIndex: 'currentStock',
                    key: 'currentStock',
                    render: (currentStock, record) => {
                      const status = getStockStatus(Number(currentStock), Number(record.minimumStock));
                    return (
                        <div>
                          <div style={{ fontWeight: 'bold' }}>{currentStock}</div>
                          <Tag color={status.color}>{status.text}</Tag>
                        </div>
                      );
                    }
                  },
                  {
                    title: 'Stock Level',
                    key: 'stockLevel',
                    render: (_, record) => {
                      const percentage = getStockPercentage(Number(record.currentStock), Number(record.minimumStock));
                      const status = getStockStatus(Number(record.currentStock), Number(record.minimumStock));
                      return (
                        <Progress
                          percent={percentage}
                          status={status.status === 'out' ? 'exception' : status.status === 'low' ? 'active' : 'success'}
                            size="small"
                          />
                      );
                    }
                  },
                  {
                    title: 'Cost Price',
                    dataIndex: 'costPrice',
                    key: 'costPrice',
                    render: (price) => (
                      <Typography.Text strong style={{ color: '#1890ff' }}>
                        ₹{Number(price)?.toLocaleString()}
                      </Typography.Text>
                    )
                  },
                  {
                    title: 'Selling Price',
                    dataIndex: 'sellingPrice',
                    key: 'sellingPrice',
                    render: (price) => (
                      <Typography.Text strong style={{ color: '#10b981' }}>
                        ₹{Number(price)?.toLocaleString()}
                      </Typography.Text>
                    )
                  },
                  {
                    title: 'Actions',
                    key: 'actions',
                    render: (_, record) => (
                      <Space>
                        <Button
                          type="text"
                          icon={<EyeOutlined />}
                          onClick={() => handleViewMovement(record as any)}
                        />
                        <Button
                          type="text"
                          icon={<EditOutlined />}
                          onClick={() => handleEditMovement(record as any)}
                        />
                      </Space>
                    )
                  }
                ]}
                rowKey="id"
                pagination={false}
              />
      </TabPanel>
          </Tabs.TabPane>
          <Tabs.TabPane tab="Stock Movements" key="1">
      <TabPanel value={tabValue} index={1}>
              {/* Stock Movements Table */}
              <Table
                dataSource={safeMovements}
                columns={[
                  {
                    title: 'Reference',
                    dataIndex: 'reference',
                    key: 'reference',
                    render: (text) => <Typography.Text strong>{text}</Typography.Text>
                  },
                  {
                    title: 'Product',
                    dataIndex: 'stockItem',
                    key: 'stockItem',
                    render: (stockItem) => (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <InboxOutlined style={{ color: '#1890ff' }} />
                        <span>{stockItem?.name}</span>
                      </div>
                    )
                  },
                  {
                    title: 'Type',
                    dataIndex: 'type',
                    key: 'type',
                    render: (type) => (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {getMovementTypeIcon(type)}
                        <Tag color={getMovementTypeColor(type)}>
                          {type?.toUpperCase()}
                        </Tag>
                      </div>
                    )
                  },
                  {
                    title: 'Quantity',
                    dataIndex: 'quantity',
                    key: 'quantity',
                    render: (quantity, record) => (
                      <Typography.Text 
                        strong 
                        style={{ 
                          color: record.type === 'sale' ? '#ff4d4f' : '#52c41a' 
                        }}
                      >
                        {record.type === 'sale' ? '-' : '+'}{quantity}
                      </Typography.Text>
                    )
                  },
                  {
                    title: 'Unit Price',
                    dataIndex: 'unitPrice',
                    key: 'unitPrice',
                    render: (price) => (
                      <Typography.Text strong>
                        ₹{Number(price)?.toLocaleString()}
                      </Typography.Text>
                    )
                  },
                  {
                    title: 'Date',
                    dataIndex: 'createdAt',
                    key: 'createdAt',
                    render: (date) => new Date(date).toLocaleDateString()
                  },
                  {
                    title: 'Actions',
                    key: 'actions',
                    render: (_, record) => (
                      <Space>
                        <Button
                          type="text"
                          icon={<EyeOutlined />}
                          onClick={() => handleViewMovement(record)}
                        />
                        <Button
                          type="text"
                          icon={<EditOutlined />}
                          onClick={() => handleEditMovement(record)}
                        />
                        <Button
                          type="text"
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => handleDeleteMovement(record)}
                        />
                      </Space>
                    )
                  }
                ]}
                rowKey="id"
                pagination={false}
              />
      </TabPanel>
          </Tabs.TabPane>
        </Tabs>
      </Card>

      {/* Stock Movement Dialog */}
      <Modal
        title={editingMovement ? 'Edit Stock Movement' : 'Create Stock Movement'}
        open={openMovementDialog}
        onCancel={handleCloseMovementDialog}
        footer={null}
        width={600}
      >
        <Form
          form={movementForm}
          layout="vertical"
          onFinish={handleMovementSubmit}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="stockItemId"
                    label="Stock Item"
                rules={[{ required: true, message: 'Please select a stock item' }]}
              >
                <Select
                  placeholder="Select stock item"
                  showSearch
                  filterOption={(input, option) =>
                    String(option?.children || '').toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {safeStockItems.map((item) => (
                    <Select.Option key={item.id} value={item.id}>
                      {item.name}
                    </Select.Option>
                    ))}
                  </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="type"
                    label="Movement Type"
                rules={[{ required: true, message: 'Please select movement type' }]}
              >
                <Select placeholder="Select movement type">
                  <Select.Option value="purchase">Purchase</Select.Option>
                  <Select.Option value="sale">Sale</Select.Option>
                  <Select.Option value="adjustment">Adjustment</Select.Option>
                  <Select.Option value="restock">Restock</Select.Option>
                  </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="quantity"
                  label="Quantity"
                rules={[{ required: true, message: 'Please enter quantity' }]}
              >
                <InputNumber
                  placeholder="Enter quantity"
                  min={1}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="unitPrice"
                label="Unit Price"
                rules={[{ required: true, message: 'Please enter unit price' }]}
              >
                <InputNumber
                  placeholder="Enter unit price"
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
                name="reference"
                label="Reference"
                rules={[{ required: true, message: 'Please enter reference' }]}
              >
                <Input placeholder="Enter reference" />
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
              {editingMovement ? 'Update Movement' : 'Create Movement'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Movement Dialog */}
      <Modal
        title="Stock Movement Details"
        open={openViewDialog}
        onCancel={handleCloseViewDialog}
        footer={null}
        width={600}
      >
        {selectedMovement && (
          <div>
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={12}>
                <Statistic
                  title="Reference"
                  value={selectedMovement.reference}
                  prefix={<InboxOutlined />}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Quantity"
                  value={selectedMovement.quantity}
                  prefix={selectedMovement.type === 'sale' ? '-' : '+'}
                />
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Typography.Text strong>Movement Type:</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  {getMovementTypeIcon(selectedMovement.type)}
                  <Tag color={getMovementTypeColor(selectedMovement.type)} style={{ marginLeft: 8 }}>
                    {selectedMovement.type?.toUpperCase()}
                  </Tag>
                </div>
              </Col>
              <Col span={12}>
                <Typography.Text strong>Unit Price:</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  ₹{Number(selectedMovement.unitPrice)?.toLocaleString()}
                </div>
              </Col>
            </Row>
            
            <Divider />
            
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Typography.Text strong>Product:</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  {selectedMovement.stockItem?.name}
                </div>
              </Col>
              <Col span={12}>
                <Typography.Text strong>Created:</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  {new Date(selectedMovement.createdAt).toLocaleString()}
                </div>
              </Col>
            </Row>
            
            {selectedMovement.notes && (
              <>
                <Divider />
                <Typography.Text strong>Notes:</Typography.Text>
                <div style={{ marginTop: 8 }}>
                  {selectedMovement.notes}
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
        onClick={handleOpenMovementDialog}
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

export default Stock;
