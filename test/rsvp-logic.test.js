const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const {
  normalizeName,
  normalizePhone,
  getCleanedGuests,
  calculateStats
} = require('../rsvp-logic.js');

describe('1. Name Normalization (normalizeName)', () => {
  test('trims whitespace and collapses extra internal spaces', () => {
    assert.equal(normalizeName('   Kishor    Kumar   '), 'Kishor Kumar');
    assert.equal(normalizeName('\t\n Anand   Nair \n'), 'Anand Nair');
  });

  test('converts ALL-CAPS names to Title Case', () => {
    assert.equal(normalizeName('KISHOR KUMAR'), 'Kishor Kumar');
  });

  test('converts all-lowercase names to Title Case', () => {
    assert.equal(normalizeName('kishor kumar'), 'Kishor Kumar');
  });

  test('preserves acronyms and short suffixes', () => {
    assert.equal(normalizeName('AER'), 'AER');
    assert.equal(normalizeName('CK'), 'CK');
  });

  test('handles empty or null-like values gracefully', () => {
    assert.equal(normalizeName(''), '');
    assert.equal(normalizeName(null), '');
    assert.equal(normalizeName(undefined), '');
  });
});

describe('2. Phone Number Normalization (normalizePhone)', () => {
  test('returns "Not provided" for empty, null, or placeholder strings', () => {
    assert.equal(normalizePhone(''), 'Not provided');
    assert.equal(normalizePhone(null), 'Not provided');
    assert.equal(normalizePhone('Not provided'), 'Not provided');
    assert.equal(normalizePhone('none'), 'Not provided');
  });

  test('formats Irish mobile numbers as 08X XXX XXXX', () => {
    assert.equal(normalizePhone('0892638379'), '089 263 8379');
    assert.equal(normalizePhone('(089) 263-8379'), '089 263 8379');
    assert.equal(normalizePhone('0871234567'), '087 123 4567');
  });

  test('fixes missing leading zero on 9-digit Irish mobiles (8X XXX XXXX)', () => {
    assert.equal(normalizePhone('892638379'), '089 263 8379');
  });

  test('standardizes all Irish international prefixes (+353, 00353, +3530, 353)', () => {
    assert.equal(normalizePhone('+353892638379'), '089 263 8379');
    assert.equal(normalizePhone('00353892638379'), '089 263 8379');
    assert.equal(normalizePhone('+3530892638379'), '089 263 8379');
    assert.equal(normalizePhone('353892638379'), '089 263 8379');
    assert.equal(normalizePhone('+871234567'), '087 123 4567');
  });

  test('formats Indian mobile numbers (+91)', () => {
    assert.equal(normalizePhone('+919876543210'), '+91 98765 43210');
  });
});

describe('3. Deduplication & Response Modification (getCleanedGuests)', () => {
  test('updates party size when attendee resubmits with new count', () => {
    const rawSubmissions = [
      {
        name: 'Kishor',
        phone: '089 263 8379',
        status: 'yes',
        count: 2,
        created_at: '2026-12-15T10:00:00Z'
      },
      {
        name: 'Kishor',
        phone: '089 263 8379',
        status: 'yes',
        count: 4,
        created_at: '2026-12-20T12:00:00Z'
      }
    ];

    const cleaned = getCleanedGuests(rawSubmissions);
    assert.equal(cleaned.length, 1);
    assert.equal(cleaned[0].count, 4, 'Party size should be updated to latest count (4)');
  });

  test('updates status and resets headcount to 0 when attendee changes response from Yes to No', () => {
    const rawSubmissions = [
      {
        name: 'Rahul V',
        phone: '089 111 2222',
        status: 'yes',
        count: 3,
        created_at: '2026-12-15T10:00:00Z'
      },
      {
        name: 'Rahul V',
        phone: '089 111 2222',
        status: 'no',
        count: 0,
        created_at: '2026-12-20T12:00:00Z'
      }
    ];

    const cleaned = getCleanedGuests(rawSubmissions);
    assert.equal(cleaned.length, 1);
    assert.equal(cleaned[0].status, 'no');
    assert.equal(cleaned[0].count, 0);
  });

  test('updates status from Maybe to Yes with new attendee count', () => {
    const rawSubmissions = [
      {
        name: 'Manoj Pillai',
        phone: '087 555 6677',
        status: 'maybe',
        count: 1,
        created_at: '2026-12-18T10:00:00Z'
      },
      {
        name: 'Manoj Pillai',
        phone: '087 555 6677',
        status: 'yes',
        count: 3,
        created_at: '2026-12-22T10:00:00Z'
      }
    ];

    const cleaned = getCleanedGuests(rawSubmissions);
    assert.equal(cleaned.length, 1);
    assert.equal(cleaned[0].status, 'yes');
    assert.equal(cleaned[0].count, 3);
  });

  test('matches same person across differing phone number formats (+353 vs 08X vs raw 353)', () => {
    const rawSubmissions = [
      {
        name: 'Kishor',
        phone: '353892638379',
        status: 'yes',
        count: 2,
        created_at: '2026-12-15T10:00:00Z'
      },
      {
        name: 'Kishor',
        phone: '089 263 8379',
        status: 'yes',
        count: 5,
        created_at: '2026-12-16T10:00:00Z'
      }
    ];

    const cleaned = getCleanedGuests(rawSubmissions);
    assert.equal(cleaned.length, 1);
    assert.equal(cleaned[0].count, 5);
  });

  test('matches by normalized name when phone is not provided', () => {
    const rawSubmissions = [
      {
        name: 'Suresh Kumar',
        phone: 'Not provided',
        status: 'maybe',
        count: 1,
        created_at: '2026-12-10T12:00:00Z'
      },
      {
        name: '   suresh   kumar  ',
        phone: '',
        status: 'yes',
        count: 2,
        created_at: '2026-12-12T15:00:00Z'
      }
    ];

    const cleaned = getCleanedGuests(rawSubmissions);
    assert.equal(cleaned.length, 1);
    assert.equal(cleaned[0].name, 'Suresh Kumar');
    assert.equal(cleaned[0].status, 'yes');
    assert.equal(cleaned[0].count, 2);
  });

  test('filters out test dummy entries and explicit test data without altering real attendance count', () => {
    const rawSubmissions = [
      { name: 'Test User', phone: '089 123 4567', status: 'yes', count: 2, created_at: '2026-12-01T00:00:00Z' },
      { name: 'Test Data Sample', phone: '089 999 8888', status: 'yes', count: 5, created_at: '2026-12-01T00:00:00Z' },
      { name: 'Dummy Guest', phone: '089 333 4444', status: 'yes', count: 4, is_test: true, created_at: '2026-12-01T00:00:00Z' },
      { name: 'Dummy', phone: '53766466464', status: 'yes', count: 1, created_at: '2026-12-01T00:00:00Z' },
      { name: 'Kishor', phone: '089 263 8379', status: 'yes', count: 4, created_at: '2026-12-02T00:00:00Z' }
    ];

    const cleaned = getCleanedGuests(rawSubmissions);
    assert.equal(cleaned.length, 1);
    assert.equal(cleaned[0].name, 'Kishor');
    assert.equal(cleaned[0].count, 4);

    const stats = calculateStats(cleaned);
    assert.equal(stats.totalHeadcount, 4, 'Real attendance count is preserved without test data inflation');
  });

  test('allows changing response multiple times before final save (latest status & count win without duplicate rows)', () => {
    // Simulates user changing mind: 2 -> 3 -> 4 guests, then switching from Yes to Maybe, then finally back to Yes with 5 guests
    const rawSubmissions = [
      { name: 'Anand Nair', phone: '089 123 4567', status: 'yes', count: 2, created_at: '2026-12-01T10:00:00Z' },
      { name: 'Anand Nair', phone: '089 123 4567', status: 'yes', count: 3, created_at: '2026-12-01T10:05:00Z' },
      { name: 'Anand Nair', phone: '089 123 4567', status: 'maybe', count: 3, created_at: '2026-12-01T10:10:00Z' },
      { name: 'Anand Nair', phone: '089 123 4567', status: 'yes', count: 5, created_at: '2026-12-01T10:15:00Z' }
    ];

    const cleaned = getCleanedGuests(rawSubmissions);
    assert.equal(cleaned.length, 1, 'Never creates duplicate entries for the same attendee');
    assert.equal(cleaned[0].name, 'Anand Nair');
    assert.equal(cleaned[0].status, 'yes');
    assert.equal(cleaned[0].count, 5, 'Final saved response must reflect latest party size');

    const stats = calculateStats(cleaned);
    assert.equal(stats.yesCount, 1);
    assert.equal(stats.totalHeadcount, 5);
  });
});

describe('4. Statistical & Headcount Aggregation (calculateStats)', () => {
  test('accurately tallies Yes, Maybe, No counts and total headcount', () => {
    const guests = [
      { name: 'Family A', status: 'yes', count: 4 },
      { name: 'Family B', status: 'yes', count: 2 },
      { name: 'Family C', status: 'maybe', count: 2 },
      { name: 'Family D', status: 'no', count: 0 }
    ];

    const stats = calculateStats(guests);
    assert.deepEqual(stats, {
      yesCount: 2,
      maybeCount: 1,
      noCount: 1,
      totalHeadcount: 6 // 4 + 2
    });
  });

  test('does not add Maybe or No counts into confirmed totalHeadcount', () => {
    const guests = [
      { name: 'Devotee 1', status: 'yes', count: 3 },
      { name: 'Devotee 2', status: 'maybe', count: 5 },
      { name: 'Devotee 3', status: 'no', count: 4 }
    ];

    const stats = calculateStats(guests);
    assert.equal(stats.totalHeadcount, 3);
  });
});
