import { expect, Locator, Page } from '@playwright/test';

export class SelectFlightPage {

    readonly page: Page;
    readonly selectFlightHeading: Locator;
    readonly reviewFlightHeading: Locator;
    readonly guestDetailsHeading: Locator;
    readonly goBasicOption: Locator;
    readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.selectFlightHeading = page.getByRole('heading', { name: 'Select flight', exact: true });
        this.reviewFlightHeading = page.getByRole('heading', { name: 'Review your flight', exact: true });
        this.guestDetailsHeading = page.getByRole('heading', { name: 'Guest details', exact: true });
        this.goBasicOption = page.getByRole('button', { name: /GO Basic Fare only/i });
        this.continueButton = page.getByRole('button', { name: /continue/i }).filter({ visible: true }).last();
    }

    async verifySelectFlightPage() {
        await expect(this.page).toHaveURL(/\/flights\/?$/i);
        await expect(this.selectFlightHeading).toBeVisible();
    }

    async selectFirstAvailableDepartureFlight() {
        await this.selectFirstAvailableFlight();
    }

    async selectFirstAvailableReturnFlight() {
        const returnJourney = this.page
            .getByText(/Cebu[\s\S]*Manila/)
            .filter({ visible: true })
            .first();
        await expect(returnJourney).toBeVisible();
        await returnJourney.click();
        await this.selectFirstAvailableFlight();
    }

    private async selectFirstAvailableFlight() {
        const firstFlight = this.page
            .getByText(/^\d{2}:\d{2}$/)
            .filter({ visible: true })
            .first();
        await expect(firstFlight).toBeVisible();
        await firstFlight.click();
    }

    async selectGoBasicAndContinue() {
        await expect(this.goBasicOption).toBeVisible();
        if (await this.goBasicOption.getAttribute('aria-pressed') !== 'true') {
            await this.goBasicOption.click();
        }
        await expect(this.goBasicOption).toHaveAttribute('aria-pressed', 'true');
        await expect(this.continueButton).toBeEnabled();
        await this.continueButton.click();
        await this.verifyReviewYourFlightPage();
    }

    async verifyReviewYourFlightPage() {
        await expect(this.page).toHaveURL(/\/flights\/review\/?$/i);
        await expect(this.reviewFlightHeading).toBeVisible();
    }

    async continueToGuestDetails() {
        await this.continueButton.click();
        await this.page.waitForURL(/\/flights\/guest-details\/?$/i);
    }
}