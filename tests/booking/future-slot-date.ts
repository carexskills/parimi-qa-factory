import { nextWeekday } from '../../helpers/dates.js';
import { clinicDay } from '../../pages/PatientBooking.js';

export function futureSlotDate(scenarioDay: 1 | 2 | 3 | 4, repeatEachIndex: number): Date {
  // Give each future-slot scenario a separate clinic weekday in each repeat.
  let date = clinicDay();
  const weekdays = scenarioDay + repeatEachIndex * 4;
  for (let day = 0; day < weekdays; day++) {
    date = nextWeekday(date);
  }
  return date;
}
