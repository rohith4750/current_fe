# 🔌 Electrical Shop Management System - Frontend

A modern, responsive React application for managing an electrical shop with role-based access control, built using Material-UI v5 and React 18.

## 🎯 Features

- **Role-Based Access Control**: Admin and Worker roles with different permissions
- **Modern UI/UX**: Material-UI v5 with custom theme and responsive design
- **Authentication System**: JWT-based authentication with protected routes
- **Dashboard**: Role-based dashboard with key metrics and recent activity
- **Component Library**: Reusable, customizable components
- **TypeScript**: Full type safety and better development experience
- **Performance Optimized**: Lazy loading, code splitting, and React Query integration

## 🚀 Tech Stack

- **React**: 18.2.0
- **TypeScript**: 5.0.0+
- **Material-UI (MUI)**: 5.14.0+
- **React Router**: 6.15.0
- **React Query**: 3.39.0
- **React Hook Form**: 7.45.0
- **Axios**: 1.5.0
- **Date-fns**: 2.30.0

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── common/          # Generic components (Button, Card, Loading)
│   ├── forms/           # Form components (TextField, Select, DatePicker)
│   ├── layout/          # Layout components (Layout, Sidebar, AuthLayout)
│   └── data/            # Data display components (DataTable, StatusChip)
├── pages/               # Page components
│   ├── auth/            # Authentication pages (Login, Register)
│   ├── dashboard/       # Dashboard page
│   └── ...              # Other feature pages
├── hooks/               # Custom React hooks
├── services/            # API services
├── store/               # State management (Context, Reducers)
├── types/               # TypeScript type definitions
├── utils/               # Utility functions
├── constants/           # App constants
└── theme/               # Material-UI theme configuration
```

## 🛠️ Installation & Setup

### Prerequisites

- Node.js 18.0.0+
- npm 9.0.0+ or Yarn 1.22.0+

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd electrical-shop-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Environment Configuration**
   ```bash
   cp env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Start development server**
   ```bash
   npm start
   # or
   yarn start
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔧 Available Scripts

```bash
# Development
npm start          # Start development server
npm run build      # Build for production
npm run build:prod # Build for production (no source maps)

# Testing
npm test           # Run tests
npm run test:watch # Run tests in watch mode

# Code Quality
npm run lint       # Run ESLint
npm run lint:fix   # Fix ESLint issues
npm run type-check # TypeScript type checking

# Build & Deploy
npm run build      # Build for production
npm run eject      # Eject from Create React App
```

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#1976d2)
- **Secondary**: Pink/Red (#dc004e)
- **Success**: Green (#2e7d32)
- **Warning**: Orange (#ed6c02)
- **Error**: Red (#d32f2f)

### Typography Scale
- **h1**: 2.5rem (40px) - Page titles
- **h2**: 2rem (32px) - Section headers
- **h3**: 1.75rem (28px) - Subsection headers
- **h4**: 1.5rem (24px) - Card titles
- **h5**: 1.25rem (20px) - Form labels
- **h6**: 1rem (16px) - Small headers

## 🔐 Authentication & Authorization

### User Roles
- **Admin**: Full system access with all permissions
- **Worker**: Limited access to operational features

### Permission System
- `create_user`, `read_user`, `update_user`, `delete_user`
- `create_customer`, `read_customer`, `update_customer`, `delete_customer`
- `create_product`, `read_product`, `update_product`, `delete_product`
- `create_bill`, `read_bill`, `update_bill`, `delete_bill`
- And more...

### Protected Routes
```typescript
<ProtectedRoute 
  requiredPermissions={['read_user']} 
  requiredRole="admin"
>
  <UserManagement />
</ProtectedRoute>
```

## 🧩 Component Library

### Common Components
- **CustomButton**: Enhanced button with loading states and custom colors
- **CustomCard**: Card component with title, subtitle, and actions
- **Loading**: Loading spinner with different sizes and fullScreen option

### Form Components
- **CustomTextField**: Enhanced text input with validation
- **CustomSelect**: Dropdown selection component
- **CustomDatePicker**: Date selection component

### Layout Components
- **Layout**: Main application layout with sidebar
- **Sidebar**: Navigation sidebar with role-based menu
- **AuthLayout**: Authentication pages layout

## 📱 Responsive Design

The application is built with a mobile-first approach using Material-UI's responsive breakpoints:

- **xs**: 0px - Extra small devices (phones)
- **sm**: 600px - Small devices (tablets)
- **md**: 900px - Medium devices (small laptops)
- **lg**: 1200px - Large devices (desktops)
- **xl**: 1536px - Extra large devices (large desktops)

## 🔌 API Integration

### Base Configuration
```typescript
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});
```

### Authentication
- JWT tokens stored in localStorage
- Automatic token refresh
- Request/response interceptors for error handling

### Service Layer
- Organized by feature (auth, users, customers, products, etc.)
- Type-safe API calls
- Error handling and validation

## 🚀 Performance Optimization

### Code Splitting
- Lazy loading of pages and components
- Route-based code splitting
- Dynamic imports for better performance

### React Query Integration
- Efficient data fetching and caching
- Background updates and synchronization
- Optimistic updates for better UX

### Memoization
- React.memo for expensive components
- useCallback and useMemo for performance
- Virtual scrolling for large data sets

## 🧪 Testing

### Testing Stack
- **Jest**: Unit testing framework
- **React Testing Library**: Component testing
- **MSW**: API mocking
- **Cypress**: E2E testing (planned)

### Running Tests
```bash
npm test           # Run all tests
npm run test:watch # Run tests in watch mode
npm run test:coverage # Run tests with coverage
```

## 📦 Build & Deployment

### Production Build
```bash
npm run build
```

### Environment Variables
```bash
# .env.production
REACT_APP_API_URL=https://api.yourshop.com
REACT_APP_ENV=production
GENERATE_SOURCEMAP=false
```

### Deployment
The application can be deployed to any static hosting service:
- **Netlify**: Drag and drop build folder
- **Vercel**: Connect GitHub repository
- **AWS S3**: Upload build files
- **Firebase Hosting**: Use Firebase CLI

## 🔧 Development Guidelines

### Code Style
- Use TypeScript for all new code
- Follow ESLint and Prettier configuration
- Use functional components with hooks
- Implement proper error boundaries

### Component Structure
```typescript
// Component file structure
interface ComponentProps {
  // Props interface
}

const Component: React.FC<ComponentProps> = ({ prop1, prop2 }) => {
  // Hooks and state
  // Event handlers
  // Render logic
};

export default Component;
```

### State Management
- Use React Context for global state
- React Query for server state
- Local state with useState for component-specific data
- useReducer for complex state logic

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Kill process on port 3000
   npx kill-port 3000
   ```

2. **TypeScript errors**
   ```bash
   npm run type-check
   ```

3. **Build failures**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **Authentication issues**
   - Clear localStorage
   - Check API endpoint configuration
   - Verify JWT token format

## 📚 Additional Resources

- [Material-UI Documentation](https://mui.com/)
- [React Documentation](https://reactjs.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Query Documentation](https://react-query.tanstack.com/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Built with ❤️ using React, TypeScript, and Material-UI**

# Frontend Application

## Attendance Management System

The attendance management system provides comprehensive tracking of employee attendance with the following API endpoints:

### API Endpoints

#### `GET /api/attendance`
- **Purpose**: Retrieve attendance records with pagination and filtering
- **Parameters**:
  - `page`: Page number for pagination
  - `limit`: Number of records per page
  - `userId`: Filter by specific user
  - `startDate`: Filter by start date (YYYY-MM-DD)
  - `endDate`: Filter by end date (YYYY-MM-DD)
  - `status`: Filter by attendance status (present, absent, half_day, leave)
  - `search`: Search by employee name
- **Response**: Paginated list of attendance records

#### `POST /api/attendance`
- **Purpose**: Mark new attendance or check-in
- **Request Body**:
  ```json
  {
    "userId": "string",
    "date": "YYYY-MM-DD",
    "status": "present|absent|half_day|leave",
    "checkIn": "ISO-8601 timestamp (optional for non-present statuses)",
    "checkOut": "ISO-8601 timestamp (optional)",
    "notes": "string (optional)"
  }
  ```
- **Response**: Created attendance record

#### `GET /api/attendance/statistics`
- **Purpose**: Get comprehensive attendance statistics
- **Parameters**:
  - `startDate`: Start date for statistics (YYYY-MM-DD)
  - `endDate`: End date for statistics (YYYY-MM-DD)
  - `userId`: User ID for user-specific statistics
- **Response**: Attendance statistics including total days, present/absent counts, and percentage

### Features

- **Real-time Check-in/Check-out**: Employees can check in and out with timestamps
- **Multiple Status Types**: Support for present, absent, half-day, and leave statuses
- **Flexible Attendance Marking**: Mark attendance for any date with optional notes
- **Comprehensive Statistics**: View attendance patterns and percentages
- **Advanced Filtering**: Filter by date range, status, and employee
- **Pagination**: Handle large numbers of attendance records efficiently
- **Search Functionality**: Find specific attendance records quickly

### Usage Examples

#### Marking Attendance
```typescript
// Mark present attendance
await attendanceService.markAttendance(
  userId,
  '2024-01-15',
  'present',
  'On time today'
);

// Mark absent
await attendanceService.markAttendance(
  userId,
  '2024-01-16',
  'absent',
  'Called in sick'
);
```

#### Getting Statistics
```typescript
// Get monthly statistics
const stats = await attendanceService.getAttendanceStatistics({
  startDate: '2024-01-01',
  endDate: '2024-01-31'
});
```

#### Retrieving Records
```typescript
// Get paginated records with filters
const records = await attendanceService.getAttendanceRecords({
  page: 1,
  limit: 20,
  status: 'present',
  startDate: '2024-01-01'
});
```

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Copy `env.example` to `.env` and configure your API URL
4. Start the development server: `npm start`

## Environment Variables

- `REACT_APP_API_URL`: Backend API base URL (default: http://localhost:3000/api)
- `REACT_APP_ENV`: Environment (development/production)
- `REACT_APP_VERSION`: Application version
