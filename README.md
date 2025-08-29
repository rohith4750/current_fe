# Frontend API Documentation

Complete documentation for all frontend API endpoints, request bodies, and responses.

## Base Configuration

- **Base URL:** `http://localhost:3000/api`
- **Headers:** `Content-Type: application/json`, `Authorization: Bearer {token}`
- **Auth:** Automatic token handling with 401 redirect to login

## Authentication API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/auth/login` | POST | `{email, password}` | `{user, token, refreshToken}` |
| `/auth/register` | POST | `{firstName, lastName, email, phone, password, role, baseSalary, joiningDate, address, emergencyContact}` | `{user, token, refreshToken}` |
| `/auth/logout` | POST | - | `void` |
| `/auth/refresh` | POST | - | `{token}` |
| `/auth/profile` | GET | - | `{user}` |
| `/auth/profile` | PUT | `{firstName?, lastName?, phone?, address?, emergencyContact?}` | `{user}` |

## Bills API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/bills` | GET | Query: `{page?, limit?, status?, customerId?, startDate?, endDate?, search?}` | `{data: Bill[], pagination}` |
| `/bills/{id}` | GET | - | `Bill` |
| `/bills` | POST | `{customerId, items[], paymentMethod, notes?}` | `Bill` |
| `/bills/quick` | POST | `{customerName, customerPhone, items[], paymentMethod}` | `Bill` |
| `/bills/{id}` | PUT | Partial Bill data | `Bill` |
| `/bills/{id}` | DELETE | - | `void` |
| `/bills/search` | GET | Query: `{q}` | `Bill[]` |
| `/bills/{id}/status` | PATCH | `{status}` | `Bill` |
| `/bills/{id}/payment-status` | PATCH | `{paymentStatus}` | `Bill` |
| `/bills/statistics` | GET | - | `{totalBills, pendingBills, paidBills, totalAmount, pendingAmount}` |
| `/bills/{id}/pdf` | GET | - | `Blob` |
| `/bills/{id}/send-email` | POST | `{email}` | `void` |

## Customers API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/customers` | GET | Query: `{page?, limit?, type?, search?}` | `{data: Customer[], pagination}` |
| `/customers/{id}` | GET | - | `Customer` |
| `/customers` | POST | `{name, phone, email, address, type}` | `Customer` |
| `/customers/{id}` | PUT | Partial Customer data | `Customer` |
| `/customers/{id}` | DELETE | - | `void` |
| `/customers/search` | GET | Query: `{q}` | `Customer[]` |
| `/customers/{id}/balance` | PATCH | `{amount}` | `Customer` |

## Products & Stock API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/stock` | GET | Query: `{page?, limit?, categoryId?, search?, lowStock?}` | `{data: StockItem[], pagination}` |
| `/stock/{id}` | GET | - | `StockItem` |
| `/stock` | POST | `{name, description, sku, categoryId, unitPrice, costPrice, currentStock, minimumStock, supplierId?}` | `StockItem` |
| `/stock/{id}` | PUT | Partial StockItem data | `StockItem` |
| `/stock/{id}` | DELETE | - | `void` |
| `/products/search` | GET | Query: `{q}` | `Product[]` |
| `/products/low-stock` | GET | - | `Product[]` |
| `/products/{id}/stock` | PATCH | `{quantity}` | `Product` |
| `/categories` | GET | - | `Category[]` |
| `/categories` | POST | `{name, description}` | `Category` |
| `/categories/{id}` | PUT | `{name?, description?}` | `Category` |
| `/categories/{id}` | DELETE | - | `void` |
| `/stock/movements` | GET | Query: `{page?, limit?, type?, startDate?, endDate?}` | `{data: StockMovement[], pagination}` |
| `/stock/movements` | POST | `{stockItemId, type, quantity, reason, reference?}` | `StockMovement` |
| `/stock/levels` | GET | - | `StockLevel[]` |
| `/stock/alerts/low` | GET | - | `LowStockAlert[]` |
| `/stock/statistics` | GET | - | `{totalProducts, lowStockProducts, outOfStockProducts, totalStockValue}` |
| `/stock/export` | GET | Query: `{format}` | `Blob` |

## Payments API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/payments` | GET | Query: `{page?, limit?, customerId?, status?, type?, startDate?, endDate?}` | `{data: Payment[], pagination}` |
| `/payments/{id}` | GET | - | `Payment` |
| `/payments` | POST | `{billId, amount, method, reference?, notes?}` | `Payment` |
| `/payments/{id}` | PUT | Partial Payment data | `Payment` |
| `/payments/{id}` | DELETE | - | `void` |
| `/payments/search` | GET | Query: `{q}` | `Payment[]` |
| `/payments/{id}/status` | PATCH | `{status}` | `Payment` |
| `/payments/{id}/process` | POST | - | `Payment` |
| `/payments/{id}/refund` | POST | `{amount, reason}` | `Payment` |
| `/payments/statistics` | GET | - | `{totalPayments, completedPayments, pendingPayments, failedPayments, totalAmount, receivedAmount, refundedAmount, averagePayment, paymentsThisMonth, amountThisMonth}` |
| `/payments/{id}/receipt` | GET | - | `Blob` |
| `/payments/{id}/send-receipt` | POST | `{email}` | `void` |
| `/payments/export` | GET | Query: `{format}` | `Blob` |
| `/payment-status/dashboard` | GET | Query: `{startDate?, endDate?}` | `PaymentStatusDashboard` |
| `/payments/credit` | POST | `{customerId, amount, dueDate, notes?}` | `CreditPayment` |
| `/payments/credit` | GET | Query: `{customerId?, overdue?, page?, limit?}` | `{creditPayments, pagination}` |
| `/payment-status/{id}/mark-paid` | PATCH | `{notes?}` | `Payment` |
| `/payment-status/overdue` | GET | Query: `{page, limit}` | `OverduePaymentsResponse` |
| `/payment-status/upcoming` | GET | Query: `{page, limit}` | `UpcomingPaymentsResponse` |
| `/payment-status/customer/{customerId}/credit` | GET | Query: `{page, limit}` | `CustomerCreditSummary` |
| `/payments/summary` | GET | Query: `{startDate?, endDate?}` | `PaymentSummary` |

## GST API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/gst/configs` | GET | - | `GstConfig[]` |
| `/gst/configs/{id}` | GET | - | `GstConfig` |
| `/gst/configs` | POST | `{name, rate, description?, isActive}` | `GstConfig` |
| `/gst/configs/{id}` | PUT | `{name?, rate?, description?, isActive?}` | `GstConfig` |
| `/gst/configs/{id}` | DELETE | - | `void` |
| `/gst/calculate` | POST | `{amount, gstRate, discountPercentage?, isInterState?}` | `GstCalculationResult` |
| `/gst/calculate-bill` | POST | `{items[], isInterState}` | `GstCalculationSummary` |
| `/gst/validate` | POST | `{gstNumber}` | `{isValid, message?}` |
| `/gst/validate-pan` | POST | `{panNumber}` | `{isValid, message?}` |
| `/gst/state-codes` | GET | - | `{code, name}[]` |
| `/gst/check-interstate` | POST | `{sellerState, buyerState}` | `{isInterState, supplyType}` |

## Users API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/users` | GET | Query: `{page, limit, role?, search?}` | `{data: User[], pagination}` |
| `/users/{id}` | GET | - | `{user}` |
| `/users` | POST | `{firstName, lastName, email, phone, password, role, baseSalary, joiningDate, address, emergencyContact}` | `{message, user}` |
| `/users/{id}` | PUT | Partial User data | `{message, user}` |
| `/users/{id}/salary` | PATCH | `{baseSalary, currentSalary}` | `{message}` |
| `/users/{id}/deactivate` | PATCH | - | `{message}` |
| `/users/{id}` | DELETE | - | `{message}` |
| `/users/{id}/profile` | GET | - | `any` |
| `/users/{id}/profile` | PATCH | `any` | `any` |
| `/users/{id}/avatar` | POST | `FormData` | `any` |
| `/users/{id}/settings` | GET | - | `User` |
| `/users/{id}/settings` | PUT | Partial User data | `{message, user}` |

## Attendance API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/attendance` | GET | Query: `{page?, limit?, userId?, status?, startDate?, endDate?, month?, year?}` | `{data: Attendance[], pagination}` |
| `/attendance/{id}` | GET | - | `Attendance` |
| `/attendance` | POST | `{userId, date, status, checkInTime?, notes?}` | `Attendance` |
| `/attendance/{id}` | PUT | Partial Attendance data | `Attendance` |
| `/attendance/{id}` | DELETE | - | `void` |
| `/attendance/statistics` | GET | Query: `{startDate?, endDate?, userId?}` | `{totalDays, presentDays, absentDays, halfDays, leaveDays, attendancePercentage}` |
| `/attendance/export` | GET | Query: `{format, ...params}` | `Blob` |
| `/attendance/bulk` | POST | `{updates[]}` | `Attendance[]` |

## Dashboard API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/overview` | GET | - | `DashboardData` |
| `/summary` | GET | - | `DashboardSummary` |
| `/sales` | GET | Query: `{year?, startDate?, endDate?}` | `MonthlySale[]` or Sales Analytics |
| `/low-stock` | GET | - | `LowStockAlert[]` |
| `/customers` | GET | - | `CustomerAnalytics` |
| `/stock` | GET | - | `StockAnalytics` |
| `/overview/export` | GET | Query: `{format}` | `Blob` |

## Reports API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/reports/sales` | GET | Query: `{startDate, endDate, groupBy?}` | `{summary, data}` |
| `/reports/customers` | GET | Query: `{startDate?, endDate?, type?}` | `{summary, topCustomers, customerGrowth}` |
| `/reports/inventory` | GET | - | `{summary, stockLevels, stockMovements}` |
| `/reports/financial` | GET | Query: `{startDate, endDate}` | `{summary, revenueBreakdown, monthlyTrends}` |
| `/reports/employees` | GET | Query: `{startDate?, endDate?, userId?}` | `{summary, attendanceData, performanceData}` |
| `/reports/payments` | GET | Query: `{startDate?, endDate?, status?}` | `{summary, paymentMethods, dailyPayments}` |
| `/reports/tax` | GET | Query: `{startDate, endDate}` | `{summary, monthlyTax, taxByProduct}` |
| `/reports/{reportType}/export` | GET | Query: `{format, ...params}` | `Blob` |
| `/reports/custom` | POST | `{reportType, filters, columns, sortBy?, sortOrder?}` | `any` |
| `/reports/templates` | GET | - | `ReportTemplate[]` |
| `/reports/schedule` | POST | `{templateId, parameters, schedule, email, format}` | `{id, message}` |

## Settings API

| Endpoint | Method | Request Body | Response |
|----------|--------|--------------|----------|
| `/users/{userId}/settings` | GET | - | `UserSettings` |
| `/users/{userId}/settings` | PUT | Partial UserSettings | `UserSettings` |
| `/users/{userId}/change-password` | POST | `{currentPassword, newPassword}` | `void` |
| `/users/{userId}/two-factor` | POST | `{enabled}` | `void` |
| `/users/{userId}/notifications` | PATCH | Partial notification settings | `NotificationSettings` |
| `/users/{userId}/appearance` | PATCH | Partial appearance settings | `AppearanceSettings` |
| `/users/{userId}/privacy` | PATCH | Partial privacy settings | `PrivacySettings` |
| `/users/{userId}/export` | GET | - | `Blob` |
| `/users/{userId}/activity` | GET | Query: `{limit}` | `any[]` |
| `/users/{userId}/language` | PATCH | `{language}` | `void` |
| `/users/{userId}/timezone` | PATCH | `{timezone}` | `void` |
| `/languages` | GET | - | `{code, name, nativeName}[]` |
| `/timezones` | GET | - | `{value, label, offset}[]` |
| `/users/{userId}/settings/reset` | POST | - | `UserSettings` |
| `/users/{userId}/settings/backup` | GET | - | `Blob` |
| `/users/{userId}/settings/restore` | POST | `FormData` | `UserSettings` |

## Data Types

### Common Types
- **User:** `{id, firstName, lastName, email, phone, role, isActive, baseSalary, currentSalary, joiningDate, address, emergencyContact, fullName, createdAt, updatedAt}`
- **Customer:** `{id, name, phone, email, address, type, currentBalance, creditLimit?, lastPaymentDate?, notes?, gstNumber?, panNumber?, isActive, createdAt, updatedAt}`
- **Bill:** `{id, customerId, items[], totalAmount, gstAmount, discountAmount, paymentStatus, createdAt, updatedAt}`
- **Payment:** `{id, billId, amount, method, status, reference?, notes?, createdAt, updatedAt}`
- **StockItem:** `{id, name, description, sku, categoryId, unitPrice, costPrice, currentStock, minimumStock, supplierId?, createdAt, updatedAt}`

### Pagination Response
```typescript
{
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}
```

### Error Response
```typescript
{
  error: string;
  message: string;
  statusCode: number;
  timestamp: string;
  errors?: any[];
}
```

## Error Handling

- **401:** Token expired/invalid → Auto-redirect to login
- **400:** Bad request → Validation errors
- **404:** Not found → Resource doesn't exist
- **422:** Validation error → Field-specific errors
- **500:** Server error → Internal server issue

## File Uploads

- **Images:** JPG, PNG, GIF (5MB max)
- **Documents:** PDF, DOC, DOCX (10MB max)
- **Reports:** CSV, Excel (25MB max)

## Development

- **Environment:** `REACT_APP_API_URL=http://localhost:3000/api`
- **Logging:** All API calls logged in development mode
- **Type Safety:** Full TypeScript support with interfaces
- **Fallbacks:** Graceful handling of missing endpoints
