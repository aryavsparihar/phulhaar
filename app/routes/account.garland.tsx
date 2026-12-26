import {Link} from 'react-router';
import type {Route} from './+types/account.garland';
import {Nothing} from '~/components/AccountPieces';
import {Arrow} from '~/components/Ornaments';
import {useGarland} from '~/components/SaveWork';

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();
  return null;
}

export default function AccountGarland() {
  const {works} = useGarland();
  return (
    <>
      <div className="ac-row">
        <h2 className="disp ac-h">Your garland</h2>
        <Link className="more" to="/garland">
          Open the garland <Arrow />
        </Link>
      </div>
      {works?.length ? (
        <>
          <p className="acnote">Saved on this device.</p>
          <div className="ac-saved">
            {works.map((work) => (
              <Link
                key={work.handle}
                to={`/products/${work.handle}`}
                prefetch="intent"
              >
                <span
                  className="ac-pic"
                  style={{aspectRatio: String(work.ratio ?? 0.8)}}
                >
                  {work.image ? (
                    <img src={work.image} alt="" loading="lazy" />
                  ) : null}
                </span>
                <span className="ser">{work.title}</span>
                <span>{work.artist}</span>
              </Link>
            ))}
          </div>
        </>
      ) : works ? (
        <Nothing
          line="Tap the flower on any work and it joins your garland."
          to="/collections/all"
          action="Browse the gallery"
        />
      ) : null}
    </>
  );
}
