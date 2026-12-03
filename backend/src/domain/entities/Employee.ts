
import { Availability } from "./Availability.js";

export class Employee {
 
  constructor(
    private _id: number,
    private _firstName: string,
    private _lastName: string,
    private _isActive: boolean,
    private _maxDailyWorkingHours: number,
    private _maxWeeklyWorkingHours: number,
    private _availabilityPeriods: Availability[],
  ) {}


  public static create(
    id: number,
    firstName: string,
    lastName: string,
    isActive: boolean,
    maxDailyWorkingHours: number,
    maxWeeklyWorkingHours: number,
    _availabilityPeriods: Availability[] = []
  ): Employee {
    return new Employee(
      id,
      firstName,
      lastName,
      isActive,
      maxDailyWorkingHours,
      maxWeeklyWorkingHours,
      _availabilityPeriods,
    );
  }
  



}