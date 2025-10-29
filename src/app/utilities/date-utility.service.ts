import { Injectable } from '@angular/core';

export type DayOfWeek = { day: string; rest: string };

@Injectable({
  providedIn: 'root',
})
export class DateUtilityService {
  constructor() {}

  getWeekRangeArray(date: Date): DayOfWeek[] {
    // Find the Monday of the current week
    const day = date.getDay();
    const diffToMonday = (day === 0 ? -6 : 1) - day;
    const monday = new Date(date);
    monday.setDate(date.getDate() + diffToMonday);

    // Generate the array of dates from Monday to Friday
    const weekRange = [];
    const dayOptions: Intl.DateTimeFormatOptions = { weekday: 'long' };
    const dateOptions: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: 'long',
    };
    for (let i = 0; i < 5; i++) {
      const currentDay = new Date(monday);
      currentDay.setDate(monday.getDate() + i);
      const dayStr = currentDay.toLocaleDateString('FR-fr', dayOptions);
      const dateStr = currentDay
        .toLocaleDateString('FR-fr', dateOptions)
        .replace(',', '');
      weekRange.push({ day: dayStr, rest: dateStr });
    }

    return weekRange;
  }
  formatFrenchDate(dateString: string): string {
    // Map of month numbers to French names
    const monthNames: { [key: string]: string } = {
      '01': 'janvier',
      '02': 'février',
      '03': 'mars',
      '04': 'avril',
      '05': 'mai',
      '06': 'juin',
      '07': 'juillet',
      '08': 'août',
      '09': 'septembre',
      '10': 'octobre',
      '11': 'novembre',
      '12': 'décembre',
    };
    // Check if dateString is defined and properly formatted
    if (!dateString) {
      return ''; // or handle the undefined case as needed
    }
    const parts = dateString.split('-');
    if (parts.length !== 3) {
      return ''; // or handle the invalid date format case as needed
    }
    const [year, month, day] = parts;
    // Format the date as "DD mois YYYY"
    return `${day} ${monthNames[month]} ${year}`;
  }
  
}
