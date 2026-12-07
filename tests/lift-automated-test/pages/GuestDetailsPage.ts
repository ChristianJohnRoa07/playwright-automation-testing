import { expect, Locator, Page } from '@playwright/test';

export class GuestDetailsPage {

    readonly page: Page;
    readonly guestDetailsHeading: Locator;

    constructor(page: Page) {
        this.page = page;
        this.guestDetailsHeading = page.getByRole('heading', { name: 'Guest details', exact: true });

    }

    async verifyGuestDetailsPage() {
        await expect(this.page).toHaveURL(/\/flights\/guest-details\/?$/i);
        await expect(this.guestDetailsHeading).toBeVisible();
    }
}