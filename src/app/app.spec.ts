import { describe, it, expect } from 'vitest';
import { balance, sections } from './domain/catalog';
describe('Hospital', () => {
  it('calculates partial payments in cents per bill', () =>
    expect(
      balance({ id: 1, amount: 1.1 }, [
        { id: 1, billId: 1, amount: 0.9 },
        { id: 2, billId: 2, amount: 1 },
      ]),
    ).toBe(0.2));
  it('limits staff access to admins', () =>
    expect(sections.find((s) => s.key === 'staff')!.readers.filter(Boolean)).toEqual(['Admin']));
});
