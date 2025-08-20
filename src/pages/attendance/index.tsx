import React, { useState, useEffect } from "react";
import { format, parseISO, startOfDay, endOfDay, isToday } from "date-fns";
import { attendanceService } from "../../services";
import { useAuth } from "../../store/auth-context";
import type { Attendance, CreateAttendanceData } from "../../types";
import "./attendance.css";

const Attendance: React.FC = () => {
  const { user } = useAuth();
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [openCheckInDialog, setOpenCheckInDialog] = useState(false);
  const [openCheckOutDialog, setOpenCheckOutDialog] = useState(false);
  const [selectedAttendance, setSelectedAttendance] =
    useState<Attendance | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<Date | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statistics, setStatistics] = useState({
    totalDays: 0,
    presentDays: 0,
    absentDays: 0,
    halfDays: 0,
    leaveDays: 0,
    attendancePercentage: 0,
    totalEmployees: 10,
    presentToday: 0,
    absentToday: 0,
    lateToday: 0,
  });
  const [statisticsLoading, setStatisticsLoading] = useState(false);
  const [statisticsError, setStatisticsError] = useState<string | null>(null);

  const [formData, setFormData] = useState<{
    date: Date;
    checkInTime: Date;
    checkOutTime: Date | null;
    status: "present" | "absent" | "half_day" | "leave";
    notes: string;
  }>({
    date: new Date(),
    checkInTime: new Date(),
    checkOutTime: null,
    status: "present",
    notes: "",
  });

  const [errors, setErrors] = useState<{
    date?: string;
    checkInTime?: string;
    checkOutTime?: string;
    status?: string;
    notes?: string;
  }>({});

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error" | "info" | "warning",
  });

  useEffect(() => {
    console.log("Attendance component mounted, user:", user);
    loadAttendanceRecords();
    loadStatistics();
  }, [page, searchTerm, statusFilter, dateFilter]);

  useEffect(() => {
    if (user) {
      console.log("User authenticated, loading data...");
      loadAttendanceRecords();
      loadStatistics();
    } else {
      console.log("No user authenticated");
    }
  }, [user]);

  const loadAttendanceRecords = async () => {
    try {
      setLoading(true);
      const params: any = {
        page,
        limit: 10,
        search: searchTerm || undefined,
      };

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      if (dateFilter) {
        params.startDate = format(startOfDay(dateFilter), "yyyy-MM-dd");
        params.endDate = format(endOfDay(dateFilter), "yyyy-MM-dd");
      }

      console.log("Fetching attendance with params:", params);
      const response = await attendanceService.getAttendanceRecords(params);
      console.log("Attendance API response:", response);
      console.log("Processed attendances:", response.data);

      if (response.data && Array.isArray(response.data)) {
        setAttendances(response.data);
        setTotalPages(response.pagination?.pages || 1);
      } else {
        console.error("Invalid response structure:", response);
        setAttendances([]);
        setTotalPages(1);
      }
    } catch (error) {
      console.error("Error loading attendance records:", error);
      showSnackbar("Error loading attendance records", "error");
      setAttendances([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const loadStatistics = async () => {
    try {
      setStatisticsLoading(true);
      setStatisticsError(null);

      let startDate: string;
      let endDate: string;

      if (dateFilter) {
        startDate = format(startOfDay(dateFilter), "yyyy-MM-dd");
        endDate = format(endOfDay(dateFilter), "yyyy-MM-dd");
      } else {
        const now = new Date();
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDayOfMonth = new Date(
          now.getFullYear(),
          now.getMonth() + 1,
          0
        );

        startDate = format(firstDayOfMonth, "yyyy-MM-dd");
        endDate = format(lastDayOfMonth, "yyyy-MM-dd");
      }

      console.log("Loading statistics with dates:", { startDate, endDate });
      const stats = await attendanceService.getAttendanceStatistics({
        startDate,
        endDate,
      });

      setStatistics({
        totalDays: stats.totalDays || 0,
        presentDays: stats.presentDays || 0,
        absentDays: stats.absentDays || 0,
        halfDays: stats.halfDays || 0,
        leaveDays: stats.leaveDays || 0,
        attendancePercentage: stats.attendancePercentage || 0,
        totalEmployees: 10,
        presentToday: stats.presentDays || 0,
        absentToday: stats.absentDays || 0,
        lateToday: 0,
      });
    } catch (error: any) {
      console.error("Error loading statistics:", error);
      const errorMessage =
        error?.message || error?.error || "Failed to load statistics";
      setStatisticsError(errorMessage);

      setStatistics({
        totalDays: 0,
        presentDays: 0,
        absentDays: 0,
        halfDays: 0,
        leaveDays: 0,
        attendancePercentage: 0,
        totalEmployees: 0,
        presentToday: 0,
        absentToday: 0,
        lateToday: 0,
      });
    } finally {
      setStatisticsLoading(false);
    }
  };

  const handleMarkAttendance = async () => {
    if (!user) {
      showSnackbar("User not authenticated", "error");
      return;
    }

    if (!validateForm()) return;

    try {
      setLoading(true);
      const timeString = formData.checkInTime
        ? format(formData.checkInTime, "HH:mm:ss")
        : undefined;
      await attendanceService.markAttendance(
        user!.id,
        formData.date ? format(formData.date, "yyyy-MM-dd") : "",
        formData.status,
        formData.notes,
        timeString
      );
      showSnackbar("Attendance marked successfully", "success");
      setOpenDialog(false);
      resetForm();
      loadAttendanceRecords();
      loadStatistics();
    } catch (error: any) {
      console.error("Error marking attendance:", error);
      const errorMessage =
        error?.message || error?.error || "Error marking attendance";
      showSnackbar(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (!user) {
      showSnackbar("User not authenticated", "error");
      return;
    }

    if (!formData.date) {
      setErrors({ date: "Date is required" });
      return;
    }

    try {
      setLoading(true);
      const timeString = formData.checkInTime
        ? format(formData.checkInTime, "HH:mm:ss")
        : "";
      await attendanceService.checkIn(
        user!.id,
        formData.date ? format(formData.date, "yyyy-MM-dd") : "",
        timeString
      );
      showSnackbar("Check-in successful", "success");
      setOpenCheckInDialog(false);
      resetForm();
      loadAttendanceRecords();
      loadStatistics();
    } catch (error: any) {
      console.error("Error checking in:", error);
      const errorMessage =
        error?.message || error?.error || "Error checking in";
      showSnackbar(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    if (!selectedAttendance || !formData.checkOutTime) {
      setErrors({ checkOutTime: "Check-out time is required" });
      return;
    }

    try {
      setLoading(true);
      const timeString = formData.checkOutTime
        ? format(formData.checkOutTime, "HH:mm:ss")
        : "";
      await attendanceService.checkOut(selectedAttendance.id, timeString);
      showSnackbar("Check-out successful", "success");
      setOpenCheckOutDialog(false);
      resetForm();
      loadAttendanceRecords();
      loadStatistics();
    } catch (error: any) {
      console.error("Error checking out:", error);
      const errorMessage =
        error?.message || error?.error || "Error checking out";
      showSnackbar(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: any = {};

    if (!formData.date) {
      newErrors.date = "Date is required";
    }

    if (formData.status === "present" && !formData.checkInTime) {
      newErrors.checkInTime = "Check-in time is required for present status";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      date: new Date(),
      checkInTime: new Date(),
      checkOutTime: null,
      status: "present",
      notes: "",
    });
    setErrors({});
  };

  const showSnackbar = (
    message: string,
    severity: "success" | "error" | "info" | "warning"
  ) => {
    setSnackbar({ open: true, message, severity });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "present":
        return "success";
      case "absent":
        return "error";
      case "half_day":
        return "warning";
      case "leave":
        return "info";
      default:
        return "default";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "present":
        return "Present";
      case "absent":
        return "Absent";
      case "half_day":
        return "Half Day";
      case "leave":
        return "Leave";
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return "✓";
      case "absent":
        return "✗";
      case "half_day":
        return "⏰";
      case "leave":
        return "📅";
      default:
        return "👤";
    }
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(1);
  };

  const handleStatusFilterChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setStatusFilter(event.target.value);
    setPage(1);
  };

  const handleDateFilterChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const date = event.target.value ? new Date(event.target.value) : null;
    setDateFilter(date);
    setPage(1);
  };

  const handlePageChange = (pageNumber: number) => {
    setPage(pageNumber);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setDateFilter(null);
    setPage(1);
  };

  const handleOpenDialog = () => {
    setOpenDialog(true);
    resetForm();
  };

  const handleExportAttendance = () => {
    showSnackbar("Export functionality not yet implemented", "info");
  };

  return (
    <div className="attendance-page">
      {/* Header */}
      <header className="page-header">
        <div className="header-content">
          <div className="header-left">
            <div className="header-icon">
              <span className="icon">⚡</span>
            </div>
            <div className="header-text">
              <h1>Attendance Management</h1>
              <p>⚡ Powering Your Workforce Efficiency</p>
            </div>
          </div>
          <div className="header-actions">
            <button className="btn btn-primary" onClick={handleOpenDialog}>
              <span className="icon">+</span>
              Mark Attendance
            </button>
            <button
              className="btn btn-outline"
              onClick={handleExportAttendance}
            >
              <span className="icon">📥</span>
              Export
            </button>
          </div>
        </div>
      </header>

      {/* API Status Notice */}
      <div className="status-notice success">
        <div className="notice-content">
          <strong>✅ Complete API Available:</strong> All attendance
          functionality is now supported including check-out, updates, and
          deletions.
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon">
            <span className="icon">👥</span>
          </div>
          <div className="stat-content">
            <h3>{statistics.totalEmployees || 0}</h3>
            <p>Total Employees</p>
          </div>
        </div>

        <div className="stat-card success">
          <div className="stat-icon">
            <span className="icon">✓</span>
          </div>
          <div className="stat-content">
            <h3>{statistics.presentToday || 0}</h3>
            <p>Present Today</p>
          </div>
        </div>

        <div className="stat-card error">
          <div className="stat-icon">
            <span className="icon">✗</span>
          </div>
          <div className="stat-content">
            <h3>{statistics.absentToday || 0}</h3>
            <p>Absent Today</p>
          </div>
        </div>

        <div className="stat-card warning">
          <div className="stat-icon">
            <span className="icon">⏰</span>
          </div>
          <div className="stat-content">
            <h3>{statistics.lateToday || 0}</h3>
            <p>Late Today</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filters-header">
          <h3>🔍 Filter & Search</h3>
        </div>
        <div className="filters-grid">
          <div className="filter-item">
            <input
              type="text"
              placeholder="Search by employee name..."
              value={searchTerm}
              onChange={handleSearch}
              className="search-input"
            />
          </div>
          <div className="filter-item">
            <select
              value={statusFilter}
              onChange={handleStatusFilterChange}
              className="select-input"
            >
              <option value="all">All Status</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="half_day">Half Day</option>
              <option value="leave">Leave</option>
            </select>
          </div>
          <div className="filter-item">
            <input
              type="date"
              value={dateFilter ? format(dateFilter, "yyyy-MM-dd") : ""}
              onChange={handleDateFilterChange}
              className="date-input"
            />
          </div>
          <div className="filter-item">
            <button className="btn btn-outline" onClick={clearFilters}>
              <span className="icon">🔄</span>
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Attendance Records */}
      <div className="records-section">
        <div className="records-header">
          <h3>💼 Attendance Records</h3>
        </div>

        {loading && <div className="loading-bar"></div>}

        {!loading && (!attendances || attendances.length === 0) ? (
          <div className="empty-state">
            <div className="empty-icon">⚡</div>
            <h4>No attendance records found</h4>
            <p>Start marking attendance to see records here</p>
          </div>
        ) : (
          <div className="records-grid">
            {(attendances || []).map((attendance) => (
              <div key={attendance.id} className="attendance-card">
                <div className="card-status">
                  <span
                    className={`status-badge ${getStatusColor(
                      attendance.status
                    )}`}
                  >
                    {getStatusIcon(attendance.status)}{" "}
                    {getStatusLabel(attendance.status)}
                  </span>
                </div>

                <div className="card-content">
                  <div className="employee-info">
                    <div className="employee-avatar">
                      <span className="avatar-icon">👤</span>
                    </div>
                    <div className="employee-details">
                      <h4>{attendance.user.fullName}</h4>
                      <p>Employee ID: {attendance.user.id}</p>
                    </div>
                  </div>

                  <div className="date-info">
                    <span className="date-icon">📅</span>
                    <span className="date-text">
                      {format(parseISO(attendance.date), "EEEE, MMM dd, yyyy")}
                    </span>
                    {isToday(parseISO(attendance.date)) && (
                      <span className="today-badge">Today</span>
                    )}
                  </div>

                  <div className="time-grid">
                    <div className="time-item">
                      <span className="time-label">Check In</span>
                      <span className="time-value">
                        {attendance.checkInTime
                          ? format(parseISO(attendance.checkInTime), "hh:mm a")
                          : "-"}
                      </span>
                    </div>
                    <div className="time-item">
                      <span className="time-label">Check Out</span>
                      <span className="time-value">
                        {attendance.checkOutTime
                          ? format(parseISO(attendance.checkOutTime), "hh:mm a")
                          : "-"}
                      </span>
                    </div>
                  </div>

                  <div className="hours-grid">
                    <div className="hours-item working">
                      <span className="hours-label">⏰ Working Hours</span>
                      <span className="hours-value">
                        {attendance.workingHours
                          ? `${attendance.workingHours}h`
                          : "-"}
                      </span>
                    </div>
                    <div className="hours-item overtime">
                      <span className="hours-label">⚡ Overtime</span>
                      <span className="hours-value">
                        {attendance.overtimeHours
                          ? `${attendance.overtimeHours}h`
                          : "-"}
                      </span>
                    </div>
                  </div>

                  {attendance.notes && (
                    <div className="notes-section">
                      <span className="notes-label">Notes:</span>
                      <div className="notes-content">{attendance.notes}</div>
                    </div>
                  )}
                </div>

                <div className="card-actions">
                  {!attendance.checkOutTime &&
                    attendance.status === "present" && (
                      <button
                        className="btn btn-success full-width"
                        onClick={() => {
                          setSelectedAttendance(attendance);
                          setFormData((prev: typeof formData) => ({
                            ...prev,
                            checkOutTime: new Date(),
                          }));
                          setOpenCheckOutDialog(true);
                        }}
                      >
                        <span className="icon">✓</span>
                        Check Out
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {(totalPages || 0) > 1 && (
        <div className="pagination">
          <div className="pagination-content">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  className={`pagination-btn ${
                    pageNum === page ? "active" : ""
                  }`}
                  onClick={() => handlePageChange(pageNum)}
                >
                  {pageNum}
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* Mark Attendance Dialog */}
      {openDialog && (
        <div className="modal-overlay" onClick={() => setOpenDialog(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header primary">
              <h3>⚡ Mark Attendance</h3>
              <button
                className="modal-close"
                onClick={() => setOpenDialog(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-content">
              <div className="form-grid">
                <div className="form-item">
                  <label>Date</label>
                  <input
                    type="date"
                    value={
                      formData.date ? format(formData.date, "yyyy-MM-dd") : ""
                    }
                    onChange={(e) =>
                      setFormData((prev: typeof formData) => ({
                        ...prev,
                        date: e.target.value
                          ? new Date(e.target.value)
                          : new Date(),
                      }))
                    }
                    className={errors.date ? "error" : ""}
                  />
                  {errors.date && (
                    <span className="error-text">{errors.date}</span>
                  )}
                </div>

                <div className="form-item">
                  <label>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData((prev: typeof formData) => ({
                        ...prev,
                        status: e.target.value as
                          | "present"
                          | "absent"
                          | "half_day"
                          | "leave",
                      }))
                    }
                  >
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                    <option value="half_day">Half Day</option>
                    <option value="leave">Leave</option>
                  </select>
                </div>

                <div className="form-item">
                  <label>Check In Time</label>
                  <input
                    type="time"
                    value={
                      formData.checkInTime
                        ? format(formData.checkInTime, "HH:mm")
                        : ""
                    }
                    onChange={(e) =>
                      setFormData((prev: typeof formData) => ({
                        ...prev,
                        checkInTime: e.target.value
                          ? new Date(`2000-01-01T${e.target.value}`)
                          : new Date(),
                      }))
                    }
                    className={errors.checkInTime ? "error" : ""}
                  />
                  {errors.checkInTime && (
                    <span className="error-text">{errors.checkInTime}</span>
                  )}
                </div>

                <div className="form-item">
                  <label>Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData((prev: typeof formData) => ({
                        ...prev,
                        notes: e.target.value,
                      }))
                    }
                    placeholder="Optional notes..."
                    rows={3}
                  />
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-outline"
                onClick={() => setOpenDialog(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleMarkAttendance}
                disabled={loading}
              >
                {loading ? "Saving..." : "Mark Attendance"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Check In Dialog */}
      {openCheckInDialog && (
        <div
          className="modal-overlay"
          onClick={() => setOpenCheckInDialog(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header success">
              <h3>✓ Check In</h3>
              <button
                className="modal-close"
                onClick={() => setOpenCheckInDialog(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-content">
              <div className="form-grid">
                <div className="form-item">
                  <label>Date</label>
                  <input
                    type="date"
                    value={
                      formData.date ? format(formData.date, "yyyy-MM-dd") : ""
                    }
                    onChange={(e) =>
                      setFormData((prev: typeof formData) => ({
                        ...prev,
                        date: e.target.value
                          ? new Date(e.target.value)
                          : new Date(),
                      }))
                    }
                    className={errors.date ? "error" : ""}
                  />
                  {errors.date && (
                    <span className="error-text">{errors.date}</span>
                  )}
                </div>

                <div className="form-item">
                  <label>Check In Time</label>
                  <input
                    type="time"
                    value={
                      formData.checkInTime
                        ? format(formData.checkInTime, "HH:mm")
                        : ""
                    }
                    onChange={(e) =>
                      setFormData((prev: typeof formData) => ({
                        ...prev,
                        checkInTime: e.target.value
                          ? new Date(`2000-01-01T${e.target.value}`)
                          : new Date(),
                      }))
                    }
                  />
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-outline"
                onClick={() => setOpenCheckInDialog(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-success"
                onClick={handleCheckIn}
                disabled={loading}
              >
                {loading ? "Checking In..." : "Check In"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Check Out Dialog */}
      {openCheckOutDialog && (
        <div
          className="modal-overlay"
          onClick={() => setOpenCheckOutDialog(false)}
        >
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header info">
              <h3>⏰ Check Out</h3>
              <button
                className="modal-close"
                onClick={() => setOpenCheckOutDialog(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-content">
              <div className="form-grid">
                <div className="form-item">
                  <label>Check Out Time</label>
                  <input
                    type="time"
                    value={
                      formData.checkOutTime
                        ? format(formData.checkOutTime, "HH:mm")
                        : ""
                    }
                    onChange={(e) =>
                      setFormData((prev: typeof formData) => ({
                        ...prev,
                        checkOutTime: e.target.value
                          ? new Date(`2000-01-01T${e.target.value}`)
                          : null,
                      }))
                    }
                    className={errors.checkOutTime ? "error" : ""}
                  />
                  {errors.checkOutTime && (
                    <span className="error-text">{errors.checkOutTime}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="btn btn-outline"
                onClick={() => setOpenCheckOutDialog(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-info"
                onClick={handleCheckOut}
                disabled={loading}
              >
                {loading ? "Checking Out..." : "Check Out"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Snackbar */}
      {snackbar.open && (
        <div className={`snackbar ${snackbar.severity}`}>
          <span className="snackbar-message">{snackbar.message}</span>
          <button
            className="snackbar-close"
            onClick={() =>
              setSnackbar((prev: typeof snackbar) => ({ ...prev, open: false }))
            }
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
};

export default Attendance;
