/**
 * Centralized test inputs for the Lift booking specs.
 * Change values here instead of editing the spec or page objects.
 */

export const LiftInputs = {
  baseUrl: 'https://lift-fe-uat.cebupacificair.com/en/ph',

  // Flight search
  flight: {
    origin: { code: 'MNL', name: 'Manila' },       
    destination: { code: 'CEB', name: 'Cebu' },    
    tripType: 'Round-trip',
    departDay: '7',              
    returnDay: '10',                               
  },
} as const;

export type LiftFlightInputs = typeof LiftInputs.flight;