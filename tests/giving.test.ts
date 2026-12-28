import './react-cache';
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { api } from '../lib/api-client';
import { POST } from '../app/api/giving/checkout/route';
import { getGiftStatus, getGivingConfig, getPhotos } from '../lib/server-data';
import { formatMoney, fundLabel, giftView, newGiftId, toAmount } from '../lib/giving';
import type { GiftStatus } from '../types/church';

process.env.JERUR_NEXT_API_KEY = 'church-key';

// Stands in for Jerur, so that nothing leaves the machine.
let requests: InternalAxiosRequestConfig[];
let jerur: { status: number; data: unknown } | null;
api.defaults.adapter = async (config) => {
  requests.push(config);
  if (!jerur) throw new AxiosError('timeout', 'ECONNABORTED', config);
  const response = { ...jerur, statusText: '', headers: {}, config };
  if (jerur.status >= 400) throw new AxiosError('failed', 'ERR', config, null, response);
  return response;
};
beforeEach(() => {
  requests = [];
  jerur = { status: 200, data: { data: { url: 'https://checkout.stripe.com/c/pay/1', reference: 'r' } } };
});

const gift = { amount: '25', fund: 'tithe', first_name: 'Ada', last_name: 'Obi', email: 'a@b.co', request_id: newGiftId() };
const send = async (body: unknown) => {
  const response = await POST(new Request('http://x/', { method: 'POST', body: JSON.stringify(body) }));
  return { status: response.status, text: await response.text() };
};

test('a gift is passed on with the key added here and nothing extra', async () => {
  const { status, text } = await send({ ...gift, started_from: 'https://evil.example', return_url: 'https://evil.example' });
  assert.equal(status, 200);
  assert.deepEqual(JSON.parse(text), { url: 'https://checkout.stripe.com/c/pay/1' });
  assert.deepEqual(JSON.parse(requests[0].data), { ...gift, started_from: 'website' });
  assert.equal(requests[0].headers.get('nj-api-key'), 'church-key');
});

test('a gift without an id is refused, as a retry could charge twice', async () => {
  for (const request_id of [undefined, '', 'short', 5, 'bad id with spaces']) assert.equal((await send({ ...gift, request_id })).status, 400);
  assert.equal((await send(null)).status, 400);
  assert.equal(requests.length, 0);
});

test("only Jerur's messages about the gift reach the giver, and never the key", async () => {
  jerur = { status: 400, data: { error: 'Enter a valid amount' } };
  assert.deepEqual(JSON.parse((await send(gift)).text), { error: 'Enter a valid amount' });
  for (const answer of [{ status: 401, data: { error: 'Unauthorized' } }, { status: 500, data: { error: 'secret detail' } }, { status: 200, data: '<html>login</html>' }, null]) {
    jerur = answer;
    const { status, text } = await send(gift);
    assert.equal(status, 502);
    assert.doesNotMatch(text, /Unauthorized|secret|login|church-key/);
  }
});

test('the giver is only ever sent to Stripe', async () => {
  for (const url of ['https://evil.example/', 'https://checkout.stripe.com.evil.example/', 'javascript:alert(1)', undefined]) {
    jerur = { status: 200, data: { data: { url } } };
    assert.equal((await send(gift)).status, 502);
  }
});

test('card giving is off unless Jerur says that it is on', async () => {
  jerur = { status: 200, data: { data: { available: true, currency: 'GBP', funds: [] } } };
  assert.equal((await getGivingConfig()).available, true);
  for (const answer of [{ status: 200, data: { data: { available: false } } }, { status: 500, data: {} }, { status: 200, data: '<html>' }, null]) {
    jerur = answer;
    assert.deepEqual(await getGivingConfig(), { available: false });
  }
});

test('there are no photos when they cannot be loaded', async () => {
  for (const answer of [{ status: 200, data: { data: [] } }, { status: 500, data: {} }, { status: 200, data: '<html>' }, null]) {
    jerur = answer;
    assert.deepEqual(await getPhotos(), []);
  }
});

test('the result comes from Jerur; a bad reference is not looked up', async () => {
  for (const reference of [undefined, '', 'x', ['a'.repeat(32)], '../'.repeat(11)]) assert.equal(await getGiftStatus(reference), 'unknown');
  assert.equal(requests.length, 0);
  jerur = { status: 404, data: {} };
  assert.equal(await getGiftStatus('a'.repeat(32)), 'unknown');
  for (const answer of [{ status: 500, data: {} }, { status: 401, data: {} }, { status: 200, data: '<html>' }, null]) {
    jerur = answer;
    assert.equal(await getGiftStatus('a'.repeat(32)), 'unreachable');
  }
});

test('only a completed payment is called paid', () => {
  const as = (extra: Partial<GiftStatus>) => giftView({ status: 'pending', amount: 25, currency: 'GBP', fund: 'tithe', ...extra });
  assert.equal(as({ status: 'complete' }), 'paid');
  assert.equal(as({ unpaid: true }), 'unpaid');
  assert.equal(as({ status: 'not_completed' }), 'unpaid');
  assert.equal(as({}), 'checking');
  assert.equal(giftView('unreachable'), 'checking');
  assert.equal(giftView('unknown'), 'unknown');
});

test('amounts and labels', () => {
  assert.equal(toAmount('25'), 25);
  assert.equal(toAmount(' 10.50 '), 10.5);
  for (const bad of ['', '0', '-5', '1e3', '10.505', 'abc', '£25', '1,000']) assert.equal(toAmount(bad), null, bad);
  assert.equal(formatMoney(25, 'GBP'), '£25');
  assert.equal(formatMoney(10.5, 'GBP'), '£10.50');
  assert.equal(fundLabel('building_fund'), 'Building fund');
});
