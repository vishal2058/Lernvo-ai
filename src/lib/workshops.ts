// The workshops on the front page. The first one is shown largest.
// The admin panel can fill the same shape later; `date` and `venue` show as soon as they are set.
export type Workshop = {
  id: string;
  name: string;
  icon: "agent" | "spark" | "network" | "chip";
  summary: string;
  topics: string[];
  build: string;
  fit: string;
  /** Picture name in public/front/workshops, with a night and a day version. */
  pic: string;
  picAlt: string;
  date?: string;
  venue?: string;
};

export const WORKSHOPS: Workshop[] = [
  {
    id: "agentic-ai",
    name: "Agentic AI",
    icon: "agent",
    summary: "AI that can plan, use tools and finish a task on its own. Students learn how agents work, then build one.",
    topics: ["How AI agents think", "Tools and memory", "Multi-agent teams", "Testing and safety"],
    build: "An AI agent that takes a goal, searches for facts and checks its own answer.",
    fit: "Second year and above. Basic Python helps.",
    pic: "agent",
    picAlt: "A small desk robot next to a screen that shows an AI agent planning, searching and checking",
  },
  {
    id: "generative-ai",
    name: "Generative AI",
    icon: "spark",
    summary: "How ChatGPT-style models work, and how to build useful apps with them.",
    topics: ["Language models", "Prompting", "Chat with your own documents"],
    build: "A chatbot that answers from college notes.",
    fit: "All branches and all years.",
    pic: "gen",
    picAlt: "A screen with an AI chat, glowing sparkle shapes and printed AI artwork on a desk",
  },
  {
    id: "neural-networks",
    name: "Neural Networks",
    icon: "network",
    summary: "The idea behind modern AI, explained simply and trained in code.",
    topics: ["Neurons and layers", "Training a network", "Image recognition"],
    build: "A network that reads handwritten digits.",
    fit: "Students who know basic Python.",
    pic: "net",
    picAlt: "A desk model of a neural network with connected glowing balls",
  },
  {
    id: "machine-learning",
    name: "Machine Learning",
    icon: "chip",
    summary: "Teach a computer to find patterns in data and make predictions.",
    topics: ["Preparing data", "Choosing a model", "Measuring accuracy"],
    build: "A model that predicts results from real data.",
    fit: "Students who know basic Python.",
    pic: "ml",
    picAlt: "Rising blocks with a trend line beside a laptop that shows a data chart",
  },
];

// Real photos from college visits. Put the files in public/front/campus and list them here.
// The photo section stays hidden on the website until there is at least one.
export type CampusPhoto = { src: string; alt: string; college?: string };
export const CAMPUS_PHOTOS: CampusPhoto[] = [];

export const CONTACT_EMAIL = "hello@lernvoai.com";

export const FRONT_FAQ: [string, string][] = [
  ["Which AI workshops do you conduct in colleges?", "We conduct workshops on agentic AI, generative AI, neural networks and machine learning. Agentic AI is our main workshop."],
  ["Do you come to our campus?", "Yes. Our trainers come to your college and teach in your lab or seminar hall. We have been to more than 15 colleges in Pune."],
  ["Do students need to know coding?", "Basic Python helps. Students who are new to it can start with the free chapters of our Python course before the workshop."],
  ["Can you train a company team?", "Yes. Choose the company option in the form and tell us about your team. We will plan the topics around your work."],
  ["How can a college book a workshop?", "Fill in the short form on this page or write to hello@lernvoai.com. We will reply to plan the topic, the dates and the number of students."],
];
