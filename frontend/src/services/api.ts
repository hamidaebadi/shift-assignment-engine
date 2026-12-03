
import type {
    Dashboard,
    EligibleEmployee
} from "../types";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

async function request<T>(
    path: string,
    options?: RequestInit
): Promise<T> {
    const response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options?.headers
        }
    });

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
            data.error || "Something went wrong"
        );
    }

    return response.json();
}

export const api = {

    getDashboard: () =>
        request<Dashboard>("/dashboard"),

    generatePlan: () =>
        request<Dashboard>("/plan", {
            method: "POST"
        }),

    getEligibleEmployees: (bookingId: number) =>
        request<EligibleEmployee[]>(
            `/bookings/${bookingId}/eligible-employees`
        ),

    assignBooking: (
        bookingId: number,
        employeeId: number
    ) =>
        request<Dashboard>(
            `/bookings/${bookingId}/assign`,
            {
                method: "POST",
                body: JSON.stringify({ employeeId })
            }
        ),

    unassignBooking: (bookingId: number) =>
        request<Dashboard>(
            `/bookings/${bookingId}/assignment`,
            { method: "DELETE" }
        ),

    resetDemo: () =>
        request<Dashboard>("/reset", {
            method: "POST"
        })
};
