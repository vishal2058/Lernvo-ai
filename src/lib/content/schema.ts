// What the admin panel can edit. The same description draws the forms and checks everything before it is saved,
// so a wrong value can never reach the website. Each part is one file in /content.

export type Field = {
  k: string;
  label: string;
  /** text: one line. long: a few lines. rich: an article. list: one point per line. keep: not shown, only kept. */
  t: "text" | "long" | "rich" | "list" | "image" | "pick" | "date" | "link" | "yes" | "items" | "group" | "keep";
  need?: boolean;
  help?: string;
  max?: number;
  /** The box is open from the start. */
  open?: boolean;
  options?: readonly (readonly [value: string, label: string])[];
  fields?: Field[];
  /** A link that is picked from the pages of this website. */
  page?: boolean;
  /** The field that names one entry in a list. */
  name?: string;
};

export type Part = {
  id: string;
  label: string;
  about: string;
  /** One entry, such as "college". Empty for a part that is one form. */
  one?: string;
  fields: Field[];
  name?: string;
  image?: string;
  /** Where the visitor sees it. */
  page?: string;
  /** Entries other pages of the site need. They can be edited but not deleted. */
  fixed?: readonly string[];
};

const ICONS = [
  ["agent", "Robot"], ["spark", "Sparkle"], ["network", "Network"], ["chip", "Chip"], ["prompt", "Code window"], ["cap", "Graduation cap"], ["layers", "Layers"],
  ["award", "Award"], ["pin", "Map pin"], ["briefcase", "Briefcase"], ["building", "Building"], ["calendar", "Calendar"], ["python", "Python logo"],
] as const;

export const PARTS: Part[] = [
  {
    id: "control",
    label: "Show or hide",
    about: "Switch parts of your website on or off. Nothing is deleted when you hide it.",
    page: "/",
    fields: [
      {
        k: "notice", label: "Message at the top of the website", t: "group", open: true, fields: [
          { k: "on", label: "Show this message", t: "yes" },
          { k: "text", label: "Message", t: "text", max: 120, help: "For example: Agentic AI workshop on 15 January. Seats are open." },
          { k: "link", label: "When someone taps it, open", t: "link", page: true },
        ],
      },
      {
        k: "front", label: "Front page", t: "group", open: true, fields: [
          { k: "promises", label: "Four facts", t: "yes" },
          { k: "skills", label: "AI Skills", t: "yes" },
          { k: "workshops", label: "Upcoming workshops", t: "yes" },
          { k: "proof", label: "Colleges number", t: "yes" },
          { k: "colleges", label: "Colleges visited", t: "yes" },
          { k: "testimonials", label: "Testimonials", t: "yes" },
          { k: "companies", label: "Companies", t: "yes" },
          { k: "courses", label: "Courses box", t: "yes" },
          { k: "team", label: "Team", t: "yes" },
          { k: "blog", label: "Latest articles", t: "yes" },
          { k: "faq", label: "Common questions", t: "yes" },
        ],
      },
      {
        k: "pages", label: "Pages", t: "group", open: true, fields: [
          { k: "blog", label: "Blog", t: "yes" },
          { k: "colleges", label: "Colleges pages", t: "yes" },
          { k: "photos", label: "Workshop photos", t: "yes" },
          { k: "games", label: "Games", t: "yes", help: "Off: students cannot open the games, and links to them are gone." },
        ],
      },
      { k: "certificates", label: "Certificates", t: "group", open: true, fields: [{ k: "approval", label: "I approve every Python certificate myself", t: "yes", help: "Off: a student who passes gets the certificate at once." }] },
    ],
  },
  {
    id: "site",
    label: "Front page",
    about: "The words and pictures on your front page, your contact details, and what Google shows.",
    page: "/",
    fields: [
      {
        k: "hero", label: "Top of the page", t: "group", fields: [
          { k: "tag", label: "Small line", t: "text", max: 60 },
          { k: "title", label: "Headline", t: "text", need: true, max: 90 },
          { k: "accent", label: "Headline, coloured part", t: "text", max: 50 },
          { k: "text", label: "Text", t: "long", need: true, max: 300 },
          { k: "button", label: "First button", t: "text", need: true, max: 30 },
          { k: "button2", label: "Second button", t: "text", need: true, max: 30 },
          { k: "photo", label: "Your own picture", t: "image", help: "Leave this empty to keep the laptop picture. A wide photo looks best." },
        ],
      },
      { k: "promises", label: "Four facts under the picture", t: "items", name: "label", max: 4, fields: [{ k: "icon", label: "Icon", t: "pick", options: ICONS }, { k: "label", label: "Text", t: "text", need: true, max: 30 }] },
      {
        k: "skills", label: "AI Skills cards", t: "items", name: "name", max: 12, fields: [
          { k: "icon", label: "Icon", t: "pick", options: ICONS },
          { k: "name", label: "Name", t: "text", need: true, max: 40 },
          { k: "link", label: "When someone taps it, open", t: "link", need: true, page: true },
        ],
      },
      { k: "why", label: "Why the first workshop matters", t: "group", fields: [{ k: "text", label: "Fact", t: "long", max: 300, help: "Leave empty to hide it." }, { k: "source", label: "Source name", t: "text", max: 60 }, { k: "link", label: "Source link", t: "link" }] },
      {
        k: "proof", label: "Colleges number", t: "group", fields: [
          { k: "number", label: "Number", t: "text", need: true, max: 8, help: "For example 15+" },
          { k: "text", label: "Text", t: "text", need: true, max: 90 },
          { k: "steps", label: "How it works", t: "items", name: "title", max: 5, fields: [{ k: "icon", label: "Icon", t: "pick", options: ICONS }, { k: "title", label: "Title", t: "text", need: true, max: 60 }, { k: "text", label: "Text", t: "long", max: 200 }] },
        ],
      },
      { k: "courses", label: "Courses box", t: "group", fields: [{ k: "title", label: "Title", t: "text", need: true, max: 60 }, { k: "text", label: "Text", t: "long", max: 200 }] },
      { k: "workshops", label: "Top of the Explore Workshops page", t: "group", fields: [{ k: "title", label: "Headline", t: "text", need: true, max: 90 }, { k: "accent", label: "Headline, coloured part", t: "text", max: 50 }, { k: "text", label: "Text", t: "long", max: 300 }] },
      { k: "connect", label: "Text beside the form", t: "group", fields: [{ k: "college", label: "For colleges", t: "long", max: 250 }, { k: "company", label: "For companies", t: "long", max: 250 }] },
      {
        k: "contact", label: "Contact details", t: "group", fields: [
          { k: "email", label: "Email", t: "text", need: true, max: 90, help: "Requests from the form are written to this address." },
          { k: "phone", label: "Phone", t: "text", max: 20, help: "With country code, like +91 98765 43210" },
          { k: "whatsapp", label: "WhatsApp number", t: "text", max: 20, help: "With country code" },
          { k: "address", label: "Address", t: "text", max: 160 },
          { k: "linkedin", label: "LinkedIn link", t: "link" },
          { k: "instagram", label: "Instagram link", t: "link" },
          { k: "youtube", label: "YouTube link", t: "link" },
        ],
      },
      { k: "faq", label: "Common questions", t: "items", name: "question", max: 20, fields: [{ k: "question", label: "Question", t: "text", need: true, max: 160 }, { k: "answer", label: "Answer", t: "long", need: true, max: 900 }] },
      { k: "seo", label: "Google search", t: "group", fields: [{ k: "title", label: "Title in Google", t: "text", need: true, max: 110, help: "About 60 letters is best." }, { k: "description", label: "Text in Google", t: "long", need: true, max: 320, help: "About 155 letters is best." }] },
    ],
  },
  {
    id: "workshops", label: "Workshops", one: "workshop", name: "name", image: "photo", page: "/workshops",
    about: "The first workshop is shown largest. Add a date to show it as upcoming.",
    fields: [
      { k: "name", label: "Name", t: "text", need: true, max: 60 },
      { k: "summary", label: "Short text", t: "long", need: true, max: 260 },
      { k: "date", label: "Date", t: "date", help: "Without a date it says “Booking open for colleges”." },
      { k: "venue", label: "College or place", t: "text", max: 90 },
      { k: "photo", label: "Photo", t: "image", help: "Leave empty to keep the picture made for it." },
      { k: "topics", label: "What students learn", t: "list", need: true, max: 12 },
      { k: "build", label: "What they build", t: "long", max: 200 },
      { k: "fit", label: "Good for", t: "text", max: 120 },
      { k: "icon", label: "Icon", t: "pick", options: ICONS },
      { k: "pic", label: "", t: "keep" },
      { k: "picAlt", label: "", t: "keep" },
    ],
  },
  {
    id: "colleges", label: "Colleges", one: "college", name: "name", image: "logo", page: "/colleges",
    about: "Colleges where you have taken sessions. Each one gets its own page that Google can find.",
    fields: [
      { k: "name", label: "College name", t: "text", need: true, max: 120 },
      { k: "city", label: "City", t: "text", max: 60 },
      { k: "logo", label: "Logo", t: "image", help: "Use it only if the college is happy with it." },
      { k: "topic", label: "Workshop topic", t: "text", max: 90 },
      { k: "date", label: "Date", t: "date" },
      { k: "students", label: "Number of students", t: "text", max: 20 },
      { k: "photo", label: "Main photo", t: "image" },
      { k: "text", label: "About the session", t: "rich" },
      { k: "photos", label: "More photos", t: "items", name: "alt", max: 24, fields: [{ k: "src", label: "Photo", t: "image", need: true }, { k: "alt", label: "What the photo shows", t: "text", max: 140 }] },
    ],
  },
  {
    id: "companies", label: "Companies", one: "company", name: "name", image: "logo", page: "/#partners",
    about: "Companies you have worked with. Shown on the front page.",
    fields: [
      { k: "name", label: "Company name", t: "text", need: true, max: 90 },
      { k: "logo", label: "Logo", t: "image" },
      { k: "text", label: "What you did together", t: "long", max: 240 },
      { k: "link", label: "Website", t: "link" },
    ],
  },
  {
    id: "testimonials", label: "Testimonials", one: "testimonial", name: "name", image: "photo", page: "/#testimonials",
    about: "Real words from principals, faculty, students and companies. Shown on the front page.",
    fields: [
      { k: "quote", label: "What they said", t: "long", need: true, max: 700 },
      { k: "name", label: "Name", t: "text", need: true, max: 80 },
      { k: "post", label: "Post or course", t: "text", max: 90, help: "For example: HOD, Computer Department" },
      { k: "place", label: "College or company", t: "text", max: 120 },
      { k: "photo", label: "Photo", t: "image" },
    ],
  },
  {
    id: "photos", label: "Photos", one: "photo", name: "alt", image: "src", page: "/workshops#campus",
    about: "Photos from your workshops. Shown on the Explore Workshops page and the Courses page.",
    fields: [
      { k: "src", label: "Photo", t: "image", need: true },
      { k: "alt", label: "What the photo shows", t: "text", need: true, max: 140, help: "Google reads this. For example: Students building an AI agent" },
      { k: "college", label: "College", t: "text", max: 90 },
      { k: "where", label: "Show on", t: "pick", options: [["workshops", "Explore Workshops page"], ["courses", "Courses page"], ["both", "Both pages"]] },
    ],
  },
  {
    id: "courses", label: "Courses", one: "course", name: "name", image: "image", page: "/courses", fixed: ["python", "ai-fundamentals", "prompt-engineering"],
    about: "Every course on the website and in the student dashboard. Add modules to give a course its lessons.",
    fields: [
      { k: "name", label: "Course name", t: "text", need: true, max: 60 },
      { k: "group", label: "Group", t: "text", need: true, max: 40, help: "For example: AI & ML. Use the same spelling to keep courses together." },
      { k: "level", label: "Level", t: "pick", options: [["Beginner", "Beginner"], ["Intermediate", "Intermediate"], ["Advanced", "Advanced"]] },
      { k: "status", label: "Status", t: "pick", options: [["soon", "Coming soon"], ["open", "Open now"]] },
      { k: "summary", label: "About the course", t: "long", max: 600, help: "Also used by Google. Leave empty to use an automatic text." },
      { k: "image", label: "Picture", t: "image" },
      { k: "short", label: "Two letters", t: "text", need: true, max: 3, help: "Shown when the course has no logo." },
      { k: "topics", label: "What students learn", t: "list", need: true, max: 20 },
      {
        k: "modules", label: "Modules", t: "items", name: "title", max: 60, fields: [
          { k: "title", label: "Module name", t: "text", need: true, max: 120 },
          { k: "video", label: "YouTube link", t: "link" },
          { k: "image", label: "Picture", t: "image" },
          { k: "text", label: "Lesson", t: "rich" },
        ],
      },
      { k: "icon", label: "", t: "keep" },
    ],
  },
  {
    id: "posts", label: "Blog", one: "post", name: "title", image: "image", page: "/blog",
    about: "Articles that help colleges and students find you on Google.",
    fields: [
      { k: "title", label: "Title", t: "text", need: true, max: 120 },
      { k: "show", label: "Show on the website", t: "yes", help: "Switched off, it is a draft. Drafts are not on the website, but someone with technical skill could still read them. Do not write secrets here." },
      { k: "date", label: "Date", t: "date", need: true },
      { k: "summary", label: "Short text", t: "long", need: true, max: 300, help: "Shown in the blog list and in Google." },
      { k: "image", label: "Main picture", t: "image" },
      { k: "text", label: "Article", t: "rich", need: true },
      { k: "author", label: "Written by", t: "text", max: 80 },
    ],
  },
  {
    id: "team", label: "Team", one: "person", name: "name", image: "photo", page: "/#team",
    about: "You and your team. Shown on the front page.",
    fields: [
      { k: "name", label: "Name", t: "text", need: true, max: 80 },
      { k: "post", label: "Post", t: "text", need: true, max: 90 },
      { k: "photo", label: "Photo", t: "image" },
      { k: "text", label: "About", t: "long", max: 400 },
      { k: "linkedin", label: "LinkedIn link", t: "link" },
    ],
  },
];

export const partById = (id: string) => PARTS.find((p) => p.id === id);

export const slugOf = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "");

type Data = Record<string, unknown>;

/** An empty entry with every field present. */
export function blank(fields: Field[]): Data {
  return Object.fromEntries(
    fields.map((f) => [f.k, f.t === "list" || f.t === "items" ? [] : f.t === "yes" ? false : f.t === "group" ? blank(f.fields!) : f.t === "pick" ? f.options![0][0] : ""])
  );
}

/** `k` is the block on the page the problem is in. */
export type Problem = { at: string; text: string; k?: string };

const LINK = /^(https?:\/\/[^\s"<>]+|[/#][^\s"<>\\]*)$/;
/** A link the website can use. “www.example.com” gets its https://, and words that are no link give an empty text. */
export function tidyLink(v: string): string {
  const t = v.trim();
  if (LINK.test(t)) return t;
  return /^[\w-]+(\.[\w-]+)+([/?#][^\s"<>]*)?$/.test(t) ? `https://${t}` : "";
}

export const LIMIT = { text: 200, long: 1000, rich: 60000, link: 400, keep: 200 } as const;

function check(fields: Field[], input: unknown, at: string, bad: Problem[], top?: string): Data {
  const from = (input && typeof input === "object" ? input : {}) as Data;
  const out: Data = {};
  for (const f of fields) {
    const raw = from[f.k];
    const here = `${at}${at ? " › " : ""}${f.label || f.k}`;
    const k = top ?? f.k;
    const say = (text: string) => bad.push({ at: here, text, k });
    if (f.t === "group") {
      out[f.k] = check(f.fields!, raw, here, bad, k);
    } else if (f.t === "yes") {
      out[f.k] = raw === true;
    } else if (f.t === "list") {
      // Empty lines and lines that are there twice are left out.
      const list = [...new Set((Array.isArray(raw) ? raw : []).map((x) => String(x).trim()).filter(Boolean))];
      if (f.need && !list.length) say("Add at least one line.");
      if (list.length > (f.max ?? 40)) say(`Use ${f.max ?? 40} lines or fewer.`);
      if (list.some((x) => x.length > 200)) say("One line is too long.");
      out[f.k] = list;
    } else if (f.t === "items") {
      const list = Array.isArray(raw) ? raw : [];
      if (list.length > (f.max ?? 100)) say(`Use ${f.max ?? 100} or fewer.`);
      out[f.k] = list.map((x, i) => check(f.fields!, x, `${here} ${i + 1}`, bad, k));
    } else {
      const typed = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim() : "";
      // Words in a link box are no reason to stop: the entry is saved without the link.
      const v = f.t === "link" ? tidyLink(typed) : typed;
      out[f.k] = v;
      if (!v) {
        if (f.t === "pick") out[f.k] = f.options![0][0];
        else if (f.need) say(f.t === "image" ? "Add a photo." : f.t === "link" ? "Choose what it opens." : "Please fill this in.");
        continue;
      }
      if (f.t === "image") {
        if (!/^\/(media|uploads|front|dashboard|courses)\/[\w/-]+\.(webp|png|jpe?g|svg)$/.test(v)) say("This picture cannot be used. Upload it again.");
      } else if (f.t === "pick") {
        if (!f.options!.some(([o]) => o === v)) say("Choose one from the list.");
      } else if (f.t === "date") {
        if (!/^\d{4}-\d\d-\d\d$/.test(v) || Number.isNaN(Date.parse(v))) say("Choose a date.");
      } else {
        const max = f.max ?? LIMIT[f.t];
        if (v.length > max) say(`Too long: ${v.length} letters, the most is ${max}.`);
        if (f.k === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) say("This is not a full email address.");
      }
    }
  }
  return out;
}

/** Cleans one part and lists everything that must be fixed before it can be saved. */
export function checkPart(part: Part, input: unknown): { data: unknown; bad: Problem[] } {
  const bad: Problem[] = [];
  if (!part.one) return { data: check(part.fields, input, "", bad), bad };
  const list = Array.isArray(input) ? input : [];
  if (list.length > 1000) bad.push({ at: part.label, text: "There are too many entries." });
  const seen = new Set<string>();
  const data = list.map((x, i) => {
    const raw = (x ?? {}) as Data;
    const title = String(raw[part.name!] || `${part.one} ${i + 1}`);
    const id = String(raw.id ?? "");
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.length > 80) bad.push({ at: title, text: "The page address is missing. Write the name in English letters." });
    if (seen.has(id)) bad.push({ at: title, text: "Another entry has the same name. Change one of them." });
    seen.add(id);
    return { id, ...check(part.fields, raw, title, bad) };
  });
  for (const id of part.fixed ?? []) if (!seen.has(id)) bad.push({ at: part.label, text: `“${id}” is used by other pages and cannot be deleted.` });
  if (part.id === "workshops" && !data.length) bad.push({ at: part.label, text: "Keep at least one workshop." });
  return { data, bad };
}

type FullCourse = Data & { modules: unknown[] };
/** The small course list that is sent to the browser: everything except the lessons. */
export const courseList = (courses: unknown) =>
  (courses as FullCourse[]).map(({ id, name, group, level, status, icon, short, image, topics }) => ({ id, name, group, level, status, icon, short, image, topics }));
