import { useEffect, useState } from 'react';
import { MessagesSquare } from 'lucide-react';
import { Alert } from './Feedback';
import { ExternalComment, GoogleRatingCard, PLATFORMS, PlatformPill } from './PublicFeedback';

const DEMO_SLUGS = new Set(['01-reprocare-demo-hospital', '02-reprocare-demo-medical-centre']);

export function hasDemoPublicFeedback(facility) {
  return Boolean(facility?.is_demo && DEMO_SLUGS.has(facility.slug));
}

const SOURCES = ['facebook', 'google', 'tiktok', 'instagram'];
const LABEL = 'Illustrative demonstration data';

const comment = (id, platform, author, text, published_at, extra = {}) => ({ id, platform, author, text, published_at, ...extra });

const POSTS = [
  {
    id: 'fb-1', platform: 'facebook', title: 'Sample Facebook post',
    caption: 'Example post: our antenatal clinic now runs on Saturday mornings.',
    comments: [
      comment('fb-1-1', 'facebook', 'Sample Visitor A', 'Example comment: the Saturday clinic was easy to attend.', '2026-11-02T09:00:00Z', {
        like_count: 4,
        replies: [comment('fb-1-1r', 'facebook', 'Demo Facility', 'Example reply: thank you for the feedback.', '2026-11-02T12:00:00Z', { author_is_facility: true })],
      }),
      comment('fb-1-2', 'facebook', 'Sample Visitor B', 'Example comment: do you offer postnatal check-ups?', '2026-11-03T10:00:00Z', {
        replies: [comment('fb-1-2r', 'facebook', 'Demo Facility', 'Example reply: yes, from Monday to Friday.', '2026-11-03T13:00:00Z', { author_is_facility: true })],
      }),
      comment('fb-1-3', 'facebook', 'Sample Visitor C', 'Example comment: the staff explained everything clearly.', '2026-11-05T15:00:00Z'),
    ],
  },
  {
    id: 'fb-2', platform: 'facebook', title: 'Sample Facebook post',
    caption: 'Example post: free family planning information day.',
    comments: [
      comment('fb-2-1', 'facebook', 'Sample Visitor D', 'Example comment: very informative session.', '2026-11-10T08:00:00Z', {
        replies: [comment('fb-2-1r', 'facebook', 'Demo Facility', 'Example reply: we are glad it helped.', '2026-11-10T11:00:00Z', { author_is_facility: true })],
      }),
      comment('fb-2-2', 'facebook', 'Sample Visitor E', 'Example comment: please share the next date.', '2026-11-11T09:30:00Z'),
    ],
  },
  {
    id: 'google-1', platform: 'google', title: 'Sample Google Maps reviews',
    comments: [
      comment('g-1', 'google', 'Sample Reviewer F', 'Example review: clean waiting area and friendly reception.', '2026-10-20T10:00:00Z', { source_rating: 5 }),
      comment('g-2', 'google', 'Sample Reviewer G', 'Example review: the wait was longer than expected.', '2026-10-28T14:00:00Z', { source_rating: 3 }),
    ],
  },
  {
    id: 'tt-1', platform: 'tiktok', title: 'Sample TikTok video',
    caption: 'Example video: what to expect at your first antenatal visit.',
    comments: [
      comment('tt-1-1', 'tiktok', 'sample_user_h', 'Example comment: this was so helpful!', '2026-11-12T18:00:00Z', { like_count: 12 }),
      comment('tt-1-2', 'tiktok', 'sample_user_i', 'Example comment: can you make one on postnatal care?', '2026-11-12T19:00:00Z', {
        replies: [comment('tt-1-2r', 'tiktok', 'Demo Facility', 'Example reply: coming soon!', '2026-11-13T08:00:00Z', { author_is_facility: true })],
      }),
      comment('tt-1-3', 'tiktok', 'sample_user_j', 'Example comment: sharing this with my sister.', '2026-11-14T07:00:00Z'),
    ],
  },
  {
    id: 'ig-1', platform: 'instagram', title: 'Sample Instagram post (simulated functionality)',
    caption: 'Example post: meet our maternity team.',
    comments: [
      comment('ig-1-1', 'instagram', 'sample.user.k', 'Example comment: lovely team!', '2026-11-15T10:00:00Z'),
      comment('ig-1-2', 'instagram', 'sample.user.l', 'Example comment: are appointments needed?', '2026-11-15T11:00:00Z', {
        replies: [comment('ig-1-2r', 'instagram', 'Demo Facility', 'Example reply: yes, request one on ReproCare.', '2026-11-15T12:00:00Z', { author_is_facility: true })],
      }),
    ],
  },
];

const GOOGLE = { rating: 4.3, rating_count: 128, attribution: `${LABEL}: not a real Google Maps rating and not requested from Google.` };

const commentTotal = (items) => items.reduce((sum, c) => sum + 1 + commentTotal(c.replies || []), 0);
const COUNTS = Object.fromEntries(SOURCES.map((key) => [
  key, key === 'google' ? GOOGLE.rating_count : commentTotal(POSTS.filter((p) => p.platform === key).flatMap((p) => p.comments)),
]));

function DemoPost({ post }) {
  return (
    <article className={`xpost xpost-${post.platform}`}>
      <header className="xpost-head">
        <PlatformPill platform={post.platform} />
        <div className="xpost-title">
          <h3>{post.title}</h3>
          <p className="small muted">{LABEL} · not collected from {PLATFORMS[post.platform].label}</p>
        </div>
      </header>
      {post.caption && (
        <div className="xpost-context">
          <p className="xpost-caption">{post.caption}</p>
        </div>
      )}
      <ul className="xc-list">
        {post.comments.map((c) => <ExternalComment key={c.id} comment={c} />)}
      </ul>
    </article>
  );
}

export function DemoPublicFeedback({ onWrittenCount }) {
  const [platform, setPlatform] = useState('');
  const written = SOURCES.filter((key) => key !== 'google').reduce((sum, key) => sum + COUNTS[key], 0) + POSTS.find((p) => p.platform === 'google').comments.length;
  useEffect(() => {
    onWrittenCount?.({ facility: written, organization: 0 });
  }, [written, onWrittenCount]);
  const shown = POSTS.filter((p) => platform === '' || p.platform === platform);

  return (
    <section className="panel public-feedback" aria-labelledby="public-feedback-title" id="public-feedback">
      <div className="panel-title">
        <div>
          <h2 id="public-feedback-title">Public Reviews</h2>
          <p className="panel-sub">Browse public activity and ratings by source. Shared organisation pages are labelled separately.</p>
        </div>
        <span className="source source-external">
          <MessagesSquare size={13} aria-hidden="true" /> {LABEL}
        </span>
      </div>

      <Alert tone="warning" title={LABEL}>
        <p>
          This is a fictional demonstration facility. Every count, rating, comment and reply below is an invented example that shows how
          the Public Reviews section works. Nothing here was collected from Facebook, Google Maps, TikTok or Instagram. Instagram is shown
          as simulated functionality.
        </p>
      </Alert>

      <div className="xsummary">
        {SOURCES.map((key) => (
          <div key={key} className="xsummary-tile">
            <PlatformPill platform={key} />
            <strong>{COUNTS[key].toLocaleString()}</strong>
            <span className="small muted">{key === 'google' ? 'ratings' : key === 'facebook' ? 'comments and replies' : 'comments'}</span>
            <span className="small muted">{LABEL}</span>
          </div>
        ))}
      </div>
      <div className="chip-row" role="group" aria-label="Filter public reviews by source">
        {['', ...SOURCES].map((key) => (
          <button key={key || 'all'} type="button" aria-pressed={platform === key}
            className={`chip ${platform === key ? 'is-active' : ''}`} onClick={() => setPlatform(key)}>
            {key ? PLATFORMS[key].label : 'All sources'}
          </button>
        ))}
      </div>

      <div className="stack">
        {platform !== '' && <p className="small muted">{LABEL}: {PLATFORMS[platform].label} examples for this fictional facility.</p>}
        <div id="google-feedback">
          {(platform === '' || platform === 'google') && <GoogleRatingCard google={GOOGLE} />}
        </div>
        {shown.map((post) => <DemoPost key={post.id} post={post} />)}
      </div>
    </section>
  );
}
