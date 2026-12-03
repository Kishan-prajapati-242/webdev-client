// Run with Playwright installed locally and a real deployed or local client + Mongo server.
// CLIENT_URL=http://localhost:3000 node scripts/a6-lab6-smoke.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
const base = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/+$/, '');
const browser = await chromium.launch({ headless: true });
const dir = 'a6-smoke-screenshots';
await mkdir(dir, { recursive: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const title = `lab6-browser-test-${randomUUID()}`;
let server; let id;
try {
  await page.goto(`${base}/labs`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: 'Lab 6 — MongoDB', exact: true }).click();
  await page.getByRole('heading', { name: 'Lab 6 — MongoDB' }).waitFor();
  server = new URL(await page.getByRole('link', { name: 'Open status API' }).getAttribute('href')).origin;
  await page.getByRole('button', { name: 'Read connection status' }).click();
  await page.getByText('MongoDB connected', { exact: true }).waitFor({ timeout: 120000 });
  await page.getByRole('button', { name: 'Find all', exact: true }).click();
  await page.getByRole('heading', { name: /All todos \(\d+\)/ }).waitFor({ timeout: 120000 });
  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  let row = page.locator('#wd-lab6-todos li').filter({ hasText: title });
  await row.waitFor({ timeout: 120000 });
  // Keep the actual created record ID for guaranteed scoped cleanup if a UI step fails.
  const response = await fetch(`${server}/lab6/todos`);
  assert.ok(response.ok);
  id = (await response.json()).find(t => t.title === title)?._id;
  assert.ok(id);
  await row.getByRole('checkbox').check();
  await page.getByText('Todo updated.', { exact: true }).waitFor({ timeout: 120000 });
  await page.getByRole('button', { name: 'Find completed', exact: true }).click();
  await page.getByRole('heading', { name: /Completed todos \(\d+\)/ }).waitFor({ timeout: 120000 });
  await row.waitFor();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Find all', exact: true }).click();
  row = page.locator('#wd-lab6-todos li').filter({ hasText: title });
  await row.waitFor({ timeout: 120000 });
  assert.equal(await row.getByRole('checkbox').isChecked(), true);
  await row.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByLabel('Title', { exact: true }).fill(`${title}-edited`);
  await page.getByRole('button', { name: 'Update', exact: true }).click();
  row = page.locator('#wd-lab6-todos li').filter({ hasText: `${title}-edited` });
  await row.waitFor({ timeout: 120000 });
  await row.getByRole('button', { name: 'Find by ID' }).click();
  await page.getByRole('heading', { name: 'Selected document' }).waitFor({ timeout: 120000 });
  await page.screenshot({ path: `${dir}/lab6-desktop.png`, fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${dir}/lab6-mobile.png`, fullPage: true });
  await row.getByRole('button', { name: 'Delete', exact: true }).click();
  await row.waitFor({ state: 'detached', timeout: 120000 });
  assert.equal((await fetch(`${server}/lab6/todos/${id}`)).status, 404);
  id = undefined;
  assert.deepEqual(errors, []);
  console.log('Lab 6 browser CRUD, reload, status, and screenshot capture passed. Review the screenshots separately.');
} finally {
  if (server && id) await fetch(`${server}/lab6/todos/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
  await browser.close();
}
