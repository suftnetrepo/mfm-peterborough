import test from 'node:test';
import assert from 'node:assert/strict';
import { addressLines, bankDetails, churchName, serviceHours } from '../lib/church';
import type { ChurchSettings } from '../types/church';

const church = (extra: object = {}) =>
  ({
    name: 'Mfm Goshen Assembly', mobile: '', sliders: [], bank_name: 'Test Bank', sort_code: '112233',
    account_number: '12345678', reference: 'GIFT', ...extra
  }) as ChurchSettings;

test('the saved name is used, in our spelling when it is the same name', () => {
  assert.equal(churchName(church()), 'MFM Goshen Assembly');
  assert.equal(churchName(church({ name: 'Mfm Goshen Assembly Peterborough' })), 'MFM Goshen Assembly');
  assert.equal(churchName(church({ name: ' Another Name ' })), 'Another Name');
  for (const none of [null, undefined, church({ name: '' })]) assert.equal(churchName(none), 'MFM Goshen Assembly');
});

test('only the parts of the address that are saved are shown', () => {
  assert.deepEqual(addressLines(church({ address: { addressLine1: '1 High St', town: 'Peterborough', postcode: 'PE1 1AA' } })), ['1 High St', 'Peterborough, PE1 1AA']);
  assert.deepEqual(addressLines(church({ address: { town: 'Peterborough' } })), ['Peterborough']);
  for (const none of [null, church(), church({ address: { addressLine1: ' ', town: '' } })]) assert.deepEqual(addressLines(none), []);
});

test('bank rows that are not saved are left out', () => {
  assert.deepEqual(bankDetails(church()).map(({ label, value }) => [label, value]), [
    ['Bank', 'Test Bank'], ['Sort code', '11-22-33'], ['Account number', '12345678'], ['Reference', 'GIFT']
  ]);
  assert.deepEqual(bankDetails(church({ bank_name: '', reference: undefined, name: '' })).map(({ label }) => label), ['Sort code', 'Account number']);
});

test('the account name is shown only when it is saved, never the church name', () => {
  const accountName = (settings: ChurchSettings) => bankDetails(settings).find(({ label }) => label === 'Account name')?.value;
  assert.equal(accountName(church({ account_name: ' Goshen Church Account ' })), 'Goshen Church Account');
  for (const account_name of [undefined, '', ' ']) assert.equal(accountName(church({ account_name })), undefined);
});

test('no bank details are shown unless a transfer could be made with them', () => {
  for (const settings of [null, church({ sort_code: '' }), church({ account_number: undefined })]) assert.deepEqual(bankDetails(settings), []);
});

test('service hours cope with a missing end', () => {
  assert.equal(serviceHours({ title: 'Sunday', start_time: '09:00', end_time: '11:00' }), '09:00 – 11:00');
  assert.equal(serviceHours({ title: 'Sunday', start_time: '09:00', end_time: '' }), '09:00');
});
