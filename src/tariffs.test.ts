import test from 'node:test';
import assert from 'node:assert/strict';
import { ASCOMP_TARIFFS } from './data/tariffs';

test('tariffs dataset contains only valid smartphone categories', () => {
  const allowedCategories = [
    'Software',
    'Hardware',
    'Konektor & Audio',
    'Tombol & Kamera',
    'Mesin & Berat'
  ];

  assert.ok(ASCOMP_TARIFFS.length > 0, 'Tariffs list should not be empty');

  for (const item of ASCOMP_TARIFFS) {
    assert.ok(
      allowedCategories.includes(item.category),
      `Item "${item.name}" has invalid category "${item.category}"`
    );

    // Verify no computer/laptop or iPhone/iOS terms exist in service names or descriptions
    const lowerName = item.name.toLowerCase();
    const lowerDesc = item.description.toLowerCase();
    assert.strictEqual(lowerName.includes('laptop'), false, `Laptop found in ${item.name}`);
    assert.strictEqual(lowerName.includes('komputer'), false, `Komputer found in ${item.name}`);
    assert.strictEqual(lowerName.includes('thermal paste'), false, `Thermal paste found in ${item.name}`);
    assert.strictEqual(lowerName.includes('iphone'), false, `iPhone found in ${item.name}`);
    assert.strictEqual(lowerName.includes('ios'), false, `iOS found in ${item.name}`);
    assert.strictEqual(lowerName.includes('apple'), false, `Apple found in ${item.name}`);
    assert.strictEqual(lowerDesc.includes('laptop'), false, `Laptop found in description of ${item.name}`);
    assert.strictEqual(lowerDesc.includes('komputer'), false, `Komputer found in description of ${item.name}`);
    assert.strictEqual(lowerDesc.includes('iphone'), false, `iPhone found in description of ${item.name}`);
    assert.strictEqual(lowerDesc.includes('ios'), false, `iOS found in description of ${item.name}`);
    assert.strictEqual(lowerDesc.includes('apple'), false, `Apple found in description of ${item.name}`);
  }
});

test('tariffs dataset has 23 official smartphone services', () => {
  assert.strictEqual(ASCOMP_TARIFFS.length, 23);
});

test('tariffs dataset reflects updated prices and estimated durations', () => {
  const byId = new Map(ASCOMP_TARIFFS.map((t) => [t.id, t]));
  assert.strictEqual(byId.get('soft-2')?.estimatedTime, '30 - 45 Menit');
  assert.strictEqual(byId.get('soft-4')?.estimatedTime, '1 - 3 Jam');
  assert.strictEqual(byId.get('soft-5')?.price, 'Rp 30.000');
  assert.strictEqual(byId.get('hard-1')?.price, 'Rp 250.000');
  assert.strictEqual(byId.get('hard-1')?.estimatedTime, '1 Jam');
  assert.strictEqual(byId.get('hard-2')?.estimatedTime, '1 Jam');
  assert.strictEqual(byId.get('hard-3')?.estimatedTime, '1 Jam');
  assert.strictEqual(byId.get('hard-4')?.price, 'Rp 250.000 - Rp 350.000');
  assert.strictEqual(byId.get('hard-4')?.estimatedTime, '1 Jam');
  assert.strictEqual(byId.get('btn-4')?.price, 'Rp 30.000');
});
