// Longer text for each workshop's own page (/workshops/agentic-ai and so on). The name, topics, project and dates
// come from the admin panel. A workshop added there without a guide here still gets a page, just a shorter one.
export type Guide = { title: string; description: string; intro: string[]; topics: { title: string; text: string }[]; faq: [string, string][]; post?: string };

export const GUIDES: Record<string, Guide> = {
  "agentic-ai": {
    title: "Agentic AI Workshop for Colleges in Pune",
    description: "Hands-on agentic AI workshop for engineering and computer students in Pune. Learn planning, tools, memory and multi-agent teams, then build a working AI agent.",
    intro: [
      "A chatbot answers a question and stops. An AI agent gets a goal, decides the steps, uses tools such as search or a calculator, looks at the result, and keeps going until the job is done.",
      "In this workshop students open up that loop and build it themselves, so an agent stops being a magic word and becomes a program they can read, run and fix.",
    ],
    topics: [
      { title: "How AI agents think", text: "The plan, act and check loop. How a language model picks its next step, and why it sometimes picks the wrong one." },
      { title: "Tools and memory", text: "How an agent calls a function, reads the answer, and remembers what it has already done." },
      { title: "Multi-agent teams", text: "When it helps to split a job between a planner, a worker and a checker, and when one agent is enough." },
      { title: "Testing and safety", text: "Step limits, checking facts, and asking a person before the agent does something that cannot be undone." },
    ],
    faq: [
      ["What is the difference between agentic AI and generative AI?", "Generative AI makes text, images or code from a prompt. Agentic AI uses such a model inside a loop, so it can plan steps, use tools and work towards a goal."],
      ["Which students is this workshop for?", "Second year and above. Basic Python helps, because students write the agent in code."],
    ],
    post: "what-is-agentic-ai",
  },
  "generative-ai": {
    title: "Generative AI Workshop for Colleges in Pune",
    description: "Hands-on generative AI workshop for college students of all branches in Pune. Learn how language models work, write better prompts and build a chatbot from notes.",
    intro: [
      "Most students already use ChatGPT-style tools. Far fewer know how those tools produce an answer, why they sometimes make things up, or how to put one inside an app of their own.",
      "This workshop covers all three. It is open to every branch and every year.",
    ],
    topics: [
      { title: "Language models", text: "Tokens, context and probability in plain words: how a model writes one piece of text at a time, and why it can sound sure and still be wrong." },
      { title: "Prompting", text: "Giving a role, context, examples and an output format, then testing the prompt instead of guessing." },
      { title: "Chat with your own documents", text: "Finding the right part of a document first and giving it to the model, so answers come from the notes. This is called retrieval-augmented generation, or RAG." },
    ],
    faq: [
      ["Can students from non-computer branches join?", "Yes. This workshop is for all branches and all years."],
      ["What is RAG?", "Retrieval-augmented generation. The app searches your documents for the useful part and gives it to the language model with the question, so the answer is based on your material."],
    ],
    post: "how-large-language-models-work",
  },
  "neural-networks": {
    title: "Neural Networks Workshop for Colleges in Pune",
    description: "Hands-on neural networks workshop for students in Pune who know basic Python. Learn neurons, layers and training, then build a network that reads handwritten digits.",
    intro: [
      "Image search, voice typing and chatbots all rest on one idea: many small units, joined in layers, that learn from examples.",
      "Students first see that idea with small numbers they can follow by hand, then train a real network in code.",
    ],
    topics: [
      { title: "Neurons and layers", text: "Weights, bias and activation, and what it means to stack layers." },
      { title: "Training a network", text: "Loss, gradient descent and backpropagation, explained through what changes after each wrong answer." },
      { title: "Image recognition", text: "How a picture becomes numbers, how a network reads it, and how to look at the mistakes it makes." },
    ],
    faq: [
      ["How much maths do students need?", "School-level algebra is enough to follow the ideas. The workshop needs basic Python more than it needs advanced maths."],
      ["What is the difference between neural networks and machine learning?", "Machine learning is the wider field of learning patterns from data. Neural networks are one family of methods inside it, and deep learning means neural networks with many layers."],
    ],
    post: "how-neural-networks-learn",
  },
  "machine-learning": {
    title: "Machine Learning Workshop for Colleges in Pune",
    description: "Hands-on machine learning workshop for students in Pune who know basic Python. Prepare data, choose a model, measure accuracy and build a working prediction model.",
    intro: [
      "Machine learning is a good first step into AI, because students can see every part of the work: the data, the model and the score.",
      "They take a real dataset from a messy table to a working prediction, and learn to tell a useful model from a lucky one.",
    ],
    topics: [
      { title: "Preparing data", text: "Missing values, text columns, and splitting data into a training part and a test part." },
      { title: "Choosing a model", text: "Regression or classification, and why it pays to start with a simple model." },
      { title: "Measuring accuracy", text: "Why 95% accuracy can still be a bad result, and how precision, recall and overfitting explain it." },
    ],
    faq: [
      ["Should students learn machine learning or generative AI first?", "Students who know Python and want to understand how models learn can start with machine learning. Students from any branch who want to build with AI quickly can start with generative AI."],
      ["Do students need to know Python?", "Yes, the basics. Students who are new to it can begin with the free chapters of our Python course."],
    ],
    post: "what-is-machine-learning",
  },
};
