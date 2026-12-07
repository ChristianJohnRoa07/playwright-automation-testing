import { test, expect } from '@playwright/test';
import { OmnixHomepage } from './pages/OmnixHomepage';
import { Inputs } from './constants/Inputs';

// Bypass SSL certificate errors for QA staging environments
test.use({ ignoreHTTPSErrors: true });

test.describe('Cebu Pacific QA - Flight Search & SRE Telemetry', () => {

  test('Execute Search Flow with Telemetry and Web-First Assertions', async ({ page }) => {
    // ------------------------------------------------------------------------
    // SRE DIAGNOSTIC HOOKS: Network & Console Monitoring
    // ------------------------------------------------------------------------

    // 1. Capture Browser Console Errors
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.error(`[Browser Console Error] ${msg.text()}`);
      }
    });

    // 2. Capture Unhandled Page Errors / JS Exceptions
    page.on('pageerror', exception => {
      console.error(`[Unhandled Exception] ${exception.message}`);
    });

    // 3. Monitor HTTP 4xx/5xx API Failures
    page.on('response', response => {
      const status = response.status();
      const url = response.url();

      if (status >= 400) {
        console.warn(`[HTTP ${status} Failure] URL: ${url}`);
      }
    });

    // ------------------------------------------------------------------------
    // TEST EXECUTION (POM Pattern)
    // ------------------------------------------------------------------------
    const homePage = new OmnixHomepage(page);
    const { flight } = Inputs;

    // Step 1: Navigate & Handle Privacy / Advisory Banners
    await homePage.navigateToHomePage(Inputs.baseUrl);

    // Step 2: Dynamic Web-First Assertion Check
    await homePage.verifyHomePageLoaded();

    // Step 3: Execute Flight Search (MNL -> CEB, Round-trip, return day from Inputs)
    await homePage.searchFlight(
      flight.destination.code,
      flight.returnDay,
      flight.destination.name
    );
  });

});