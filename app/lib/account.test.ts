import {describe, expect, it} from 'vitest';
import {ordersInWords, workStatus, worksOwned} from '~/lib/account';

const line = (id: string, sku: string | null = 'PHU-AC-AN-00001') => ({
  id,
  title: id,
  vendor: 'Asha Paswan',
  sku,
  image: null,
});
const parcel = (
  ids: string[],
  latestShipmentStatus: 'DELIVERED' | 'IN_TRANSIT' | null,
) => ({
  latestShipmentStatus,
  estimatedDeliveryAt: null,
  trackingInformation: [
    {company: 'Delhivery', number: '123', url: 'https://example.com/123'},
  ],
  fulfillmentLineItems: {nodes: ids.map((id) => ({lineItem: {id}}))},
});
const order = {
  cancelledAt: null,
  lineItems: {nodes: [line('a'), line('b'), line('c')]},
  fulfillments: {
    nodes: [parcel(['a'], 'DELIVERED'), parcel(['b'], 'IN_TRANSIT')],
  },
};

describe('workStatus', () => {
  it('gives every work in one order its own status', () => {
    expect(workStatus(order, 'a').label).toBe('Delivered');
    expect(workStatus(order, 'b').label).toBe('On its way');
    expect(workStatus(order, 'c').label).toBe('Being packed');
  });

  it('offers tracking only once there is a parcel', () => {
    expect(workStatus(order, 'b').track).toBe('https://example.com/123');
    expect(workStatus(order, 'c').track).toBeNull();
  });

  it('does not say delivered when the courier has said nothing', () => {
    const quiet = {...order, fulfillments: {nodes: [parcel(['a'], null)]}};
    expect(workStatus(quiet, 'a').label).toBe('On its way');
  });

  it('says cancelled for everything in a cancelled order', () => {
    expect(
      workStatus({...order, cancelledAt: '2026-12-01T00:00:00Z'}, 'a').label,
    ).toBe('Cancelled');
  });
});

describe('ordersInWords', () => {
  it('leads with what is moving', () => {
    expect(ordersInWords([order])).toEqual({
      title: '1 work on its way',
      line: '1 work being packed, 1 work delivered',
    });
  });
  it('says so when there is nothing yet', () => {
    expect(ordersInWords([]).title).toBe('No orders yet');
  });
});

describe('worksOwned', () => {
  it('leaves out cancelled orders and anything without a SKU', () => {
    const gift = {...order, lineItems: {nodes: [line('d', null)]}};
    const off = {...order, cancelledAt: '2026-12-01T00:00:00Z'};
    expect(worksOwned([order, gift, off]).map(({id}) => id)).toEqual([
      'a',
      'b',
      'c',
    ]);
  });
});
