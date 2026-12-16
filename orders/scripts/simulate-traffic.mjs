const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
const REQUESTS_PER_SECOND = Number(process.env.RATE ?? 20);
const DURATION_SECONDS = Number(process.env.DURATION ?? 60);
const USER_COUNT = Number(process.env.USERS ?? 20);
const PRODUCT_COUNT = Number(process.env.PRODUCTS ?? 5);
const HOT_PRODUCT_COUNT = Number(process.env.HOT_PRODUCTS ?? PRODUCT_COUNT);
const HOT_ORDER_SHARE = Number(process.env.HOT_SHARE ?? 0);
const SPIKE_MULTIPLIER = Number(process.env.SPIKE_MULTIPLIER ?? 1);
const SPIKE_EVERY_SECONDS = Number(process.env.SPIKE_EVERY ?? 1800);
const SPIKE_RAMP_UP_SECONDS = Number(process.env.SPIKE_RAMP_UP ?? 0);
const SPIKE_PEAK_SECONDS = Number(process.env.SPIKE_PEAK ?? 120);
const SPIKE_RAMP_DOWN_SECONDS = Number(process.env.SPIKE_RAMP_DOWN ?? 0);
const SALE_PRODUCT_COUNT = Number(process.env.SALE_PRODUCTS ?? HOT_PRODUCT_COUNT);
const SALE_ORDER_SHARE = Number(process.env.SALE_SHARE ?? HOT_ORDER_SHARE);
const PROGRESS_EVERY_SECONDS = Number(process.env.PROGRESS_EVERY ?? 60);
const CREATE_ORDER_SHARE = 0.7;
const MAX_REQUESTS_IN_FLIGHT = 2000;

const random = (max) => Math.floor(Math.random() * max) + 1;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const results = {};
let requestsInFlight = 0;
let skippedRequests = 0;
let window = { requests: 0, failures: 0, times: new Map() };

function record(times, time) {
  times.set(time, (times.get(time) ?? 0) + 1);
}

async function send(name, path, body) {
  const start = performance.now();
  let status;
  requestsInFlight++;

  try {
    const response = await fetch(BASE_URL + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'content-type': 'application/json' },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    });
    await response.arrayBuffer();
    status = response.status;
  } catch (error) {
    status = error.name;
  }

  requestsInFlight--;

  const time = Math.round(performance.now() - start);
  const result = (results[name] ??= { statuses: {}, times: new Map() });
  result.statuses[status] = (result.statuses[status] ?? 0) + 1;
  record(result.times, time);

  window.requests++;
  if (!(status >= 200 && status < 300)) window.failures++;
  record(window.times, time);
}

function pickProductId(inSale) {
  if (inSale && Math.random() < SALE_ORDER_SHARE) {
    return random(SALE_PRODUCT_COUNT);
  }

  return Math.random() < HOT_ORDER_SHARE
    ? random(HOT_PRODUCT_COUNT)
    : random(PRODUCT_COUNT);
}

function createOrder(inSale) {
  const items = Array.from({ length: random(3) }, () => ({
    productId: pickProductId(inSale),
    quantity: random(3),
  }));

  return send('create order', '/orders', { userId: random(USER_COUNT), items });
}

function getUserOrders() {
  return send('get user orders', `/orders/users/${random(USER_COUNT)}`);
}

function percentile(times, share) {
  const sorted = [...times].sort(([a], [b]) => a - b);
  const total = sorted.reduce((sum, [, count]) => sum + count, 0);
  let seen = 0;

  for (const [time, count] of sorted) {
    seen += count;
    if (seen >= total * share) return `${time}ms`;
  }
}

const SPIKE_SECONDS =
  SPIKE_RAMP_UP_SECONDS + SPIKE_PEAK_SECONDS + SPIKE_RAMP_DOWN_SECONDS;

function secondInSpike(elapsedSeconds) {
  return (
    (elapsedSeconds % SPIKE_EVERY_SECONDS) -
    (SPIKE_EVERY_SECONDS - SPIKE_SECONDS)
  );
}

function isInSpike(elapsedSeconds) {
  return SPIKE_MULTIPLIER > 1 && secondInSpike(elapsedSeconds) >= 0;
}

function currentRate(elapsedSeconds) {
  if (!isInSpike(elapsedSeconds)) return REQUESTS_PER_SECOND;

  const second = secondInSpike(elapsedSeconds);
  const peakRate = REQUESTS_PER_SECOND * SPIKE_MULTIPLIER;
  const extraRate = peakRate - REQUESTS_PER_SECOND;

  if (second < SPIKE_RAMP_UP_SECONDS) {
    return REQUESTS_PER_SECOND + (extraRate * second) / SPIKE_RAMP_UP_SECONDS;
  }

  if (second < SPIKE_RAMP_UP_SECONDS + SPIKE_PEAK_SECONDS) return peakRate;

  const secondInRampDown = second - SPIKE_RAMP_UP_SECONDS - SPIKE_PEAK_SECONDS;
  return peakRate - (extraRate * secondInRampDown) / SPIKE_RAMP_DOWN_SECONDS;
}

const start = Date.now();
const end = start + DURATION_SECONDS * 1000;
let nextRequestAt = start;

const progress = setInterval(() => {
  const elapsedSeconds = Math.round((Date.now() - start) / 1000);
  const { requests, failures, times } = window;
  window = { requests: 0, failures: 0, times: new Map() };

  console.log(
    new Date().toISOString(),
    `elapsed ${elapsedSeconds}s, target ${Math.round(currentRate(elapsedSeconds))}/s, ${Math.round(requests / PROGRESS_EVERY_SECONDS)} req/s, done ${requests}, failed ${failures}, in flight ${requestsInFlight}, skipped total ${skippedRequests}, p50 ${percentile(times, 0.5)}, p99 ${percentile(times, 0.99)}, max ${percentile(times, 1)}`,
  );
}, PROGRESS_EVERY_SECONDS * 1000);

while (Date.now() < end) {
  while (nextRequestAt <= Date.now()) {
    const elapsedSeconds = (nextRequestAt - start) / 1000;
    const rate = currentRate(elapsedSeconds);
    nextRequestAt += (-Math.log(1 - Math.random()) * 1000) / rate;

    if (requestsInFlight >= MAX_REQUESTS_IN_FLIGHT) skippedRequests++;
    else if (Math.random() < CREATE_ORDER_SHARE)
      createOrder(isInSpike(elapsedSeconds));
    else getUserOrders();
  }
  await sleep(1);
}

while (requestsInFlight > 0) await sleep(50);
clearInterval(progress);

for (const [name, { statuses, times }] of Object.entries(results)) {
  console.log(
    name,
    statuses,
    `median ${percentile(times, 0.5)}, p95 ${percentile(times, 0.95)}, p99 ${percentile(times, 0.99)}, p99.9 ${percentile(times, 0.999)}, max ${percentile(times, 1)}`,
  );
}
console.log('skipped because the app was too slow', skippedRequests);
