import {Fragment} from 'react';
import {Link} from 'react-router';

/** Where this page sits, under the header of every page but Home. */
export function Crumbs({
  here,
  trail = [],
  plain = false,
}: {
  here: string;
  trail?: Array<{label: string; to: string}>;
  /** No rule beneath, where the page starts straight away. */
  plain?: boolean;
}) {
  return (
    <div className={plain ? 'crumbbar plain' : 'crumbbar'}>
      <nav className="wrap crumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        {trail.map((step) => (
          <Fragment key={step.to}>
            <span aria-hidden="true">/</span>
            <Link to={step.to}>{step.label}</Link>
          </Fragment>
        ))}
        <span aria-hidden="true">/</span>
        <span aria-current="page">{here}</span>
      </nav>
    </div>
  );
}
