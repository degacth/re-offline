import { test, expect } from '@playwright/test'

// See here how to get started:
// https://playwright.dev/docs/intro
test('visits the app root url', async ({ page }) => {
  await page.goto('/')

  // На главной — замок, с которого начинается игра
  const lock = page.locator('.home .lock')
  await expect(lock).toBeVisible()

  await lock.click()

  // Клик открывает первую загадку с картами
  await expect(page).toHaveURL(/\/puzzle\/1$/)
  await expect(page.locator('.suit-card')).toHaveCount(4)
})
