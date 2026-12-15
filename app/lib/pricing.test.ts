import {describe, expect, it} from 'vitest';
import {
  buildBreakdown,
  formatRate,
  fromPaise,
  gstOn,
  money,
  resolveGstRate,
  toPaise,
} from '~/lib/pricing';

const inr = (amount: string) => ({amount, currencyCode: 'INR' as const});

describe('toPaise', () => {
  it('reads a Shopify decimal string as whole paise', () => {
    expect(toPaise('20000.00')).toBe(2000000);
    expect(toPaise('12345.67')).toBe(1234567);
  });

  it('pads a short fraction rather than reading it as paise', () => {
    // "20000.5" is fifty paise, not five. Every till in the country agrees.
    expect(toPaise('20000.5')).toBe(2000050);
  });

  it('truncates a longer fraction towards zero', () => {
    expect(toPaise('100.999')).toBe(10099);
  });

  it('copes with a whole number and with nothing at all', () => {
    expect(toPaise('500')).toBe(50000);
    expect(toPaise(null)).toBe(0);
    expect(toPaise(undefined)).toBe(0);
    expect(toPaise('')).toBe(0);
  });

  it('handles a negative amount, for a refund line', () => {
    expect(toPaise('-250.25')).toBe(-25025);
  });

  it('returns zero for something that is not a number', () => {
    expect(toPaise('twenty thousand')).toBe(0);
  });

  it('does not lose a paisa to floating point', () => {
    // The whole reason this works in integers: 0.1 + 0.2 !== 0.3 in binary floating point, and
    // the same arithmetic on a price list puts a stray paisa on a tax invoice.
    expect(toPaise('0.1') + toPaise('0.2')).toBe(toPaise('0.3'));
  });
});

describe('fromPaise', () => {
  it('goes back to the string Shopify expects', () => {
    expect(fromPaise(2000000)).toBe('20000.00');
    expect(fromPaise(1234567)).toBe('12345.67');
    expect(fromPaise(5)).toBe('0.05');
    expect(fromPaise(0)).toBe('0.00');
  });

  it('survives a round trip', () => {
    for (const amount of ['0.00', '0.05', '999.99', '20000.00', '1234567.89']) {
      expect(fromPaise(toPaise(amount))).toBe(amount);
    }
  });
});

describe('gstOn', () => {
  it('works out the standard slabs', () => {
    expect(gstOn(2000000, 5)).toBe(100000); // 20,000 at 5% = 1,000
    expect(gstOn(2000000, 12)).toBe(240000);
    expect(gstOn(2000000, 18)).toBe(360000);
  });

  it('rounds half up, the way an invoice does', () => {
    // 12,345.67 at 12% is 1,481.4804 → 1,481.48
    expect(gstOn(1234567, 12)).toBe(148148);
    // An exact half goes up, not to even.
    expect(gstOn(50, 1)).toBe(1); // 0.5 paise → 1
  });

  it('rounds a negative amount away from zero too', () => {
    // Math.round alone sends -0.5 towards zero, which would disagree on a refund.
    expect(gstOn(-50, 1)).toBe(-1);
  });

  it('is nothing at a rate of zero, or no rate at all', () => {
    expect(gstOn(2000000, 0)).toBe(0);
    expect(gstOn(2000000, Number.NaN)).toBe(0);
    expect(gstOn(2000000, -5)).toBe(0);
  });
});

describe('buildBreakdown', () => {
  it('shows the work, the GST and the total', () => {
    const b = buildBreakdown({price: inr('20000.00'), gstRate: 5});
    expect(b.lines).toEqual([{label: 'Work', paise: 2000000}]);
    expect(b.gst).toEqual({label: 'GST at 5%', paise: 100000});
    expect(b.total.paise).toBe(2100000);
  });

  it('adds a chosen frame before the GST, not after', () => {
    // The frame is part of what is being sold, so it is taxed with the work.
    const b = buildBreakdown({
      price: inr('20000.00'),
      gstRate: 5,
      frameLabel: 'Natural teak frame',
      framePrice: inr('2000.00'),
    });
    expect(b.lines.map((l) => l.label)).toEqual(['Work', 'Natural teak frame']);
    expect(b.gst.paise).toBe(110000); // 5% of 22,000
    expect(b.total.paise).toBe(2310000);
  });

  it('leaves the frame line out when no frame is chosen', () => {
    const b = buildBreakdown({
      price: inr('20000.00'),
      gstRate: 5,
      framePrice: null,
    });
    expect(b.lines).toHaveLength(1);
  });

  it('leaves out a frame that costs nothing', () => {
    // A frame priced at zero is not a line worth showing; it is just included.
    const b = buildBreakdown({
      price: inr('20000.00'),
      gstRate: 5,
      frameLabel: 'Included frame',
      framePrice: inr('0.00'),
    });
    expect(b.lines).toHaveLength(1);
  });

  it('rounds the GST once on the sum, not once per line', () => {
    // Rounding each line and adding can land a paisa away from rounding the sum, and the figure
    // a buyer checks with a calculator is the one on the total.
    const b = buildBreakdown({
      price: inr('0.05'),
      gstRate: 5,
      frameLabel: 'Frame',
      framePrice: inr('0.05'),
    });
    // 10 paise at 5% = 0.5 → 1 paisa. Per line it would be 0 + 0 = 0.
    expect(b.gst.paise).toBe(1);
  });

  it('shows no rate rather than inventing one when none has been set', () => {
    // Guessing a rate would put a wrong tax figure in front of a buyer.
    const b = buildBreakdown({price: inr('20000.00'), gstRate: null});
    expect(b.rateMissing).toBe(true);
    expect(b.gst.paise).toBe(0);
    expect(b.gst.label).toBe('GST');
    expect(b.total.paise).toBe(2000000);
  });

  it('keeps the currency it was given', () => {
    const b = buildBreakdown({price: inr('100.00'), gstRate: 18});
    expect(b.currencyCode).toBe('INR');
    expect(money(b.total.paise, b.currencyCode)).toEqual({
      amount: '118.00',
      currencyCode: 'INR',
    });
  });

  it('handles a rate that is not a whole number', () => {
    const b = buildBreakdown({price: inr('1000.00'), gstRate: 2.5});
    expect(b.gst.label).toBe('GST at 2.5%');
    expect(b.gst.paise).toBe(2500);
  });
});

describe('formatRate', () => {
  it('does not write 5 as 5.00', () => {
    expect(formatRate(5)).toBe('5');
    expect(formatRate(2.5)).toBe('2.5');
    expect(formatRate(18)).toBe('18');
  });
});

describe('resolveGstRate', () => {
  it('prefers the rate on the work itself', () => {
    expect(resolveGstRate('5', '18')).toBe(5);
  });

  it('falls back to the category when the work has none', () => {
    // So "paintings are 5%" is typed once, not onto every painting.
    expect(resolveGstRate('', '5')).toBe(5);
    expect(resolveGstRate(null, '18')).toBe(18);
    expect(resolveGstRate(undefined, '12')).toBe(12);
  });

  it('keeps a rate of zero, which is a real answer', () => {
    // Some goods are zero-rated. Treating 0 as "unset" would fall through to the category.
    expect(resolveGstRate('0', '18')).toBe(0);
  });

  it('is null when neither is set', () => {
    expect(resolveGstRate('', '')).toBeNull();
    expect(resolveGstRate(undefined, undefined)).toBeNull();
  });

  it('ignores a typo rather than showing a wrong tax line', () => {
    expect(resolveGstRate('five', '5')).toBe(5);
    expect(resolveGstRate('-5', '5')).toBe(5);
    expect(resolveGstRate('500', '5')).toBe(5);
    expect(resolveGstRate('five')).toBeNull();
  });

  it('reads a decimal rate', () => {
    expect(resolveGstRate('2.5')).toBe(2.5);
  });
});
