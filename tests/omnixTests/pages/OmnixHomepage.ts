import { Page, Locator, expect } from '@playwright/test';

export class OmnixHomepage {
  readonly page: Page;
  readonly cookieBannerAgreeBtn: Locator;
  readonly originInput: Locator;
  readonly destinationInput: Locator;
  readonly departDateInput: Locator;
  readonly returnDateInput: Locator;
  readonly selectDatesModalBtn: Locator;
  readonly searchFlightsBtn: Locator;
  readonly logo: Locator;

  constructor(page: Page) {
    this.page = page;

    // Cookie banner button
    this.cookieBannerAgreeBtn = page.getByText('I agree', { exact: true }).first();

    // Flight widget inputs
    this.originInput = page.getByPlaceholder(/from/i)
      .or(page.locator('input[aria-label*="From"]'))
      .or(page.getByText('Manila MNL'))
      .first();

    this.destinationInput = page.getByPlaceholder(/destination|to/i)
      .or(page.locator('input[aria-label*="To"]'))
      .or(page.getByText(/select destination/i))
      .first();

    this.departDateInput = page.getByText(/depart/i)
      .or(page.locator('input[placeholder*="Depart"]'))
      .or(page.locator('[data-testid*="depart"]'))
      .first();

    this.returnDateInput = page.getByText(/return/i)
      .or(page.locator('input[placeholder*="Return"]'))
      .or(page.locator('[data-testid*="return"]'))
      .first();

    this.selectDatesModalBtn = page.getByRole('button', { name: 'Select dates' })
      .or(page.locator('button:has-text("Select dates")'))
      .first();

    this.searchFlightsBtn = page.locator('button[type="submit"]')
      .or(page.getByRole('button', { name: /search/i }))
      .or(page.locator('button:has-text("Search")'))
      .or(page.locator('.search-button, .btn-search, [data-testid*="search"]'))
      .first();

    this.logo = page.locator('a').filter({ hasText: /cebu pacific/i }).first();
  }

  /**
   * Navigates to the QA environment homepage and waits for network idle.
   */
  async navigateToHomePage(baseUrl: string) {
    await this.page.goto(baseUrl, {
      waitUntil: 'domcontentloaded',
    });

    // Dismiss cookie banner: click() auto-waits up to 8s for the button to appear.
    // If the banner never shows, the timeout is swallowed and the test carries on.
    await this.cookieBannerAgreeBtn
      .click({ timeout: 8000 })
      .catch(() => { }); // banner not shown, carry on
  }

  /**
   * Verifies core elements are rendered and actionable using web-first assertions.
   */
  async verifyHomePageLoaded() {
    await expect(this.page).toHaveURL(/.*\/en-PH\//);

    // Wait for flight widget container to mount in DOM
    await this.page.waitForLoadState('load');

    await expect(this.searchFlightsBtn).toBeVisible({ timeout: 20000 });
    await expect(this.searchFlightsBtn).toBeEnabled();
  }

  /**
  * Opens the trip-type dropdown and picks "Round-trip".
  */
  async selectRoundTrip() {
    await this.page
      .getByText('Round-trip', { exact: true })
      .filter({ visible: true })
      .first()
      .click();

    // With the dropdown open there are two "Round-trip" texts; the option is the later one.
    await this.page
      .getByText('Round-trip', { exact: true })
      .filter({ visible: true })
      .last()
      .click();
  }

  /**
  * Opens the calendar, picks the RETURN day (Depart stays at its default),
  * then confirms with "Select dates".
  * Left panel = current month, right panel = next month.
  */
  async selectReturnDate(returnDay: string, returnInNextMonth = false) {
    // "Returning on" is an input placeholder, so getByText can't see it.
    const dateField = this.page
      .getByPlaceholder(/returning on/i)
      .or(this.page.locator('input[placeholder*="Return" i]'))
      .or(this.page.getByRole('textbox', { name: /return/i }))
      .filter({ visible: true })
      .first();

    // The destination autocomplete can still be closing and swallow the first click,
    // so retry until the calendar is actually open.
    await expect(async () => {
      await dateField.click({ timeout: 3000 });
      await expect(this.selectDatesModalBtn).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 20000 });

    // Cells hold the day plus a fare like "3.3K", so allow an optional fare suffix.
    const cells = this.page
      .getByText(new RegExp(`^${returnDay}(?:\\s+[\\d.,]+K?)?$`))
      .filter({ visible: true });

    await (returnInNextMonth ? cells.last() : cells.first()).click();

    await this.selectDatesModalBtn.click();
  }

  /**
   * Reads the displayed value of a field on the "Search Flight" screen
   * (works for both <input> values and plain text next to the label).
   */
  private async readField(label: string): Promise<string> {
    const labelEl = this.page
      .getByText(label, { exact: true })
      .filter({ visible: true })
      .last();
    await expect(labelEl).toBeVisible({ timeout: 10000 });

    return labelEl.evaluate((el, lbl) => {
      let node: HTMLElement | null = el as HTMLElement;
      for (let i = 0; i < 4 && node; i++) {
        node = node.parentElement;
        if (!node) break;
        const inputs = Array.from(
          node.querySelectorAll('input, select, textarea')
        ) as HTMLInputElement[];
        const inputVal = inputs.map(x => x.value).join(' ').trim();
        const text = (node.innerText || '').replace(lbl, '').trim();
        if (inputVal || text) return inputVal || text;
      }
      return '';
    }, label);
  }

  /**
   * Waits for the "Search Flight" screen and asserts all fields have values.
   */
  async verifySearchFlightPage(returnDay: string) {
    await expect(
      this.page.getByText('Search Flight', { exact: true }).filter({ visible: true }).first()
    ).toBeVisible({ timeout: 15000 });

    const dateRe = /\d{1,2}\s+[A-Za-z]{3}\s+\d{4}/;
    const codeRe = /\b[A-Z]{3}\b/; // e.g. "Manila MNL", "Cebu CEB"

    await expect.poll(() => this.readField('From')).toMatch(codeRe);
    await expect.poll(() => this.readField('To')).toMatch(codeRe);
    await expect.poll(() => this.readField('Depart')).toMatch(dateRe);
    await expect
      .poll(() => this.readField('Return'))
      .toMatch(new RegExp(`^\\s*0?${returnDay}\\s+[A-Za-z]{3}\\s+\\d{4}`));
    await expect.poll(() => this.readField('Adults')).toMatch(/^\s*\d+(\s|$)/);
  }

  /**
   * Full round-trip search flow.
   * destinationName is the label shown in the dropdown (e.g. "Cebu" for CEB).
   */
  async searchFlight(destinationCode: string, returnDay: string, destinationName = 'Cebu') {
    // 1. Destination
    await this.destinationInput.click();
    await this.destinationInput.fill('');
    await this.destinationInput.pressSequentially(destinationCode, { delay: 100 });

    const destinationOption = this.page
      .locator('a:visible')
      .filter({ hasText: new RegExp(`^\\s*${destinationName}\\s*$`) })
      .first();

    await expect(destinationOption).toBeVisible({ timeout: 10000 });
    await destinationOption.click();

    // "To" must now have a value containing the airport code
    await expect(this.destinationInput).not.toHaveValue('', { timeout: 10000 });
    await expect(this.destinationInput).toHaveValue(new RegExp(destinationCode), { timeout: 10000 });

    // 2. Round-trip
    await this.selectRoundTrip();

    // 3. Return date -> "Select dates"
    await this.selectReturnDate(returnDay);

    // 4. Wait for the "Search Flight" screen and check the field values
    await this.verifySearchFlightPage(returnDay);

    // 5. Click "Search flights" on that screen
    await this.page
      .getByRole('button', { name: /search flights/i })
      .filter({ visible: true })
      .last()
      .click();
  }
}