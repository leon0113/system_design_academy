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
  { path: '/lessons/m02-l02-dns', heading: 'DNS: নাম থেকে IP' },
  { path: '/lessons/m02-l03-tcp-udp', heading: 'TCP আর UDP' },
  { path: '/lessons/m02-l04-http-basics', heading: 'HTTP/1.1: Method, Status, Header' },
  { path: '/lessons/m02-l05-http2-http3', heading: 'HTTP/2 আর HTTP/3' },
  { path: '/lessons/m02-l06-tls-https', heading: 'TLS আর HTTPS' },
  { path: '/lessons/m02-l07-forward-reverse-proxy', heading: 'Forward Proxy আর Reverse Proxy' },
  { path: '/lessons/m02-l08-nginx', heading: 'Nginx হাতে-কলমে' },
  { path: '/lessons/m02-l09-cdn', heading: 'CDN: User-এর কাছাকাছি Content' },
  { path: '/lessons/m02-l10-request-journey', heading: 'Browser থেকে Response: একটা Request-এর পুরো যাত্রা' },
  { path: '/lessons/m03-l01-rest-api', heading: 'REST API Design' },
  { path: '/lessons/m03-l02-graphql', heading: 'GraphQL' },
  { path: '/lessons/m03-l03-rpc-grpc', heading: 'RPC আর gRPC' },
  { path: '/lessons/m03-l04-encoding-formats', heading: 'Encoding: JSON থেকে Protocol Buffers আর Avro' },
  { path: '/lessons/m03-l05-schema-evolution', heading: 'Schema Evolution: Backward আর Forward Compatibility' },
  { path: '/lessons/m03-l06-pagination', heading: 'Offset আর Cursor Pagination' },
  { path: '/lessons/m03-l07-api-versioning', heading: 'API Versioning' },
  { path: '/lessons/m03-l08-idempotency', heading: 'Idempotency' },
  { path: '/lessons/m03-l09-webhooks', heading: 'Webhooks' },
  { path: '/lessons/m03-l10-api-gateway', heading: 'API Gateway' },
  { path: '/lessons/m04-l01-why-load-balancer', heading: 'Load Balancer কেন লাগে' },
  { path: '/lessons/m04-l02-l4-vs-l7', heading: 'L4 vs L7 Load Balancer' },
  { path: '/lessons/m04-l03-lb-algorithms', heading: 'Round Robin, Least Connections, IP Hash' },
  { path: '/lessons/m04-l04-health-checks-failover', heading: 'Health Check আর Failover' },
  { path: '/lessons/m04-l05-sticky-sessions', heading: 'Sticky Session' },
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
