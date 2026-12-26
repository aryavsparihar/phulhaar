import type {OrderItemFragment} from 'customer-accountapi.generated';

/** What My account says about an order, in the gallery's words rather than Shopify's. */

export interface WorkStatus {
  label: string;
  tone: 'done' | 'moving' | 'waiting' | 'off';
  note: string | null;
  track: string | null;
}

type OrderLike = Pick<OrderItemFragment, 'cancelledAt' | 'fulfillments'>;

const day = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

export const orderDate = day;

/** Each work travels on its own from its artist's studio, so each has a status of its own. */
export function workStatus(order: OrderLike, lineId: string): WorkStatus {
  if (order.cancelledAt) {
    return {label: 'Cancelled', tone: 'off', note: null, track: null};
  }
  const parcel = order.fulfillments.nodes.find((entry) =>
    entry.fulfillmentLineItems.nodes.some(
      ({lineItem}) => lineItem.id === lineId,
    ),
  );
  if (!parcel) {
    return {
      label: 'Being packed',
      tone: 'waiting',
      note: 'Tracking appears here the day it leaves the studio.',
      track: null,
    };
  }
  const tracking = parcel.trackingInformation.find((entry) => entry.url);
  const number = parcel.trackingInformation.find((entry) => entry.number);
  const track = tracking?.url ?? null;
  const by = number
    ? [number.company, number.number].filter(Boolean).join(' ')
    : null;
  switch (parcel.latestShipmentStatus) {
    case 'DELIVERED':
      return {label: 'Delivered', tone: 'done', note: by, track};
    case 'ATTEMPTED_DELIVERY':
      return {
        label: 'Delivery attempted',
        tone: 'moving',
        note: 'The courier could not deliver it and will try again.',
        track,
      };
    case 'DELAYED':
    case 'FAILURE':
      return {
        label: 'Delayed',
        tone: 'moving',
        note: 'Something has held it up. Write to us if you would like us to look into it.',
        track,
      };
    default:
      return {
        label: 'On its way',
        tone: 'moving',
        note: parcel.estimatedDeliveryAt
          ? `Expected by ${day(parcel.estimatedDeliveryAt)}`
          : by,
        track,
      };
  }
}

/** The line on the Overview's Orders tile, and the smaller one under it. */
export function ordersInWords(
  orders: Array<OrderLike & Pick<OrderItemFragment, 'lineItems'>>,
): {
  title: string;
  line: string;
} {
  const tones = orders.flatMap((order) =>
    order.lineItems.nodes.map((line) => workStatus(order, line.id).tone),
  );
  const count = (tone: WorkStatus['tone']) =>
    tones.filter((entry) => entry === tone).length;
  const works = (n: number) => `${n} ${n === 1 ? 'work' : 'works'}`;
  const [moving, waiting, done] = [
    count('moving'),
    count('waiting'),
    count('done'),
  ];
  if (!moving && !waiting && !done) {
    return {title: 'No orders yet', line: 'Works you buy appear here'};
  }
  const parts = [
    moving ? `${works(moving)} on ${moving === 1 ? 'its' : 'their'} way` : null,
    waiting ? `${works(waiting)} being packed` : null,
    done ? `${works(done)} delivered` : null,
  ].filter((part) => part !== null);
  return {title: parts[0], line: parts.slice(1).join(', ')};
}

/** The works a customer owns: everything bought and not cancelled that has a SKU to look up. */
export function worksOwned(
  orders: Array<Pick<OrderItemFragment, 'cancelledAt' | 'lineItems'>>,
) {
  return orders
    .filter((order) => !order.cancelledAt)
    .flatMap((order) => order.lineItems.nodes)
    .filter((line) => line.sku);
}
