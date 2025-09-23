import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Card,
  Row,
  Col,
  Table,
  Space,
  Typography,
  Divider,
  Switch,
  message,
  Spin,
  Alert,
  Tag,
  Popconfirm,
  Tooltip
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  CalculatorOutlined,
  ShoppingCartOutlined,
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  DollarOutlined,
  PercentageOutlined
} from '@ant-design/icons';
import { useBillManagement } from '../../hooks/useBillManagement';
import { useGSTCalculationEnhanced } from '../../hooks/useGSTCalculationEnhanced';
import {
  QuickBillFormProps,
  BillItemEnhanced,
  StockItem,
  CustomerEnhanced,
  PaymentMode,
  PaymentStatusEnhanced
} from '../../types';

const { Title, Text } = Typography;
const { Option } = Select;

interface QuickBillFormAntdProps extends QuickBillFormProps {
  stockItems?: StockItem[];
  customers?: CustomerEnhanced[];
  onStockItemSelect?: (item: StockItem) => void;
  onCustomerSelect?: (customer: CustomerEnhanced) => void;
}

const QuickBillFormAntd: React.FC<QuickBillFormAntdProps> = ({
  onSubmit,
  onCancel,
  initialData,
  businessSettings,
  stockItems = [],
  customers = [],
  onStockItemSelect,
  onCustomerSelect
}) => {
  const [form] = Form.useForm();
  const [itemForm] = Form.useForm();
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<BillItemEnhanced | null>(null);
  const [newItem, setNewItem] = useState<Partial<BillItemEnhanced>>({});
  const [customerSuggestions, setCustomerSuggestions] = useState<CustomerEnhanced[]>([]);
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);

  const {
    quickBill,
    updateQuickBill,
    addQuickBillItem,
    updateBillItem,
    removeBillItem,
    calculateGST,
    submitQuickBill,
    validateForm,
    resetForm,
    quickBillTotal,
    gstConfigs,
    isCalculatingGST
  } = useBillManagement();

  const {
    validateGSTNumberEnhanced,
    checkInterStateSupplyEnhanced,
    getStateCodesEnhanced
  } = useGSTCalculationEnhanced();

  // Handle GST calculation
  const handleGSTCalculation = useCallback(async () => {
    if (quickBill.formData.items.length === 0) {
      console.log('No items to calculate GST for');
      return;
    }
    
    if (!quickBill.formData.gstData.isGstInvoice) {
      console.log('GST calculation disabled');
      updateQuickBill({
        gstData: {
          ...quickBill.formData.gstData,
          gstSummary: {
            totalTaxableValue: 0,
            totalDiscountAmount: 0,
            totalCgstAmount: 0,
            totalSgstAmount: 0,
            totalIgstAmount: 0,
            totalCessAmount: 0,
            totalGstAmount: 0,
            grandTotal: 0,
            isInterState: false,
            supplyType: 'intra_state'
          }
        }
      });
      return;
    }
    
    const isInterState = quickBill.formData.gstData.businessState !== quickBill.formData.gstData.customerState;
    console.log('Calculating GST for', quickBill.formData.items.length, 'items, isInterState:', isInterState);
    
    try {
      await calculateGST('quick', isInterState);
      console.log('GST calculation completed');
    } catch (error) {
      console.error('GST calculation failed:', error);
    }
  }, [calculateGST, quickBill.formData.gstData.isGstInvoice, quickBill.formData.gstData.businessState, quickBill.formData.gstData.customerState, quickBill.formData.items, updateQuickBill]);

  // Real-time bill summary calculation
  useEffect(() => {
    if (quickBill.formData.items.length > 0) {
      const totalSubtotal = quickBill.formData.items.reduce((sum, item) => sum + item.subtotal, 0);
      console.log('💰 Real-time bill summary update:', {
        itemCount: quickBill.formData.items.length,
        totalSubtotal: totalSubtotal,
        items: quickBill.formData.items.map(item => ({
          name: item.stockItem?.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal
        }))
      });

      if (quickBill.formData.gstData.isGstInvoice) {
        console.log('🔄 Items changed and GST is enabled, triggering calculation');
        setTimeout(() => handleGSTCalculation(), 100);
      }
    } else {
      console.log('📝 No items in bill, resetting calculations');
    }
  }, [quickBill.formData.items, quickBill.formData.gstData.isGstInvoice, handleGSTCalculation]);

  // Force re-render when items change
  const [forceUpdate, setForceUpdate] = useState(0);
  useEffect(() => {
    setForceUpdate(prev => prev + 1);
  }, [quickBill.formData.items]);

  // Handle customer search
  const handleCustomerSearch = useCallback((query: string) => {
    if (query.length > 2) {
      const filtered = customers.filter(customer =>
        customer.name.toLowerCase().includes(query.toLowerCase()) ||
        customer.phone.includes(query)
      );
      setCustomerSuggestions(filtered);
      setShowCustomerSuggestions(true);
    } else {
      setCustomerSuggestions([]);
      setShowCustomerSuggestions(false);
    }
  }, [customers]);

  // Handle customer selection
  const handleCustomerSelect = useCallback((customer: CustomerEnhanced) => {
    updateQuickBill({
      customerName: customer.name,
      customerPhone: customer.phone,
      customerEmail: customer.email,
      customerAddress: customer.address,
      gstData: {
        ...quickBill.formData.gstData,
        customerGstin: customer.gstNumber || '',
        customerState: customer.gstData?.stateCode || '27'
      }
    });
    setShowCustomerSuggestions(false);
    onCustomerSelect?.(customer);
  }, [updateQuickBill, quickBill.formData.gstData, onCustomerSelect]);

  // Handle item addition
  const handleAddItem = useCallback(() => {
    if (newItem.stockItemId && newItem.quantity && newItem.unitPrice && newItem.gstConfigId) {
      const subtotal = newItem.quantity * newItem.unitPrice;
      const discountAmount = (subtotal * (newItem.discountPercentage || 0)) / 100;
      const taxableValue = subtotal - discountAmount;
      
      console.log('➕ Adding new item:', {
        stockItemId: newItem.stockItemId,
        quantity: newItem.quantity,
        unitPrice: newItem.unitPrice,
        calculatedSubtotal: subtotal,
        discountAmount: discountAmount,
        taxableValue: taxableValue
      });
      
      const item: BillItemEnhanced = {
        id: Date.now().toString(),
        stockItemId: newItem.stockItemId,
        stockItem: stockItems.find(item => item.id === newItem.stockItemId)!,
        quantity: newItem.quantity,
        unitPrice: newItem.unitPrice,
        subtotal: subtotal,
        gstConfigId: newItem.gstConfigId,
        gstConfig: gstConfigs.configs.find((config: any) => config.id === newItem.gstConfigId)!,
        discountPercentage: newItem.discountPercentage || 0,
        discountAmount: discountAmount,
        taxableValue: taxableValue,
        cgstRate: 0,
        cgstAmount: 0,
        sgstRate: 0,
        sgstAmount: 0,
        igstRate: 0,
        igstAmount: 0,
        cessRate: 0,
        cessAmount: 0,
        hsnCode: newItem.hsnCode,
        sacCode: newItem.sacCode,
        totalAmount: taxableValue
      };
      
      console.log('📦 Created item object:', item);
      addQuickBillItem(item);
      setNewItem({});
      setShowItemModal(false);
      itemForm.resetFields();
      
      setTimeout(() => handleGSTCalculation(), 100);
    } else {
      console.log('❌ Cannot add item - missing required fields:', {
        stockItemId: newItem.stockItemId,
        quantity: newItem.quantity,
        unitPrice: newItem.unitPrice,
        gstConfigId: newItem.gstConfigId
      });
    }
  }, [newItem, stockItems, gstConfigs, addQuickBillItem, handleGSTCalculation, itemForm]);

  // Handle item update
  const handleItemUpdate = useCallback((itemId: string, updates: Partial<BillItemEnhanced>) => {
    console.log('🔄 Updating item:', itemId, 'with updates:', updates);
    
    if (updates.quantity !== undefined || updates.unitPrice !== undefined) {
      const currentItem = quickBill.formData.items.find(item => item.id === itemId);
      if (currentItem) {
        const newQuantity = updates.quantity !== undefined ? updates.quantity : currentItem.quantity;
        const newUnitPrice = updates.unitPrice !== undefined ? updates.unitPrice : currentItem.unitPrice;
        const newSubtotal = newQuantity * newUnitPrice;
        const newDiscountAmount = (newSubtotal * (updates.discountPercentage !== undefined ? updates.discountPercentage : currentItem.discountPercentage)) / 100;
        const newTaxableValue = newSubtotal - newDiscountAmount;
        
        console.log('📊 Recalculating subtotal:', {
          quantity: newQuantity,
          unitPrice: newUnitPrice,
          subtotal: newSubtotal,
          discountAmount: newDiscountAmount,
          taxableValue: newTaxableValue
        });
        
        updates = {
          ...updates,
          subtotal: newSubtotal,
          discountAmount: newDiscountAmount,
          taxableValue: newTaxableValue,
          totalAmount: newTaxableValue
        };
      }
    }
    
    updateBillItem('quick', itemId, updates);
    
    setTimeout(() => {
      console.log('🔄 Triggering GST calculation after item update');
      handleGSTCalculation();
    }, 50);
  }, [updateBillItem, handleGSTCalculation, quickBill.formData.items]);

  // Handle item removal
  const handleItemRemove = useCallback((itemId: string) => {
    removeBillItem('quick', itemId);
    setTimeout(() => handleGSTCalculation(), 100);
  }, [removeBillItem, handleGSTCalculation]);

  // Handle form submission
  const handleSubmit = useCallback(async () => {
    try {
      console.log('🚀 Starting quick bill submission...');
      console.log('📋 Form data being submitted:', {
        customerName: quickBill.formData.customerName,
        customerPhone: quickBill.formData.customerPhone,
        items: quickBill.formData.items,
        totalItems: quickBill.formData.items.length,
        subtotal: quickBill.formData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)
      });
      
      const result = await submitQuickBill();
      console.log('📦 API Response:', result);
      
      if (result) {
        console.log('✅ Quick bill submitted successfully:', result);
        message.success('Quick bill generated successfully!');
        onSubmit?.(result.bill as any);
      } else {
        console.error('❌ No result returned from API');
        message.error('No response from server. Please try again.');
      }
    } catch (error) {
      console.error('❌ Form submission failed:', error);
      message.error('Failed to generate quick bill. Please try again.');
    }
  }, [submitQuickBill, onSubmit, quickBill.formData]);

  // Item table columns
  const itemColumns = [
    {
      title: 'Item',
      dataIndex: 'stockItem',
      key: 'stockItem',
      render: (stockItem: any) => (
        <div>
          <Text strong>{stockItem?.name || 'Unknown Item'}</Text>
          {stockItem?.hsnCode && (
            <div>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                HSN: {stockItem.hsnCode}
              </Text>
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Qty',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 80,
      render: (quantity: number, record: BillItemEnhanced) => (
        <InputNumber
          min={0.01}
          step={0.01}
          value={quantity}
          onChange={(value) => handleItemUpdate(record.id, { quantity: value || 0 })}
          style={{ width: '100%' }}
          size="small"
        />
      ),
    },
    {
      title: 'Price',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 100,
      render: (unitPrice: number, record: BillItemEnhanced) => (
        <InputNumber
          min={0}
          step={0.01}
          value={unitPrice}
          onChange={(value) => handleItemUpdate(record.id, { unitPrice: value || 0 })}
          style={{ width: '100%' }}
          size="small"
          prefix="₹"
        />
      ),
    },
    {
      title: 'Subtotal',
      dataIndex: 'subtotal',
      key: 'subtotal',
      width: 100,
      render: (subtotal: number) => (
        <Text strong>₹{subtotal.toFixed(2)}</Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      render: (_: any, record: BillItemEnhanced) => (
        <Space size="small">
          <Tooltip title="Edit Item">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setEditingItem(record);
                setNewItem(record);
                setShowItemModal(true);
              }}
            />
          </Tooltip>
          <Popconfirm
            title="Are you sure you want to delete this item?"
            onConfirm={() => handleItemRemove(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Tooltip title="Delete Item">
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Calculate totals - always calculate from quantity * unitPrice for reliability
  const subtotal = useMemo(() => {
    console.log('🔍 Calculating subtotal for items:', quickBill.formData.items);
    const calculated = quickBill.formData.items.reduce((sum, item) => {
      const itemSubtotal = (item.quantity || 0) * (item.unitPrice || 0);
      console.log('🔢 Item calculation:', {
        itemId: item.id,
        name: item.stockItem?.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        calculated: itemSubtotal
      });
      return sum + itemSubtotal;
    }, 0);
    console.log('💰 FINAL SUBTOTAL:', calculated);
    return calculated;
  }, [quickBill.formData.items, forceUpdate]);
  
  const gstAmount = quickBill.formData.gstData.gstSummary?.totalGstAmount || 0;
  const total = subtotal + gstAmount;

  // Debug subtotal calculation
  useEffect(() => {
    console.log('💰 Subtotal calculation debug:', {
      items: quickBill.formData.items.map(item => ({
        id: item.id,
        name: item.stockItem?.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal
      })),
      totalSubtotal: subtotal,
      gstAmount: gstAmount,
      total: total
    });
  }, [quickBill.formData.items, subtotal, gstAmount, total]);

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShoppingCartOutlined />
          <span>Create Quick Bill</span>
        </div>
      }
      open={true}
      onCancel={onCancel}
      width="90%"
      style={{ maxWidth: '1200px' }}
      footer={[
        <Button key="cancel" onClick={onCancel} size="large">
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          icon={<CalculatorOutlined />}
          onClick={handleSubmit}
          loading={quickBill.isSubmitting || isCalculatingGST}
          disabled={quickBill.formData.items.length === 0}
          size="large"
          style={{
            minWidth: '150px',
            height: '40px',
            fontSize: '16px',
            fontWeight: 'bold'
          }}
        >
          {quickBill.formData.items.length === 0 
            ? 'Add Items First' 
            : `Generate Bill (₹${total.toFixed(2)})`
          }
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" size="middle">
        <Row gutter={[16, 16]}>
          {/* Customer Information */}
          <Col xs={24} lg={12}>
            <Card title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserOutlined />
                <span>Customer Information</span>
              </div>
            } size="small">
              <Row gutter={[8, 8]}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Customer Name"
                    required
                    validateStatus={quickBill.validationErrors.customer?.name ? 'error' : ''}
                    help={quickBill.validationErrors.customer?.name}
                  >
                    <Input
                      placeholder="Enter customer name"
                      value={quickBill.formData.customerName}
                      onChange={(e) => updateQuickBill({ customerName: e.target.value })}
                      onFocus={() => handleCustomerSearch(quickBill.formData.customerName)}
                      prefix={<UserOutlined />}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Phone Number"
                    required
                    validateStatus={quickBill.validationErrors.customer?.phone ? 'error' : ''}
                    help={quickBill.validationErrors.customer?.phone}
                  >
                    <Input
                      placeholder="Enter phone number"
                      value={quickBill.formData.customerPhone}
                      onChange={(e) => updateQuickBill({ customerPhone: e.target.value })}
                      prefix={<PhoneOutlined />}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label="Email">
                    <Input
                      placeholder="Enter email (optional)"
                      value={quickBill.formData.customerEmail}
                      onChange={(e) => updateQuickBill({ customerEmail: e.target.value })}
                      prefix={<MailOutlined />}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label="Address">
                    <Input
                      placeholder="Enter address (optional)"
                      value={quickBill.formData.customerAddress}
                      onChange={(e) => updateQuickBill({ customerAddress: e.target.value })}
                      prefix={<EnvironmentOutlined />}
                    />
                  </Form.Item>
                </Col>
              </Row>

              {/* Customer Suggestions */}
              {showCustomerSuggestions && customerSuggestions.length > 0 && (
                <Card size="small" style={{ marginTop: '8px', maxHeight: '200px', overflow: 'auto' }}>
                  {customerSuggestions.map((customer) => (
                    <div
                      key={customer.id}
                      style={{
                        padding: '8px',
                        cursor: 'pointer',
                        borderBottom: '1px solid #f0f0f0'
                      }}
                      onClick={() => handleCustomerSelect(customer)}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <Text strong>{customer.name}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        {customer.phone} • {customer.email}
                      </Text>
                    </div>
                  ))}
                </Card>
              )}
            </Card>
          </Col>

          {/* Payment Information */}
          <Col xs={24} lg={12}>
            <Card title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <DollarOutlined />
                <span>Payment Information</span>
              </div>
            } size="small">
              <Row gutter={[8, 8]}>
                <Col xs={24} sm={12}>
                  <Form.Item label="Payment Mode" required>
                    <Select
                      value={quickBill.formData.paymentData.paymentMode}
                      onChange={(value) => updateQuickBill({
                        paymentData: {
                          ...quickBill.formData.paymentData,
                          paymentMode: value as PaymentMode
                        }
                      })}
                    >
                      <Option value="cash">Cash</Option>
                      <Option value="card">Card</Option>
                      <Option value="upi">UPI</Option>
                      <Option value="bank_transfer">Bank Transfer</Option>
                      <Option value="credit">Credit</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label="Payment Status">
                    <Select
                      value={quickBill.formData.paymentData.paymentStatus}
                      onChange={(value) => updateQuickBill({
                        paymentData: {
                          ...quickBill.formData.paymentData,
                          paymentStatus: value as PaymentStatusEnhanced
                        }
                      })}
                    >
                      <Option value="pending">Pending</Option>
                      <Option value="completed">Completed</Option>
                      <Option value="partial_paid">Partial Paid</Option>
                      <Option value="credit">Credit</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24}>
                  <Form.Item label="Discount Amount">
                    <InputNumber
                      min={0}
                      step={0.01}
                      value={quickBill.formData.discountAmount}
                      onChange={(value) => updateQuickBill({ discountAmount: value || 0 })}
                      style={{ width: '100%' }}
                      prefix="₹"
                      placeholder="Enter discount amount"
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* Items Section */}
          <Col xs={24} key={`items-section-${forceUpdate}`}>
            <Card
              title={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShoppingCartOutlined />
                    <span>Items</span>
                    {quickBill.formData.items.length > 0 && (
                      <Tag color="green">{quickBill.formData.items.length} item(s)</Tag>
                    )}
                  </div>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => {
                      setEditingItem(null);
                      setNewItem({});
                      setShowItemModal(true);
                    }}
                    size="small"
                  >
                    Add Item
                  </Button>
                </div>
              }
              size="small"
              style={{
                border: quickBill.formData.items.length > 0 ? '2px solid #52c41a' : '1px solid #d9d9d9',
                backgroundColor: quickBill.formData.items.length > 0 ? '#f6ffed' : '#fff'
              }}
            >
              {quickBill.formData.items.length === 0 ? (
                <Alert
                  message="No items added yet"
                  description="Click 'Add Item' to start adding items to the bill."
                  type="info"
                  showIcon
                  style={{ margin: '16px 0' }}
                />
              ) : (
                <>
                  <Table
                    columns={itemColumns}
                    dataSource={quickBill.formData.items}
                    rowKey={(record) => record.id || `item-${Date.now()}-${Math.random()}`}
                    pagination={false}
                    size="small"
                    scroll={{ x: 600 }}
                    style={{ marginBottom: '16px' }}
                  />
                  
                  {/* Quick Summary */}
                  <div style={{ 
                    padding: '12px', 
                    backgroundColor: '#f0f9ff', 
                    borderRadius: '6px',
                    border: '1px solid #91d5ff'
                  }}>
                    <Row gutter={[16, 8]}>
                      <Col xs={12} sm={6}>
                        <Text type="secondary">Total Items: </Text>
                        <Text strong>{quickBill.formData.items.length}</Text>
                      </Col>
                      <Col xs={12} sm={6}>
                        <Text type="secondary">Subtotal: </Text>
                        <Text strong style={{ color: '#52c41a' }}>₹{subtotal.toFixed(2)}</Text>
                      </Col>
                      <Col xs={12} sm={6}>
                        <Text type="secondary">GST: </Text>
                        <Text strong style={{ color: '#fa8c16' }}>
                          ₹{gstAmount.toFixed(2)}
                        </Text>
                      </Col>
                      <Col xs={12} sm={6}>
                        <Text type="secondary">Total: </Text>
                        <Text strong style={{ color: '#1890ff', fontSize: '16px' }}>
                          ₹{total.toFixed(2)}
                        </Text>
                      </Col>
                    </Row>
                    
                    {/* Debug Info */}
                    <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#fff', borderRadius: '4px' }}>
                      <Text type="secondary" style={{ fontSize: '12px' }}>
                        Debug: Items = {JSON.stringify(quickBill.formData.items.map(item => ({
                          name: item.stockItem?.name,
                          qty: item.quantity,
                          price: item.unitPrice,
                          calc: (item.quantity || 0) * (item.unitPrice || 0)
                        })))}
                      </Text>
                      <div style={{ marginTop: '4px' }}>
                        <Button 
                          size="small" 
                          onClick={() => {
                            console.log('🔍 Manual debug - Current items:', quickBill.formData.items);
                            console.log('🔍 Manual debug - Calculated subtotal:', quickBill.formData.items.reduce((sum, item) => sum + ((item.quantity || 0) * (item.unitPrice || 0)), 0));
                          }}
                        >
                          Debug Subtotal
                        </Button>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {quickBill.validationErrors.items && (
                <Alert
                  message="Item Validation Error"
                  description={Object.values(quickBill.validationErrors.items).join(', ')}
                  type="error"
                  showIcon
                  style={{ marginTop: '16px' }}
                />
              )}
            </Card>
          </Col>

          {/* GST Settings */}
          <Col xs={24}>
            <Card title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PercentageOutlined />
                <span>GST Settings</span>
              </div>
            } size="small">
              <Row gutter={[16, 16]} align="middle">
                <Col xs={24} sm={12}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Switch
                      checked={quickBill.formData.gstData.isGstInvoice}
                      onChange={(checked) => {
                        updateQuickBill({
                          gstData: {
                            ...quickBill.formData.gstData,
                            isGstInvoice: checked
                          }
                        });
                        if (checked && quickBill.formData.items.length > 0) {
                          console.log('🔄 GST enabled, triggering calculation for existing items');
                          setTimeout(() => handleGSTCalculation(), 100);
                        }
                      }}
                    />
                    <Text>Enable GST Calculation</Text>
                  </div>
                </Col>
                <Col xs={24} sm={12}>
                  <Text type="secondary">
                    Business GSTIN: {quickBill.formData.gstData.businessGstin || 'Not set'}
                  </Text>
                </Col>
              </Row>
            </Card>
          </Col>

          {/* Bill Summary - Always show when items exist */}
          {quickBill.formData.items.length > 0 && (
            <Col xs={24} key={`bill-summary-${forceUpdate}`}>
              <Card 
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CalculatorOutlined />
                    <span>Bill Summary</span>
                    <Tag color="blue">{quickBill.formData.items.length} item(s)</Tag>
                  </div>
                } 
                size="small"
                style={{ 
                  border: '2px solid #1890ff',
                  backgroundColor: '#f6ffed'
                }}
              >
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={6}>
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '12px',
                      backgroundColor: '#fff',
                      borderRadius: '6px',
                      border: '1px solid #d9d9d9'
                    }}>
                      <Text type="secondary" style={{ fontSize: '14px' }}>Subtotal</Text>
                      <div style={{ marginTop: '4px' }}>
                        <Text strong style={{ fontSize: '20px', color: '#52c41a' }}>
                          ₹{subtotal.toFixed(2)}
                        </Text>
                      </div>
                    </div>
                  </Col>
                  
                  {quickBill.formData.gstData.isGstInvoice && quickBill.formData.gstData.gstSummary && quickBill.formData.gstData.gstSummary.totalGstAmount > 0 && (
                    <>
                      <Col xs={12} sm={6}>
                        <div style={{ 
                          textAlign: 'center', 
                          padding: '12px',
                          backgroundColor: '#fff',
                          borderRadius: '6px',
                          border: '1px solid #d9d9d9'
                        }}>
                          <Text type="secondary" style={{ fontSize: '14px' }}>
                            {quickBill.formData.gstData.isInterState ? 'IGST (18%)' : 'CGST (9%)'}
                          </Text>
                          <div style={{ marginTop: '4px' }}>
                            <Text strong style={{ fontSize: '18px', color: '#fa8c16' }}>
                              ₹{quickBill.formData.gstData.isInterState 
                                ? quickBill.formData.gstData.gstSummary.totalIgstAmount.toFixed(2)
                                : quickBill.formData.gstData.gstSummary.totalCgstAmount.toFixed(2)
                              }
                            </Text>
                          </div>
                        </div>
                      </Col>
                      
                      {!quickBill.formData.gstData.isInterState && (
                        <Col xs={12} sm={6}>
                          <div style={{ 
                            textAlign: 'center', 
                            padding: '12px',
                            backgroundColor: '#fff',
                            borderRadius: '6px',
                            border: '1px solid #d9d9d9'
                          }}>
                            <Text type="secondary" style={{ fontSize: '14px' }}>SGST (9%)</Text>
                            <div style={{ marginTop: '4px' }}>
                              <Text strong style={{ fontSize: '18px', color: '#fa8c16' }}>
                                ₹{quickBill.formData.gstData.gstSummary.totalSgstAmount.toFixed(2)}
                              </Text>
                            </div>
                          </div>
                        </Col>
                      )}
                    </>
                  )}
                  
                  <Col xs={24} sm={6}>
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '16px',
                      backgroundColor: '#1890ff',
                      borderRadius: '6px',
                      color: 'white'
                    }}>
                      <Text style={{ color: 'white', fontSize: '16px' }}>Total Amount</Text>
                      <div style={{ marginTop: '8px' }}>
                        <Text strong style={{ fontSize: '24px', color: 'white' }}>
                          ₹{total.toFixed(2)}
                        </Text>
                      </div>
                    </div>
                  </Col>
                </Row>

                {/* Additional Bill Details */}
                <Divider />
                <Row gutter={[16, 8]}>
                  <Col xs={24} sm={8}>
                    <Text type="secondary">Items: </Text>
                    <Text strong>{quickBill.formData.items.length}</Text>
                  </Col>
                  <Col xs={24} sm={8}>
                    <Text type="secondary">GST: </Text>
                    <Text strong>
                      {quickBill.formData.gstData.isGstInvoice ? 'Enabled' : 'Disabled'}
                    </Text>
                  </Col>
                  <Col xs={24} sm={8}>
                    <Text type="secondary">Payment: </Text>
                    <Text strong style={{ textTransform: 'capitalize' }}>
                      {quickBill.formData.paymentData.paymentMode}
                    </Text>
                  </Col>
                </Row>
              </Card>
            </Col>
          )}
        </Row>
      </Form>

      {/* Item Modal */}
      <Modal
        title={editingItem ? 'Edit Item' : 'Add Item'}
        open={showItemModal}
        onCancel={() => {
          setShowItemModal(false);
          setEditingItem(null);
          setNewItem({});
          itemForm.resetFields();
        }}
        onOk={handleAddItem}
        okText={editingItem ? 'Update' : 'Add'}
        cancelText="Cancel"
        width={600}
      >
        <Form form={itemForm} layout="vertical" size="middle">
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12}>
              <Form.Item label="Product" required>
                <Select
                  placeholder="Select product"
                  value={editingItem?.stockItemId || newItem.stockItemId}
                  onChange={(value) => {
                    const item = stockItems.find(item => item.id === value);
                    if (editingItem) {
                      handleItemUpdate(editingItem.id, { stockItemId: value });
                    } else {
                      setNewItem({ ...newItem, stockItemId: value });
                    }
                    onStockItemSelect?.(item!);
                  }}
                  showSearch
                  optionFilterProp="children"
                >
                  {stockItems.map((item) => (
                    <Option key={item.id} value={item.id}>
                      {item.name} - ₹{item.sellingPrice} (Stock: {item.currentStock})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={6}>
              <Form.Item label="Quantity" required>
                <InputNumber
                  min={0.01}
                  step={0.01}
                  value={editingItem?.quantity || newItem.quantity}
                  onChange={(value) => {
                    if (editingItem) {
                      handleItemUpdate(editingItem.id, { quantity: value || 0 });
                    } else {
                      setNewItem({ ...newItem, quantity: value || 0 });
                    }
                  }}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={6}>
              <Form.Item label="Unit Price" required>
                <InputNumber
                  min={0}
                  step={0.01}
                  value={editingItem?.unitPrice || newItem.unitPrice}
                  onChange={(value) => {
                    if (editingItem) {
                      handleItemUpdate(editingItem.id, { unitPrice: value || 0 });
                    } else {
                      setNewItem({ ...newItem, unitPrice: value || 0 });
                    }
                  }}
                  style={{ width: '100%' }}
                  prefix="₹"
                />
              </Form.Item>
            </Col>
            
            {/* Show calculated subtotal */}
            {(editingItem || (newItem.quantity && newItem.unitPrice)) && (
              <Col xs={24}>
                <Form.Item label="Subtotal">
                  <Input
                    value={`₹${((editingItem?.quantity || newItem.quantity || 0) * (editingItem?.unitPrice || newItem.unitPrice || 0)).toFixed(2)}`}
                    readOnly
                    style={{ backgroundColor: '#f5f5f5' }}
                  />
                </Form.Item>
              </Col>
            )}
            
            <Col xs={24} sm={12}>
              <Form.Item label="GST Configuration" required>
                <Select
                  placeholder="Select GST configuration"
                  value={editingItem?.gstConfigId || newItem.gstConfigId}
                  onChange={(value) => {
                    if (editingItem) {
                      handleItemUpdate(editingItem.id, { gstConfigId: value });
                    } else {
                      setNewItem({ ...newItem, gstConfigId: value });
                    }
                  }}
                >
                  {gstConfigs.configs.map((config: any) => (
                    <Option key={config.id} value={config.id}>
                      {config.name} - {config.gstType === 'cgst_sgst' ? `${config.cgstRate + config.sgstRate}%` : `${config.igstRate}%`}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={6}>
              <Form.Item label="Discount %">
                <InputNumber
                  min={0}
                  max={100}
                  step={0.01}
                  value={editingItem?.discountPercentage || newItem.discountPercentage || 0}
                  onChange={(value) => {
                    if (editingItem) {
                      handleItemUpdate(editingItem.id, { discountPercentage: value || 0 });
                    } else {
                      setNewItem({ ...newItem, discountPercentage: value || 0 });
                    }
                  }}
                  style={{ width: '100%' }}
                  suffix="%"
                />
              </Form.Item>
            </Col>
            
            <Col xs={24} sm={6}>
              <Form.Item label="HSN Code">
                <Input
                  placeholder="Enter HSN code"
                  value={editingItem?.hsnCode || newItem.hsnCode || ''}
                  onChange={(e) => {
                    if (editingItem) {
                      handleItemUpdate(editingItem.id, { hsnCode: e.target.value });
                    } else {
                      setNewItem({ ...newItem, hsnCode: e.target.value });
                    }
                  }}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Loading Overlay */}
      {isCalculatingGST && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999
          }}
        >
          <Card style={{ padding: '24px', textAlign: 'center' }}>
            <Spin size="large" />
            <div style={{ marginTop: '16px' }}>
              <Text>Calculating GST...</Text>
            </div>
          </Card>
        </div>
      )}
    </Modal>
  );
};

export default QuickBillFormAntd;

