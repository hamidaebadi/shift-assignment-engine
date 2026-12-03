
import { useEffect, useState } from "react";

import {
    CalendarDays,
    UsersRound,
    Sparkles,
    RotateCcw,
    ClipboardList,
    CheckCircle2,
    AlertTriangle,
    CircleDashed,
    MapPin,
    Clock3,
    UserRound,
    ArrowRight,
    AlertCircle,
    LayoutDashboard,
    Trash2
} from "lucide-react";

import { api } from "./services/api";
import AssignmentDialog from "./components/AssignmentDialog";

import type {
    Dashboard,
    Booking,
    BookingStatus
} from "./types";

import "./App.css";

type Filter = "ALL" | BookingStatus;

function formatTime(value: string) {
    return new Date(value).toLocaleTimeString("fi-FI", {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: "Europe/Helsinki"
    }).replace(".", ":");
}

function formatDuration(minutes: number) {
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    return `${hours}h${remaining ? ` ${remaining}m` : ""}`;
}

const statusLabels: Record<BookingStatus, string> = {
    ASSIGNED: "Assigned",
    NEEDS_REVIEW: "Needs review",
    UNASSIGNED: "Unassigned",
    CANCELLED: "Cancelled",
    COMPLETED: "Completed"
};

export default function App() {

    const [data, setData] = useState<Dashboard | null>(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [filter, setFilter] = useState<Filter>("ALL");

    const [selectedBooking, setSelectedBooking] =
        useState<Booking | null>(null);

    async function loadDashboard() {
        setLoading(true);
        setError("");

        try {
            setData(await api.getDashboard());
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load dashboard"
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadDashboard();
    }, []);

    async function execute(
        action: () => Promise<Dashboard>,
        message: string
    ) {
        setBusy(true);
        setError("");
        setNotice("");

        try {
            setData(await action());
            setNotice(message);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Operation failed"
            );
        } finally {
            setBusy(false);
        }
    }

    const bookings = data?.bookings ?? [];
    const employees = data?.employees ?? [];

    const assigned = bookings.filter(
        b => b.status === "ASSIGNED"
    ).length;

    const review = bookings.filter(
        b => b.status === "NEEDS_REVIEW"
    ).length;

    const unassigned = bookings.filter(
        b => b.status === "UNASSIGNED"
    ).length;

    const visibleBookings = bookings.filter(
        booking => filter === "ALL" || booking.status === filter
    );

    const stats = [
        {
            label: "Total bookings",
            value: bookings.length,
            icon: ClipboardList,
            color: "neutral"
        },
        {
            label: "Assigned",
            value: assigned,
            icon: CheckCircle2,
            color: "green"
        },
        {
            label: "Needs review",
            value: review,
            icon: AlertTriangle,
            color: "amber"
        },
        {
            label: "Unassigned",
            value: unassigned,
            icon: CircleDashed,
            color: "red"
        }
    ];

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">
                        <Sparkles size={24} />
                    </div>
                    <div>
                        <strong>ShiftFlow</strong>
                        <span>Cleaning operations</span>
                    </div>
                </div>

                <div className="nav-section">WORKSPACE</div>

                <div className="nav-item active">
                    <LayoutDashboard size={19} />
                    Shift planning
                </div>

                <div className="sidebar-bottom">
                    <span className="demo-dot" />
                    Demo environment
                    <p>Fictional data only</p>
                </div>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <div className="breadcrumb">
                        Operations / Shift planning
                    </div>

                    <div className="date-display">
                        <CalendarDays size={17} />
                        {data?.date ?? "Planning day"}
                    </div>
                </header>

                <div className="page-content">
                    <div className="page-heading">
                        <div>
                            <h1>Shift planning</h1>
                            <p>
                                Manage cleaning bookings and balance
                                employee workloads.
                            </p>
                        </div>

                        <div className="actions">
                            <button
                                className="button secondary"
                                disabled={busy || loading || !data}
                                onClick={() => {
                                    if (window.confirm("Reset all demo assignments?")) {
                                        void execute(
                                            api.resetDemo,
                                            "Demo data restored."
                                        );
                                    }
                                }}
                            >
                                <RotateCcw size={17} />
                                Reset demo
                            </button>

                            <button
                                className="button primary"
                                disabled={busy || loading || !data}
                                onClick={() =>
                                    void execute(
                                        api.generatePlan,
                                        "Assignment plan generated."
                                    )
                                }
                            >
                                <Sparkles size={18} />
                                {busy ? "Processing..." : "Generate plan"}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="error-message" role="alert">
                            <AlertCircle size={19} />
                            {error}
                            {!data && (
                                <button onClick={loadDashboard}>
                                    Retry
                                </button>
                            )}
                        </div>
                    )}

                    {notice && (
                        <div className="success-message" role="status">
                            <CheckCircle2 size={19} />
                            {notice}
                        </div>
                    )}

                    {loading && (
                        <div className="empty-state">
                            Loading shift dashboard...
                        </div>
                    )}

                    {!loading && data && (
                        <>
                            <div className="stats-grid">
                                {stats.map(stat => (
                                    <div className="stat-card" key={stat.label}>
                                        <div className="stat-top">
                                            <span>{stat.label}</span>
                                            <div className={`stat-icon ${stat.color}`}>
                                                <stat.icon size={20} />
                                            </div>
                                        </div>
                                        <strong>{stat.value}</strong>
                                    </div>
                                ))}
                            </div>

                            <section className="section">
                                <div className="section-heading">
                                    <div>
                                        <h2>
                                            <UsersRound size={21} />
                                            Employee workloads
                                        </h2>
                                        <p>
                                            Assigned cleaning hours for the day
                                        </p>
                                    </div>
                                    <span className="muted">
                                        {employees.filter(e => e.isActive).length}
                                        {" "}active employees
                                    </span>
                                </div>

                                <div className="employee-grid">
                                    {employees.map(employee => {
                                        const percentage =
                                            employee.maxDailyWorkingMinutes > 0
                                                ? Math.min(
                                                    100,
                                                    employee.workload /
                                                    employee.maxDailyWorkingMinutes * 100
                                                )
                                                : 0;

                                        return (
                                            <article
                                                className={`employee-card ${
                                                    !employee.isActive ? "inactive" : ""
                                                }`}
                                                key={employee.id}
                                            >
                                                <div className="employee-header">
                                                    <div className="avatar">
                                                        {employee.firstName[0]}
                                                        {employee.lastName[0]}
                                                    </div>
                                                    <div>
                                                        <strong>
                                                            {employee.firstName} {employee.lastName}
                                                        </strong>
                                                        <span className="employee-status">
                                                            {employee.isActive ? "Active" : "Inactive"}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="workload-label">
                                                    <span>
                                                        {formatDuration(employee.workload)}
                                                    </span>
                                                    <span>
                                                        {formatDuration(employee.maxDailyWorkingMinutes)}
                                                        {" "}limit
                                                    </span>
                                                </div>

                                                <div className="progress-track">
                                                    <div
                                                        className={`progress-fill ${
                                                            percentage >= 90 ? "high" : ""
                                                        }`}
                                                        style={{ width: `${percentage}%` }}
                                                    />
                                                </div>

                                                <div className="employee-footer">
                                                    {employee.assignedBookingIds.length}
                                                    {" "}assigned bookings
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            </section>

                            <section className="section bookings-section">
                                <div className="section-heading">
                                    <div>
                                        <h2>
                                            <ClipboardList size={21} />
                                            Cleaning bookings
                                        </h2>
                                        <p>
                                            Review and manage daily assignments
                                        </p>
                                    </div>
                                </div>

                                <div className="filters">
                                    {([
                                        ["ALL", "All bookings"],
                                        ["ASSIGNED", "Assigned"],
                                        ["NEEDS_REVIEW", "Needs review"],
                                        ["UNASSIGNED", "Unassigned"]
                                    ] as [Filter, string][]).map(([value, label]) => (
                                        <button
                                            key={value}
                                            className={`filter ${
                                                filter === value ? "active" : ""
                                            }`}
                                            onClick={() => setFilter(value)}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                <div className="booking-list">
                                    {visibleBookings.length === 0 && (
                                        <div className="empty-state">
                                            <ClipboardList size={28} />
                                            <p>No bookings in this category.</p>
                                        </div>
                                    )}

                                    {visibleBookings.map(booking => {
                                        const employee = employees.find(
                                            e => e.id === booking.assignedEmployeeId
                                        );

                                        const editable =
                                            booking.status !== "CANCELLED" &&
                                            booking.status !== "COMPLETED";

                                        return (
                                            <article
                                                className="booking-card"
                                                key={booking.id}
                                            >
                                                <div className="booking-main">
                                                    <div className="booking-title">
                                                        <span className="booking-id">
                                                            #{booking.id}
                                                        </span>
                                                        <span className={`status ${booking.status.toLowerCase()}`}>
                                                            {statusLabels[booking.status]}
                                                        </span>
                                                    </div>

                                                    <h3>{booking.customerName}</h3>
                                                    <p>{booking.cleaningType}</p>

                                                    <div className="booking-detail">
                                                        <MapPin size={15} />
                                                        {booking.address}
                                                    </div>
                                                </div>

                                                <div className="booking-time">
                                                    <Clock3 size={18} />
                                                    <div>
                                                        <strong>
                                                            {formatTime(booking.startTime)}
                                                            {" – "}
                                                            {formatTime(booking.endTime)}
                                                        </strong>
                                                        <span>
                                                            {formatDuration(booking.duration)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="booking-assignment">
                                                    {employee ? (
                                                        <>
                                                            <div className="assigned-person">
                                                                <UserRound size={17} />
                                                                <strong>
                                                                    {employee.firstName} {employee.lastName}
                                                                </strong>
                                                            </div>
                                                            <span className="muted">
                                                                {booking.assignmentSource === "AUTO"
                                                                    ? "Automatically assigned"
                                                                    : "Manually assigned"}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <strong>No employee assigned</strong>
                                                            <span className="muted">
                                                                {booking.reason || "Awaiting planning"}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>

                                                {editable && (
                                                    <div className="booking-actions">
                                                        <button
                                                            className="button secondary"
                                                            disabled={busy}
                                                            onClick={() =>
                                                                setSelectedBooking(booking)
                                                            }
                                                        >
                                                            {employee ? "Reassign" : "Assign"}
                                                            <ArrowRight size={15} />
                                                        </button>

                                                        {employee && (
                                                            <button
                                                                className="icon-button danger"
                                                                disabled={busy}
                                                                aria-label={`Unassign booking ${booking.id}`}
                                                                title="Remove assignment"
                                                                onClick={() =>
                                                                    void execute(
                                                                        () => api.unassignBooking(booking.id),
                                                                        "Assignment removed."
                                                                    )
                                                                }
                                                            >
                                                                <Trash2 size={17} />
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </article>
                                        );
                                    })}
                                </div>
                            </section>

                            <footer className="page-footer">
                                ShiftFlow · Cleaning shift management demo
                            </footer>
                        </>
                    )}
                </div>
            </main>

            {selectedBooking && (
                <AssignmentDialog
                    key={selectedBooking.id}
                    booking={selectedBooking}
                    onClose={() => setSelectedBooking(null)}
                    onSuccess={dashboard => {
                        setData(dashboard);
                        setError("");
                        setNotice("Assignment successfully updated.");
                    }}
                />
            )}
        </div>
    );
}
