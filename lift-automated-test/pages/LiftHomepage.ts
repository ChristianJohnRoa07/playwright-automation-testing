import { expect, Locator, Page } from '@playwright/test';

export class LiftHomepage {
  readonly page: Page;
  readonly acceptCookies: Locator;
  readonly oneWayOption: Locator;
  readonly roundTripOption: Locator;
  readonly multiCityOption: Locator;
  readonly fromLabel: Locator;
  readonly originCode: Locator;
  readonly originCity: Locator;
  readonly toLabel: Locator;
  readonly destinationPrompt: Locator;
  readonly travelDates: Locator;
  readonly searchFlightsButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.acceptCookies = page.getByRole('button', { name: /accept cookies/i });
    this.oneWayOption = page.getByText('One-way', { exact: true });
    this.roundTripOption = page.getByText('Roundtrip', { exact: true });
    this.multiCityOption = page.getByText('Multi-city', { exact: true });
    this.fromLabel = page.getByText('From', { exact: true });
    this.originCode = page.getByText('MNL', { exact: true });
    this.originCity = page.getByText('Manila', { exact: true });
    this.toLabel = page.getByText('To', { exact: true });
    this.destinationPrompt = page.getByText('Choose Destination', { exact: true });
    this.travelDates = page.getByText('Travel dates', { exact: true }).last();
    this.searchFlightsButton = page
      .locator('button[type="submit"]:has(svg)')
      .or(page.getByRole('button', { name: 'Search', exact: true }))
      .filter({ visible: true })
      .last();
  }

  async navigateToHomePage(baseUrl: string) {
    await this.page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
  }

  async verifyHomePageLoaded() {
    await expect(this.page).toHaveURL(/\/en\/ph\/?$/i);
    await expect(this.acceptCookies).toBeVisible();
    await this.acceptCookies.click();

    await expect(this.oneWayOption).toBeVisible();
    await expect(this.roundTripOption).toBeVisible();
    await expect(this.multiCityOption).toBeVisible();
  }

  async verifyBookingFormDefaults() {
    await expect(this.fromLabel).toBeVisible();
    await expect(this.originCode).toBeVisible();
    await expect(this.originCity).toBeVisible();
    await expect(this.toLabel).toBeVisible();
    await expect(this.destinationPrompt).toBeVisible();
  }

  async searchFlight(destinationCode: string, destinationName: string, departDay: string, returnDay: string) {
    await this.destinationPrompt.click();

    const destinationOption = this.page
      .getByText(destinationName, { exact: true })
      .filter({ visible: true })
      .last();

    if (await destinationOption.count() === 0) {
      const destinationSearch = this.page.getByRole('textbox').filter({ visible: true }).last();
      await expect(destinationSearch).toBeVisible();
      await destinationSearch.fill(destinationCode);
    }

    await expect(destinationOption).toBeVisible();
    await destinationOption.click();
    await this.roundTripOption.click();
    await this.selectDepartDate(departDay);
    await this.selectReturnDate(returnDay);
    await this.searchFlightsButton.click();
  }

  private async selectDepartDate(departDay: string) {
    await this.travelDates.click();

    const departDate = this.page
      .getByText(new RegExp(`^0?${departDay}(?:\\s+[\\d.,]+K?)?$`))
      .filter({ visible: true })
      .first();
    await expect(departDate).toBeVisible();
    await departDate.click();

    const confirmDatesButton = this.page
      .getByRole('button', { name: /apply|confirm|done|select dates/i })
      .filter({ visible: true })
      .last();

    if (await confirmDatesButton.count() > 0) {
      await confirmDatesButton.click();
    }
  }

  private async selectReturnDate(returnDay: string) {
    await this.travelDates.click();

    const returnDate = this.page
      .getByText(new RegExp(`^0?${returnDay}(?:\\s+[\\d.,]+K?)?$`))
      .filter({ visible: true })
      .first();
    await expect(returnDate).toBeVisible();
    await returnDate.click();

    const confirmDatesButton = this.page
      .getByRole('button', { name: /apply|confirm|done|select dates/i })
      .filter({ visible: true })
      .last();

    if (await confirmDatesButton.count() > 0) {
      await confirmDatesButton.click();
    }
  }
}
