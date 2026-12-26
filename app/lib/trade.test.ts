import {describe, expect, it} from 'vitest';
import {isTradeCustomer, tradeAction, tradeCodes, TRADE_TAG} from '~/lib/trade';

describe('isTradeCustomer', () => {
  it('finds the tag PJK sets, whatever case it was typed in', () => {
    expect(isTradeCustomer(['trade'])).toBe(true);
    expect(isTradeCustomer(['Trade'])).toBe(true);
    expect(isTradeCustomer([' TRADE '])).toBe(true);
  });

  it('is not fooled by a tag that merely contains the word', () => {
    expect(isTradeCustomer(['trade-pending', 'ex-trade'])).toBe(false);
  });

  it('treats no tags, and no customer, as not trade', () => {
    expect(isTradeCustomer([])).toBe(false);
    expect(isTradeCustomer(null)).toBe(false);
    expect(isTradeCustomer(undefined)).toBe(false);
  });
});

describe('tradeAction', () => {
  const code = 'PHU-TRADE-10';

  it('does nothing at all until the gallery has made a code', () => {
    expect(tradeAction({code: '', trade: true, onCart: []})).toBe('none');
    expect(tradeAction({code: null, trade: true, onCart: []})).toBe('none');
  });

  it('puts the code on a trade customer’s cart', () => {
    expect(tradeAction({code, trade: true, onCart: []})).toBe('apply');
  });

  it('leaves it alone once it is already there', () => {
    expect(tradeAction({code, trade: true, onCart: [code]})).toBe('none');
    expect(tradeAction({code, trade: true, onCart: ['phu-trade-10']})).toBe(
      'none',
    );
  });

  it('takes it off when the person looking is not trade', () => {
    expect(tradeAction({code, trade: false, onCart: [code]})).toBe('remove');
  });

  it('does nothing for a signed-out visitor who never had it', () => {
    expect(tradeAction({code, trade: false, onCart: []})).toBe('none');
  });
});

describe('tradeCodes', () => {
  const code = 'PHU-TRADE-10';

  it('keeps every other code the visitor typed, since the update replaces the list', () => {
    expect(tradeCodes({action: 'apply', code, onCart: ['FESTIVE']})).toEqual([
      'FESTIVE',
      code,
    ]);
  });

  it('removes only the trade code, not the visitor’s own', () => {
    expect(
      tradeCodes({action: 'remove', code, onCart: ['FESTIVE', code]}),
    ).toEqual(['FESTIVE']);
  });

  it('never puts the code on twice', () => {
    expect(tradeCodes({action: 'apply', code, onCart: [code]})).toEqual([code]);
  });
});

describe('the tag itself', () => {
  it('is the one PJK is told to set', () => {
    expect(TRADE_TAG).toBe('trade');
  });
});
