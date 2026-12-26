import {Link} from 'react-router';
import {sized} from '~/components/ArtworkCard';
import {kickerFor, minutesLabel, rasaOf, type Story} from '~/lib/stories';

export const storyUrl = (story: Pick<Story, 'handle'>) =>
  `/blogs/news/${story.handle}`;

/** A story's picture, or a quiet panel where there is none. */
export function StoryPicture({
  story,
  width,
  className,
}: {
  story: Story;
  width: number;
  className: string;
}) {
  return story.image ? (
    <img
      className={className}
      src={sized(story.image.url, width)}
      alt={story.image.alt}
      loading="lazy"
    />
  ) : (
    <span className={`${className} blank`} aria-hidden="true" />
  );
}

/** The numbered short reads beside a feature. */
export function ShortReads({
  stories,
  by,
}: {
  stories: Story[];
  /** Home files them by mood; the Journal labels them by kind. */
  by: 'rasa' | 'kind';
}) {
  if (!stories.length) return null;
  return (
    <div className="sreads">
      <h3 className="rk">Short reads</h3>
      {stories.map((story, index) => {
        const rasa = rasaOf(story.tags);
        const label =
          by === 'rasa' && rasa
            ? `${rasa.name} · ${rasa.gloss}`
            : kickerFor(story.tags);
        return (
          <Link
            key={story.handle}
            className="sread"
            to={storyUrl(story)}
            prefetch="intent"
          >
            <span className="sread-n disp" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="sread-words">
              {label ? <span className="rk">{label}</span> : null}
              <span className="stitle disp">{story.title}</span>
              {story.minutes ? (
                <span className="sread-time">
                  {minutesLabel(story.minutes)}
                </span>
              ) : null}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** Stories three across: the Journal's list, and "Read next" under a story. */
export function StoryGrid({stories}: {stories: Story[]}) {
  return (
    <div className="sgrid">
      {stories.map((story) => {
        const label = kickerFor(story.tags) ?? rasaOf(story.tags)?.name;
        return (
          <Link
            key={story.handle}
            className="scard card"
            to={storyUrl(story)}
            prefetch="intent"
          >
            <StoryPicture story={story} width={700} className="spic" />
            {label ? <span className="rk">{label}</span> : null}
            <span className="stitle2 disp">{story.title}</span>
            <span className="sread-time">
              {[story.author, minutesLabel(story.minutes)]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
