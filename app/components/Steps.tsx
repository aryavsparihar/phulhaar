import {Flower} from '~/components/Ornaments';

/** Numbered steps in a ruled box, as Trade and Help lay them out. */
export function Steps({steps}: {steps: Array<{title: string; line: string}>}) {
  return (
    <ol className="steps plain">
      {steps.map((step, index) => (
        <li key={step.title}>
          <span className="step-n disp" aria-hidden="true">
            {index + 1}
          </span>
          <div>
            <h3 className="disp">{step.title}</h3>
            <p>{step.line}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** What comes with every work: the same four promises on Home, Verify and the work page. */
export const WITH_EVERY_WORK = [
  {
    title: 'A certificate from the artist',
    line: 'Given by the artist who made the work.',
  },
  {
    title: 'A digital certificate',
    line: 'Alongside the physical one, for your own records.',
  },
  {
    title: 'Its own SKU',
    line: 'Printed on the certificate, so the record can be looked up here.',
  },
  {
    title: 'Packed by the artist',
    line: 'Wrapped by the person who made it and sent with tracking.',
  },
];

export function WithEveryWork() {
  return (
    <div className="every">
      <h3 className="rk">With every work</h3>
      <ul className="every-row plain">
        {WITH_EVERY_WORK.map((item) => (
          <li key={item.title}>
            <Flower size={18} />
            <div>
              <b>{item.title}</b>
              <span>{item.line}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
