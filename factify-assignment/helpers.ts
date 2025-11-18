import { test, expect, Page } from '@playwright/test';


const BASE_URL = 'https://atid.store/store/';


async function goToHome(page: Page) {
  await page.goto(BASE_URL);
}

function parseMoney(text: string): number {
  return parseFloat(text.replace(/[^\d.]/g, ''));
}

async function selectShippingMethod(page: Page, number: number) {
  const shippingId = `shipping_method_0_flat_rate${number}`;

  await page.locator(`label[for="${shippingId}"]`).click();

  const cartTotals = page.locator('.cart_totals');
  await expect(cartTotals).not.toHaveClass(/processing/);

  const priceText = await page
    .locator(`label[for="${shippingId}"] bdi`)
    .innerText();

  return parseMoney(priceText);
}

async function selectAndAddProductToCart(page: Page) {
    await goToHome(page);

    const inStockProduct = page
      .locator('.astra-shop-thumbnail-wrap')
      .filter({ hasNot: page.getByText('Out of stock') })
      .first();

    await inStockProduct.click();
    await expect(page.locator('h1')).toBeVisible();

    await page.locator('input[name="quantity"]').fill('2');
    await page.locator('button[name="add-to-cart"]').click();

    await page.getByTitle('View your shopping cart').click();
    await expect(page.locator('h1')).toBeVisible();

;
}

async function fillCheckoutForm(page: Page, email: string) {
  await page.locator('#billing_first_name').fill('Reut');
  await page.locator('#billing_last_name').fill('Maharat');
  await page.locator('#billing_address_1').fill('Dizengoff 100');
  await page.locator('#billing_city').fill('Tel Aviv');
  await page.locator('#billing_postcode').fill('61000');
  await page.locator('#billing_phone').fill('0501234567');
  await page.locator('#billing_email').fill(email);
;
}

async function expectRequiredError(page: Page, fieldId: string) {
  await expect(page.locator(`li[data-id="${fieldId}"]`)).toBeVisible();
}

export{expectRequiredError,fillCheckoutForm,selectAndAddProductToCart,selectShippingMethod,parseMoney,goToHome}