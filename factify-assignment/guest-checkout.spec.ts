import { test, expect, Page } from '@playwright/test';
import { expectRequiredError, fillCheckoutForm, goToHome, parseMoney, selectAndAddProductToCart, selectShippingMethod } from './helpers';


const BASE_URL = 'https://atid.store/store/';


test.describe('Test', () => {
  test('Scenario 1 – should validate guest checkout journey (Up To Payment)', async ({ page }) => {
    await selectAndAddProductToCart(page)
    await expect(page.locator('input.qty')).toHaveValue('2');

    const cartSubtotalText = await page
      .locator('.cart_totals tr.cart-subtotal td[data-title="Subtotal"] bdi')
      .innerText();
    const subtotal = parseMoney(cartSubtotalText);

    const totalLocator = page.locator('tr.order-total td[data-title="Total"] bdi');

    const express = await selectShippingMethod(page, 3);
    
    const totalExpressText = await totalLocator.innerText();
    const totalExpress = parseMoney(totalExpressText);
    
    
    expect(totalExpress).toBeCloseTo(subtotal + express, 2);
    const registeredMail = await selectShippingMethod(page, 4);

    const totalRegisteredText = await totalLocator.innerText();
    const totalRegistered = parseMoney(totalRegisteredText);

    expect(totalRegistered).toBeCloseTo(subtotal + registeredMail, 2);

    await page.getByRole('link', { name: /proceed to checkout/i }).click();

    const fields = [
    '#billing_first_name',
    '#billing_last_name',
    '#billing_email',
    '#billing_address_1',
    ];

    for (const selector of fields) {
    await expect(page.locator(selector)).toBeVisible();
    }

    await fillCheckoutForm(page,'reut@gmail.com')
  });

   test('Scenario 2 – should validate checkout form validation&data presistence', async ({ page, browser }) => {
    await selectAndAddProductToCart(page)

    await page.getByRole('link', { name: /proceed to checkout/i }).click();
    await fillCheckoutForm(page,'')
    await page.getByRole('button', { name: /place order/i }).click();

    await expectRequiredError(page,'billing_email')

    await page.locator('#billing_email').fill('reut@gmail.com');
    await page.getByRole('button', { name: /place order/i }).click();
    await expect(page.locator('li[data-id="billing_email"]')).toHaveCount(0);

  });

    test('Scenario 3 – should validate outOfStock behavior & session isolation', async ({ page, browser }) => {
    await goToHome(page);

    const outOfStockProduct = page
      .locator('.astra-shop-thumbnail-wrap')
      .filter({ has: page.getByText('Out of stock') })
      .first();

    await outOfStockProduct.click();

    await expect(page.locator('h1')).toBeVisible();

    await expect(page.locator('button[name="add-to-cart"]')).toHaveCount(0);

    await expect(page.getByText('Out of stock')).toBeVisible();

    const contextA = await browser.newContext();
    const contextB = await browser.newContext();

    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    await pageA.goto(BASE_URL);
    await pageB.goto(BASE_URL);
  
    await pageA.getByRole('link', { name: 'Anchor Bracelet' }).click();
    await pageB.getByRole('link', { name: 'Anchor Bracelet' }).click();

    await pageA.locator('button[name="add-to-cart"]').click();
    await pageA.getByTitle('View your shopping cart').click();

    await pageB.locator('button[name="add-to-cart"]').click();
    await pageB.getByTitle('View your shopping cart').click();

    await expect(pageA.locator('input.qty')).toHaveValue('1');
    await expect(pageB.locator('input.qty')).toHaveValue('1');

    await pageA.getByLabel('Remove Anchor Bracelet from cart').click();
    await expect(pageA.locator('.return-to-shop')).toBeVisible();

    await expect(pageB.locator('input.qty')).toHaveValue('1');

    await contextA.close();
    await contextB.close();

  });
});




