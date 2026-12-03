
import { Employee } from "../../domain/entities/Employee.js";
import { CleaningBooking } from "../../domain/entities/CleaningBooking.js";
import { AvailabilityPeriod } from "../../domain/valueObjects/AvailabilityPeriod.js";

export const DEMO_DATE = "2026-12-04";

// December 4 is Finnish winter time (UTC+02:00).
export function demoTime(time: string): Date {
    return new Date(`${DEMO_DATE}T${time}:00+02:00`);
}

export function createDemoData(): {
    employees: Employee[];
    bookings: CleaningBooking[];
} {
    const employees: Employee[] = [
        Employee.create(
            1, "Anna", "Virtanen", true, 480,
            [
                AvailabilityPeriod.create(
                    1, 1, demoTime("08:00"), demoTime("16:00")
                )
            ]
        ),
        Employee.create(
            2, "Mika", "Korhonen", true, 480,
            [
                AvailabilityPeriod.create(
                    2, 2, demoTime("10:00"), demoTime("18:00")
                )
            ]
        ),
        Employee.create(
            3, "Laura", "Nieminen", true, 360,
            [
                AvailabilityPeriod.create(
                    3, 3, demoTime("08:00"), demoTime("14:00")
                )
            ]
        ),
        Employee.create(
            4, "Sara", "Laine", false, 480,
            [
                AvailabilityPeriod.create(
                    4, 4, demoTime("08:00"), demoTime("18:00")
                )
            ]
        )
    ];

    const bookings: CleaningBooking[] = [
        CleaningBooking.create(
            101, 1,
            demoTime("08:00"), demoTime("10:00"),
            "ASSIGNED",
            "Home cleaning",
            "Fictional Street 1, Helsinki",
            "Standard two-hour cleaning",
            "Demo Customer A"
        ),
        CleaningBooking.create(
            102, 0,
            demoTime("09:00"), demoTime("11:00"),
            "PENDING",
            "Home cleaning",
            "Fictional Street 2, Helsinki",
            "Kitchen and bathroom",
            "Demo Customer B"
        ),
        CleaningBooking.create(
            103, 0,
            demoTime("11:00"), demoTime("13:00"),
            "PENDING",
            "Home cleaning",
            "Fictional Street 3, Helsinki",
            "Weekly maintenance",
            "Demo Customer C"
        ),
        CleaningBooking.create(
            104, 0,
            demoTime("13:00"), demoTime("15:00"),
            "PENDING",
            "Deep cleaning",
            "Fictional Street 4, Helsinki",
            "Additional attention to floors",
            "Demo Customer D"
        ),
        CleaningBooking.create(
            105, 0,
            demoTime("16:00"), demoTime("18:00"),
            "PENDING",
            "Home cleaning",
            "Fictional Street 5, Helsinki",
            "Evening shift",
            "Demo Customer E"
        ),
        CleaningBooking.create(
            106, 0,
            demoTime("18:00"), demoTime("20:00"),
            "PENDING",
            "Home cleaning",
            "Fictional Street 6, Helsinki",
            "No employee is available during this window",
            "Demo Customer F"
        )
    ];

    // Keep the employee's schedule consistent with booking #101.
    employees[0]!.assignBooking(bookings[0]!);

    return { employees, bookings };
}
