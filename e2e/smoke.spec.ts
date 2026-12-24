import { expect, test } from '@playwright/test';

const pages = [
  { path: '/', heading: 'System Design শেখা, শূন্য থেকে' },
  { path: '/glossary', heading: 'Glossary' },
  { path: '/progress', heading: 'Progress' },
  { path: '/interview', heading: 'Interview Practice' },
  { path: '/lessons/m01-l01-one-server-app', heading: 'একটা Server-এ পুরো App' },
  { path: '/lessons/m01-l02-requirements', heading: 'Functional আর Non-functional Requirements' },
  { path: '/lessons/m01-l11-vertical-horizontal-scaling', heading: 'Vertical vs Horizontal Scaling' },
  { path: '/lessons/m01-l03-reliability', heading: 'Reliability: Fault আর Failure' },
  { path: '/lessons/m01-l04-describing-load', heading: 'Scalability: Load কীভাবে মাপি' },
  { path: '/lessons/m01-l05-latency-throughput-percentiles', heading: 'Latency, Throughput আর p95/p99' },
  { path: '/lessons/m01-l06-availability-nines', heading: 'Availability আর Nines-এর হিসাব' },
  { path: '/lessons/m01-l07-maintainability', heading: 'Maintainability: Operability, Simplicity, Evolvability' },
  { path: '/lessons/m01-l08-estimation-numbers', heading: 'Estimation-এর আগে যে সংখ্যাগুলো জানতে হয়' },
  { path: '/lessons/m01-l09-back-of-envelope', heading: 'Back-of-the-envelope Estimation' },
  { path: '/lessons/m01-l10-separate-database', heading: 'Database-কে আলাদা Server-এ নেওয়া' },
  { path: '/lessons/m01-l12-stateless-stateful', heading: 'Stateless আর Stateful Service' },
  { path: '/lessons/m01-l13-single-point-of-failure', heading: 'Single Point of Failure' },
  { path: '/lessons/m02-l01-ip-ports-packets', heading: 'IP Address, Port আর Packet' },
];

for (const { path, heading } of pages) {
  test(`${path} loads without console errors and fits the screen`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    const overflow = await page.evaluate<number>('document.documentElement.scrollWidth - window.innerWidth');
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

test('glossary terms are searchable', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'খোঁজো' }).fill('Latency');
  await expect(page.getByRole('option').first()).toBeVisible();
});

test('lesson text is searchable in Bangla and English', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Control+k');
  const box = page.getByRole('combobox', { name: 'খোঁজো' });
  for (const query of ['horizontal scaling', 'ঝামেলার']) {
    await box.fill(query);
    await expect(page.getByRole('option', { name: /Vertical vs Horizontal Scaling/ }).first()).toBeVisible();
  }
});

test('lesson header links each recall topic once the lesson is written', async ({ page }) => {
  await page.goto('/lessons/m01-l11-vertical-horizontal-scaling');
  const list = page.getByText('আগে জানা থাকলে ভালো').locator('..');
  for (const label of ['Latency', 'Throughput', 'p95/p99', 'Database-কে আলাদা server-এ নেওয়া']) {
    await expect(list.getByRole('link', { name: label, exact: true })).toBeVisible();
  }
  await expect(page.getByRole('button', { name: /ফিরে যাও/ })).toHaveCount(0);
});
