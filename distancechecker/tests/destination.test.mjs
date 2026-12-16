import test from 'node:test';
import assert from 'node:assert/strict';
import { destinationQuery, selectDestination } from '../src/destination.ts';

const query = '501 Ponce Deleon Drive, Anderson SC';
const exact = { address: '501', place_name: '501 Ponce Deleon Drive, Anderson, South Carolina 29621, United States', relevance: 1 };
const street = { place_name: 'De Leon Drive, Anderson, South Carolina 29626, United States', relevance: 0.74, properties: { accuracy: 'street' } };

test('Anderson spelling variants resolve to the indexed street', () => {
  assert.equal(destinationQuery('501 Ponce De Leon Drive - Anderson SC'), query);
  assert.equal(destinationQuery('501 Ponce De Leon Drive'), '501 Ponce Deleon Drive');
  assert.equal(destinationQuery('501 Ponce De Leon Dr, Honea Path SC'), '501 Ponce De Leon Dr, Honea Path SC');
  assert.equal(selectDestination(query, [street, exact]), exact);
});

test('refuses dropped numbers, wrong streets, states, numbers and ZIP codes', () => {
  for (const result of [street, { ...exact, address: '502' },
    { ...exact, place_name: '501 De Leon Drive, Anderson, South Carolina 29626' },
    { ...exact, place_name: '501 North Ponce De Leon Drive, Saraland, Alabama 36571' }]) {
    assert.throws(() => selectDestination(query, [result]));
  }
  assert.throws(() => selectDestination(query + ' 29626', [exact]));
});

test('unnumbered lookups still work', () => {
  assert.equal(selectDestination('De Leon Drive, Anderson SC', [street]), street);
});
