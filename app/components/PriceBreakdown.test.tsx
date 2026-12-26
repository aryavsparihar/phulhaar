import {describe, expect, it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import type {MoneyV2} from '@shopify/hydrogen/storefront-api-types';
import {FrameChooser, PriceBreakdown} from '~/components/PriceBreakdown';
import {framesFor, type FrameChoice} from '~/lib/frames';

const price = {amount: '20000.00', currencyCode: 'INR'} as MoneyV2;

const render = (node: React.ReactElement) => renderToStaticMarkup(node);

/** The text of the markup, with tags stripped, for checking what a reader actually sees. */
const textOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

describe('PriceBreakdown', () => {
  it('shows the work, the GST and the total', () => {
    const text = textOf(render(<PriceBreakdown gstRate={5} price={price} />));
    expect(text).toContain('Work');
    expect(text).toContain('GST at 5%');
    expect(text).toContain('Total');
  });

  it('is a table, so the figures are tied to what they are for', () => {
    // A screen reader then reads "GST at 5%, one thousand rupees" rather than two loose numbers.
    const html = render(<PriceBreakdown gstRate={5} price={price} />);
    expect(html).toContain('<table');
    expect(html).toContain('scope="row"');
    expect(html).toContain('<tfoot');
  });

  it('leaves the GST row out when no rate has been set', () => {
    // "GST ₹0" would read as a claim that the work is not taxed. Nobody has made that claim.
    const text = textOf(
      render(<PriceBreakdown gstRate={null} price={price} />),
    );
    expect(text).not.toContain('GST');
    expect(text).toContain('Total');
  });

  it('adds a chosen frame as its own row', () => {
    const frame: FrameChoice = {
      id: 'teak',
      name: 'Natural teak',
      price: {amount: '2000.00', currencyCode: 'INR'},
    };
    const text = textOf(
      render(<PriceBreakdown frame={frame} gstRate={5} price={price} />),
    );
    expect(text).toContain('Natural teak frame');
    // 5% of 22,000, not of 20,000: the frame is taxed with the work.
    expect(text).toContain('1,100');
  });

  it('shows no frame row when the buyer has chosen no frame', () => {
    const none: FrameChoice = {id: 'none', name: 'Unframed', price: null};
    const text = textOf(
      render(<PriceBreakdown frame={none} gstRate={5} price={price} />),
    );
    expect(text).not.toContain('Unframed');
    expect(text).toContain('Work');
  });
});

describe('FrameChooser', () => {
  const frames = framesFor({
    frameOverride: {
      references: {
        nodes: [
          {
            handle: 'teak',
            styleName: {value: 'Natural teak'},
            material: {value: 'Teak'},
            price: {
              value: JSON.stringify({amount: '2000.00', currency_code: 'INR'}),
            },
          },
        ],
      },
    },
  });

  it('renders nothing at all when the work offers no framing', () => {
    // Not an empty chooser: a question with no answers is worse than no question.
    expect(
      render(<FrameChooser chosen="none" frames={[]} onChoose={() => {}} />),
    ).toBe('');
  });

  it('offers "Unframed" first and selected', () => {
    const html = render(
      <FrameChooser chosen="none" frames={frames} onChoose={() => {}} />,
    );
    const text = textOf(html);
    expect(text.indexOf('Unframed')).toBeLessThan(text.indexOf('Framed From'));
    // The styles wait until "Framed" is chosen, as the design has it.
    expect(text).not.toContain('Natural teak');
    expect(html).toContain('checked=""');
  });

  it('is a radio group with a legend, not a loose set of buttons', () => {
    const html = render(
      <FrameChooser chosen="teak" frames={frames} onChoose={() => {}} />,
    );
    expect(html).toContain('<fieldset');
    expect(html).toContain('<legend');
    expect(html).toContain('type="radio"');
    expect(html).toContain('name="frame"');
  });

  it('shows what a frame adds to the price', () => {
    const text = textOf(
      render(
        <FrameChooser chosen="teak" frames={frames} onChoose={() => {}} />,
      ),
    );
    expect(text).toContain('Natural teak');
    expect(text).toMatch(/\+/);
  });
});
