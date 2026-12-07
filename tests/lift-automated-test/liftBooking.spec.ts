import { test } from '@playwright/test';
import { LiftInputs } from './constants/LiftInputs';
import { LiftHomepage } from './pages/LiftHomepage';
import { SelectFlightPage } from './pages/SelectFlightPage';
import { GuestDetailsPage } from './pages/GuestDetailsPage';

test.describe('Lift Anon IB', () => {
  test('completes a booking search through guest details', async ({ page }) => {
    const { baseUrl, flight } = LiftInputs;

    await test.step('Search for a round-trip flight', async () => {
      const liftHomepage = new LiftHomepage(page);

      await liftHomepage.navigateToHomePage(baseUrl);
      await liftHomepage.verifyHomePageLoaded();
      await liftHomepage.verifyBookingFormDefaults();
      await liftHomepage.searchFlight(
        flight.destination.code,
        flight.destination.name,
        flight.departDay,
        flight.returnDay
      );
    });

    await test.step('Select flights and continue through review', async () => {
      const selectFlightPage = new SelectFlightPage(page);

      await selectFlightPage.verifySelectFlightPage();
      await selectFlightPage.selectFirstAvailableDepartureFlight();
      await selectFlightPage.selectFirstAvailableReturnFlight();
      await selectFlightPage.selectGoBasicAndContinue();
      await selectFlightPage.continueToGuestDetails();
    });

    await test.step('Verify the guest details page', async () => {
      const guestDetailsPage = new GuestDetailsPage(page);
      await guestDetailsPage.verifyGuestDetailsPage();
    });
  });
});