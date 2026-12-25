// The subject of each article, so the home page, the blog and "Keep reading" can group them.
// An article written in the admin panel that is not listed here still shows, under "More articles".
import type { Post } from "./content";

export const TOPICS: { name: string; posts: string[]; link?: [label: string, href: string] }[] = [
  { name: "AI Basics", posts: ["what-is-artificial-intelligence", "ai-vs-machine-learning-vs-deep-learning", "technology-trends-2027"], link: ["All AI workshops", "/workshops"] },
  { name: "Generative AI", posts: ["how-large-language-models-work", "prompt-engineering-guide", "what-is-rag", "why-ai-hallucinates", "small-language-models"], link: ["Generative AI workshop", "/workshops/generative-ai"] },
  { name: "AI Agents", posts: ["what-is-agentic-ai", "build-an-ai-agent-in-python", "what-is-mcp"], link: ["Agentic AI workshop", "/workshops/agentic-ai"] },
  { name: "Machine Learning", posts: ["what-is-machine-learning", "how-neural-networks-learn", "machine-learning-model-accuracy", "what-is-computer-vision"], link: ["Machine learning workshop", "/workshops/machine-learning"] },
  { name: "Learn and Build", posts: ["how-to-learn-ai-roadmap", "ai-project-ideas-for-students"], link: ["Free Python course", "/courses/python"] },
  { name: "For Colleges", posts: ["how-to-plan-an-ai-workshop-in-college", "ai-workshop-topics-for-engineering-students"], link: ["Book a workshop", "/#colleges"] },
];

/** Minutes to read, at a calm 180 words a minute. */
export const minutes = (p: Post) => Math.max(1, Math.round(p.text.split(/\s+/).length / 180));
/** The picture for shared links. Our own drawings also have a jpg, which every app can show. */
export const shareImage = (p: Post) => p.image.replace(/^\/front\/articles\/(.+)\.webp$/, "/front/articles/share/$1.jpg");

/** Every article once, by subject. Subjects with no articles are left out. */
export function postsByTopic(POSTS: Post[]) {
  const byId = (id: string) => POSTS.find((p) => p.id === id);
  const groups = TOPICS.map((t) => ({ name: t.name, link: t.link, posts: t.posts.map(byId).filter((p): p is Post => !!p) }));
  const known = new Set(TOPICS.flatMap((t) => t.posts));
  return [...groups, { name: "More Articles", link: undefined, posts: POSTS.filter((p) => !known.has(p.id)) }].filter((g) => g.posts.length);
}

/** Three articles to read next: the same subject first, then the subjects after it. */
export function readNext(POSTS: Post[], id: string) {
  const groups = postsByTopic(POSTS);
  const at = Math.max(0, groups.findIndex((g) => g.posts.some((p) => p.id === id)));
  const own = groups[at]?.posts ?? [];
  const here = own.findIndex((p) => p.id === id);
  const order = [...own.slice(here + 1), ...own.slice(0, Math.max(here, 0)), ...groups.slice(at + 1).flatMap((g) => g.posts), ...groups.slice(0, at).flatMap((g) => g.posts)];
  return { topic: groups[at], posts: order.filter((p) => p.id !== id).slice(0, 3) };
}
