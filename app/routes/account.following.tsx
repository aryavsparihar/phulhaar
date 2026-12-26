import {Link} from 'react-router';
import type {Route} from './+types/account.following';
import {Nothing} from '~/components/AccountPieces';
import {FollowArtist, useFollows} from '~/components/FollowArtist';

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();
  return null;
}

export default function Following() {
  const follows = useFollows();
  return (
    <>
      <h2 className="disp ac-h">Artists you follow</h2>
      {follows?.length ? (
        <>
          <p className="acnote">
            Kept on this device. You can stop following any time.
          </p>
          <div>
            {follows.map((artist) => (
              <div key={artist.handle} className="acrow">
                <Link className="ser" to={`/artists/${artist.handle}`}>
                  {artist.name}
                </Link>
                <FollowArtist handle={artist.handle} name={artist.name} />
              </div>
            ))}
          </div>
        </>
      ) : follows ? (
        <Nothing
          line="Follow an artist and they are listed here."
          to="/artists"
          action="Meet the artists"
        />
      ) : null}
    </>
  );
}
