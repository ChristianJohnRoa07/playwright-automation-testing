/**
 * Centralized test inputs for the Omnix booking specs.
 * Change values here instead of editing the spec or page objects.
 */

export const Inputs = {
  baseUrl: 'https://omnix-qarel.cebupacificair.com/en-PH/',

  // Flight search
  flight: {
    origin: { code: 'MNL', name: 'Manila' },       // default "From" on the widget
    destination: { code: 'CEB', name: 'Cebu' },    // code is typed, name is the dropdown option label
    tripType: 'Round-trip',
    departDay: null as string | null,              // null = keep the default (today)
    returnDay: '10',                               // day of month; must be a day shown in the calendar
  },
} as const;

export type FlightInputs = typeof Inputs.flight;