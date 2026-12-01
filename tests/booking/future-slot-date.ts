import { nextWeekday } from '../../helpers/dates.js';
import { clinicDay } from '../../pages/PatientBooking.js';

export function futureSlotDate(scenarioDay: 1 | 2 | 3, repeatEachIndex: number): Date {
  // Each repeat gets three weekdays, one for each scenario that books a slot.
  let date = clinicDay();
  const weekdays = scenarioDay + repeatEachIndex * 3;
  for (let day = 0; day < weekdays; day++) {
    date = nextWeekday(date);
  }
  return date;
}
