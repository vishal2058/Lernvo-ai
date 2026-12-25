import Image from "next/image";
import Link from "next/link";
import { getContent, type College, type Post } from "@/lib/content";
import { minutes, postsByTopic } from "@/lib/post-topics";
import { Ico } from "./Icons";

// The parts that come only from the admin panel. Each one stays off the page until it has something in it.

function Face({ src, name }: { src: string; name: string }) {
  return <span className="wk-face">{src ? <Image src={src} alt={name} fill sizes="96px" /> : <b aria-hidden="true">{name.slice(0, 1).toUpperCase()}</b>}</span>;
}

function Logo({ src, name }: { src: string; name: string }) {
  return <span className="wk-logo">{src ? <Image src={src} alt={`${name} logo`} fill sizes="200px" /> : <Ico name="building" />}</span>;
}

export async function Testimonials() {
  const { CONTROL, TESTIMONIALS } = await getContent();
  if (!CONTROL.front.testimonials || !TESTIMONIALS.length) return null;
  return (
    <section id="testimonials" className="wk-sec near">
      <div className="wk-wrap">
        <h2 className="wk-h2 mid">
          What People <em>Say</em>
        </h2>
        <div className={`wk-says n${Math.min(TESTIMONIALS.length, 3)}`}>
          {TESTIMONIALS.map((t) => (
            <figure key={t.id} className="wk-card">
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                <Face src={t.photo} name={t.name} />
                <span>
                  <strong>{t.name}</strong>
                  {[t.post, t.place].filter(Boolean).join(", ")}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CollegeCard({ c }: { c: College }) {
  return (
    <Link href={`/colleges/${c.id}`} className="wk-card wk-college">
      <Logo src={c.logo} name={c.name} />
      <span>
        <strong>{c.name}</strong>
        <small>{[c.topic, c.city].filter(Boolean).join(", ")}</small>
      </span>
    </Link>
  );
}

export async function Colleges() {
  const { CONTROL, COLLEGES } = await getContent();
  if (!CONTROL.front.colleges || !COLLEGES.length) return null;
  return (
    <section id="visited" className="wk-sec near">
      <div className="wk-wrap">
        <h2 className="wk-h2 mid">
          Colleges We Have <em>Visited</em>
        </h2>
        <div className="wk-colleges">
          {COLLEGES.slice(0, 9).map((c) => (
            <CollegeCard key={c.id} c={c} />
          ))}
        </div>
        {COLLEGES.length > 9 && (
          <p className="wk-all">
            <Link href="/colleges" className="wk-btn line">
              See All Colleges <Ico name="arrow" />
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}

export async function Companies() {
  const { CONTROL, COMPANIES } = await getContent();
  if (!CONTROL.front.companies || !COMPANIES.length) return null;
  return (
    <section id="partners" className="wk-sec near">
      <div className="wk-wrap">
        <h2 className="wk-h2 mid">
          Companies We <em>Work With</em>
        </h2>
        <ul className="wk-firms">
          {COMPANIES.map((c) => (
            <li key={c.id} className="wk-card">
              <Logo src={c.logo} name={c.name} />
              <strong>{c.link ? <a href={c.link} target="_blank" rel="noopener">{c.name}</a> : c.name}</strong>
              {c.text && <p>{c.text}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function Team() {
  const { CONTROL, TEAM } = await getContent();
  if (!CONTROL.front.team || !TEAM.length) return null;
  return (
    <section id="team" className="wk-sec near">
      <div className="wk-wrap">
        <h2 className="wk-h2 mid">
          Meet the <em>Team</em>
        </h2>
        <ul className="wk-team">
          {TEAM.map((p) => (
            <li key={p.id} className="wk-card">
              <Face src={p.photo} name={p.name} />
              <h3>{p.name}</h3>
              <p className="post">{p.post}</p>
              {p.text && <p>{p.text}</p>}
              {p.linkedin && (
                <a href={p.linkedin} target="_blank" rel="noopener">
                  LinkedIn
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PostCard({ p }: { p: Post }) {
  return (
    <Link href={`/blog/${p.id}`} className="wk-card wk-post">
      <span className="wk-cover">{p.image ? <Image src={p.image} alt="" fill sizes="(max-width: 700px) 100vw, 400px" /> : <Ico name="spark" />}</span>
      <span className="in">
        <small>{minutes(p)} min read</small>
        <strong>{p.title}</strong>
        <span>{p.summary}</span>
      </span>
    </Link>
  );
}

/** Links to every article, grouped by subject. */
export async function TopicLists() {
  const { POSTS } = await getContent();
  return (
    <div className="wk-topics">
      {postsByTopic(POSTS).map((g) => (
        <div key={g.name} className="wk-card">
          <h3>{g.name}</h3>
          <ul>
            {g.posts.slice(0, 6).map((p) => (
              <li key={p.id}>
                <Link href={`/blog/${p.id}`}>{p.title}</Link>
              </li>
            ))}
          </ul>
          {g.link && (
            <Link href={g.link[1]} className="go">
              {g.link[0]} <Ico name="arrow" />
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}

export async function LatestPosts() {
  const { CONTROL, POSTS } = await getContent();
  if (!CONTROL.front.blog || !POSTS.length) return null;
  return (
    <section id="blog" className="wk-sec near">
      <div className="wk-wrap">
        <h2 className="wk-h2 mid">
          Learn AI <em>Free</em>
        </h2>
        <div className="wk-posts wk-picks">
          {postsByTopic(POSTS).slice(0, 3).map((g) => (
            <PostCard key={g.name} p={g.posts[0]} />
          ))}
        </div>
        <TopicLists />
        {POSTS.length > 3 && (
          <p className="wk-all">
            <Link href="/blog" className="wk-btn line">
              Read the Blog <Ico name="arrow" />
            </Link>
          </p>
        )}
      </div>
    </section>
  );
}
