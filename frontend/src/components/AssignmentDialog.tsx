
import { useEffect, useState } from "react";
import { X, UserRound, AlertCircle, Check } from "lucide-react";
import { api } from "../services/api";

import type {
    Booking,
    EligibleEmployee,
    Dashboard
} from "../types";

interface Props {
    booking: Booking;
    onClose: () => void;
    onSuccess: (dashboard: Dashboard) => void;
}

export default function AssignmentDialog({
    booking,
    onClose,
    onSuccess
}: Props) {

    const [employees, setEmployees] =
        useState<EligibleEmployee[]>([]);

    const [selected, setSelected] =
        useState<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        api.getEligibleEmployees(booking.id)
            .then(data => {
                if (!cancelled) setEmployees(data);
            })
            .catch(err => {
                if (!cancelled) setError(err.message);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [booking.id]);

    async function handleAssign() {
        if (selected === null) return;

        setSaving(true);
        setError("");

        try {
            const dashboard = await api.assignBooking(
                booking.id,
                selected
            );

            onSuccess(dashboard);
            onClose();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Assignment failed"
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="modal-backdrop">
            <section
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="dialog-title"
            >
                <div className="modal-header">
                    <div>
                        <h2 id="dialog-title">
                            {booking.assignedEmployeeId
                                ? "Reassign booking"
                                : "Assign employee"}
                        </h2>
                        <p>
                            Booking #{booking.id} · {booking.customerName}
                        </p>
                    </div>

                    <button
                        className="icon-button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close dialog"
                    >
                        <X size={21} />
                    </button>
                </div>

                <div className="modal-body">
                    <h4>Eligible employees</h4>

                    <p className="muted">
                        Only employees who meet the scheduling
                        requirements are listed.
                    </p>

                    {loading && <p>Finding employees...</p>}

                    {error && (
                        <div className="error-message">
                            <AlertCircle size={18} />
                            {error}
                        </div>
                    )}

                    {!loading && !error && employees.length === 0 && (
                        <div className="empty-state">
                            <AlertCircle size={28} />
                            <h3>No eligible employees</h3>
                            <p>
                                Nobody meets the availability,
                                scheduling and working-hour requirements.
                            </p>
                        </div>
                    )}

                    {employees.map(employee => (
                        <button
                            key={employee.id}
                            className={`employee-option ${
                                selected === employee.id
                                    ? "selected"
                                    : ""
                            }`}
                            onClick={() => setSelected(employee.id)}
                            disabled={saving}
                        >
                            <div className="avatar">
                                <UserRound size={20} />
                            </div>

                            <div className="option-details">
                                <strong>
                                    {employee.firstName} {employee.lastName}
                                </strong>
                                <span>
                                    {(employee.workload / 60).toFixed(1)}h
                                    assigned
                                </span>
                            </div>

                            {selected === employee.id && (
                                <Check size={20} />
                            )}
                        </button>
                    ))}
                </div>

                <div className="modal-footer">
                    <button
                        className="button secondary"
                        onClick={onClose}
                        disabled={saving}
                    >
                        Cancel
                    </button>

                    <button
                        className="button primary"
                        disabled={selected === null || saving}
                        onClick={handleAssign}
                    >
                        {saving ? "Assigning..." : "Confirm assignment"}
                    </button>
                </div>
            </section>
        </div>
    );
}
