import { useState, useEffect } from 'react';
import { paymentService } from '../services';
import { 
  PaymentStatusDashboard, 
  CreditPayment, 
  CustomerCreditSummary,
  OverduePaymentsResponse,
  UpcomingPaymentsResponse,
  PaymentSummary,
  PaymentStatus
} from '../types';

// Custom Hook for Payment Status Dashboard
export const usePaymentStatusDashboard = (startDate?: string, endDate?: string) => {
  const [dashboard, setDashboard] = useState<PaymentStatusDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const data = await paymentService.getPaymentStatusDashboard(startDate, endDate);
        setDashboard(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [startDate, endDate]);

  return { dashboard, loading, error };
};

// Custom Hook for Credit Payments
export const useCreditPayments = (filters: {
  customerId?: string;
  overdue?: boolean;
  page?: number;
  limit?: number;
} = {}) => {
  const [payments, setPayments] = useState<CreditPayment[]>([]);
  const [pagination, setPagination] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        const data = await paymentService.getCreditPayments(filters);
        setPayments(data.creditPayments);
        setPagination(data.pagination);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch credit payments');
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [filters]);

  return { payments, pagination, loading, error };
};

// Custom Hook for Overdue Payments
export const useOverduePayments = (page: number = 1, limit: number = 10) => {
  const [overduePayments, setOverduePayments] = useState<CreditPayment[]>([]);
  const [pagination, setPagination] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOverduePayments = async () => {
      try {
        setLoading(true);
        const data = await paymentService.getOverduePayments(page, limit);
        setOverduePayments(data.overduePayments);
        setPagination(data.pagination);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch overdue payments');
      } finally {
        setLoading(false);
      }
    };

    fetchOverduePayments();
  }, [page, limit]);

  return { overduePayments, pagination, loading, error };
};

// Custom Hook for Upcoming Payments
export const useUpcomingPayments = (page: number = 1, limit: number = 10) => {
  const [upcomingPayments, setUpcomingPayments] = useState<CreditPayment[]>([]);
  const [pagination, setPagination] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUpcomingPayments = async () => {
      try {
        setLoading(true);
        const data = await paymentService.getUpcomingPayments(page, limit);
        setUpcomingPayments(data.upcomingPayments);
        setPagination(data.pagination);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch upcoming payments');
      } finally {
        setLoading(false);
      }
    };

    fetchUpcomingPayments();
  }, [page, limit]);

  return { upcomingPayments, pagination, loading, error };
};

// Custom Hook for Customer Credit Summary
export const useCustomerCreditSummary = (
  customerId: string, 
  page: number = 1, 
  limit: number = 10
) => {
  const [creditSummary, setCreditSummary] = useState<CustomerCreditSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!customerId) return;

    const fetchCreditSummary = async () => {
      try {
        setLoading(true);
        const data = await paymentService.getCustomerCreditSummary(customerId, page, limit);
        setCreditSummary(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch customer credit summary');
      } finally {
        setLoading(false);
      }
    };

    fetchCreditSummary();
  }, [customerId, page, limit]);

  return { creditSummary, loading, error };
};

// Custom Hook for Payment Summary
export const usePaymentSummary = (startDate?: string, endDate?: string) => {
  const [paymentSummary, setPaymentSummary] = useState<PaymentSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPaymentSummary = async () => {
      try {
        setLoading(true);
        const data = await paymentService.getPaymentSummary(startDate, endDate);
        setPaymentSummary(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch payment summary');
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentSummary();
  }, [startDate, endDate]);

  return { paymentSummary, loading, error };
};

// Custom Hook for Enhanced Payments
export const usePaymentsEnhanced = (filters: {
  customerId?: string;
  status?: PaymentStatus;
  type?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
} = {}) => {
  const [payments, setPayments] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoading(true);
        const data = await paymentService.getPaymentsEnhanced(filters);
        setPayments(data.data);
        setPagination(data.pagination);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch payments');
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [filters]);

  return { payments, pagination, loading, error };
};
