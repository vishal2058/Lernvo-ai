// Every course on Lernvo AI, in the order they are shown. Languages come first and Python opens first.
// To open a course, set its status to "open" here and give it a page.
export type Course = {
  id: string;
  name: string;
  /** file in /public/courses, without .svg. Courses without one show `short` instead. */
  icon?: string;
  short: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  topics: string[];
  group: string;
  status: "first" | "soon";
};

type Row = [name: string, iconOrShort: string, level: "B" | "I" | "A", topics: string];
const LEVELS = { B: "Beginner", I: "Intermediate", A: "Advanced" } as const;

const GROUPS: { name: string; rows: Row[] }[] = [
  {
    name: "Languages",
    rows: [
      ["Python", "python", "B", "Variables and types|Lists, loops and functions|Files and modules|Classes and small projects"],
      ["JavaScript", "javascript", "B", "Syntax and functions|Arrays and objects|Working with web pages|Async code"],
      ["Java", "java", "B", "Syntax and OOP|Collections|Exceptions and files|Building console apps"],
      ["C", "c", "B", "Syntax and memory|Pointers|Arrays and strings|Structs and files"],
      ["C++", "cplusplus", "B", "Syntax and OOP|STL containers|Pointers and memory|Problem solving"],
      ["TypeScript", "typescript", "I", "Types and interfaces|Generics|Typed functions|Using it with React"],
      ["SQL", "mysql", "B", "Select and filter|Joins|Group and summarise|Designing tables"],
      ["C#", "csharp", "B", "Syntax and OOP|LINQ|Async code|.NET basics"],
      ["Go", "go", "I", "Syntax and structs|Slices and maps|Goroutines|Web services"],
      ["Rust", "rust", "A", "Ownership|Enums and matching|Traits|Safe concurrency"],
      ["Kotlin", "kotlin", "B", "Syntax and null safety|Collections|Classes|Coroutines"],
      ["Swift", "swift", "B", "Syntax and optionals|Structs and classes|Protocols|SwiftUI basics"],
      ["Dart", "dart", "B", "Syntax|Collections|Async code|Ready for Flutter"],
      ["PHP", "php", "B", "Syntax|Forms and sessions|MySQL|Simple web apps"],
      ["Ruby", "ruby", "B", "Syntax|Blocks and iterators|Classes|Rails basics"],
      ["R", "r", "B", "Vectors and data frames|Cleaning data|Charts with ggplot2|Statistics"],
      ["Scala", "scala", "A", "Syntax|Functional style|Collections|Spark basics"],
      ["Bash", "bash", "B", "Commands and pipes|Variables and loops|Scripts|Automation"],
    ],
  },
  {
    name: "Full Stack",
    rows: [
      ["Full Stack Web Development", "FS", "B", "HTML, CSS and JavaScript|React front end|Node.js and databases|Deploying a real app"],
      ["MERN Stack", "mongodb", "I", "MongoDB|Express APIs|React|Login and deployment"],
      ["Python Full Stack", "django", "I", "Python and Django|REST APIs|Front end|Deployment"],
      ["Java Full Stack", "spring", "I", "Java and Spring Boot|REST APIs|React front end|Deployment"],
      ["HTML & CSS", "html5", "B", "Page structure|Styling|Flexbox and grid|Responsive pages"],
      ["Tailwind CSS", "tailwindcss", "B", "Utility classes|Responsive design|Dark mode|Components"],
      ["React", "react", "I", "Components and props|State and hooks|Data fetching|Building an app"],
      ["Next.js", "nextjs", "I", "Routing|Server components|Data and caching|Deployment"],
      ["Angular", "angular", "I", "Components|Services|Forms|Routing"],
      ["Vue", "vuejs", "I", "Components|Reactivity|Routing|State"],
      ["Node.js & Express", "nodejs", "I", "Node basics|REST APIs|Login|Databases"],
      ["FastAPI", "fastapi", "I", "Routes and models|Validation|Databases|Serving AI models"],
      ["GraphQL", "graphql", "I", "Schemas|Queries and mutations|Resolvers|Client usage"],
    ],
  },
  {
    name: "Mobile Apps",
    rows: [
      ["Android with Kotlin", "android", "B", "Android Studio|Jetpack Compose|Data and APIs|Publishing to Play Store"],
      ["Flutter", "flutter", "B", "Widgets|State|APIs and storage|One app for Android and iOS"],
      ["React Native", "react", "I", "Components|Navigation|Device features|Publishing"],
      ["iOS with SwiftUI", "apple", "I", "SwiftUI views|State|APIs|Publishing to App Store"],
    ],
  },
  {
    name: "AI & ML",
    rows: [
      ["AI Fundamentals", "AI", "B", "What AI can do|How models learn|AI tools|Using AI responsibly"],
      ["Prompt Engineering", "PE", "B", "Clear instructions|Examples and structure|Testing prompts|Everyday workflows"],
      ["Machine Learning", "scikitlearn", "I", "Regression|Classification|Clustering|Measuring a model"],
      ["Deep Learning", "pytorch", "A", "Neural networks|CNNs|Transformers|Training with PyTorch"],
      ["Generative AI", "GA", "I", "How LLMs work|Using model APIs|Images and text|Building an AI app"],
      ["LLM Apps & RAG", "RA", "A", "Embeddings|Vector databases|Retrieval|Testing answers"],
      ["AI Agents", "AG", "A", "Tools and planning|Memory|Multi-step tasks|Safety checks"],
      ["AI App Development", "AD", "I", "Designing an AI product|Python back end|Front end|Launching it"],
      ["Computer Vision", "opencv", "A", "Images as data|OpenCV|Object detection|Face and pose"],
      ["Natural Language Processing", "NL", "A", "Text cleaning|Embeddings|Transformers|Chat and search"],
      ["TensorFlow", "tensorflow", "I", "Tensors|Keras models|Training|Using models on phones"],
      ["MLOps", "MO", "A", "Tracking experiments|Packaging models|Deployment|Monitoring"],
    ],
  },
  {
    name: "Data",
    rows: [
      ["Data Science", "jupyter", "B", "Python for data|Statistics|Visualisation|A full case study"],
      ["Data Analytics", "pandas", "B", "Cleaning data|Pandas|Charts|Telling the story"],
      ["Power BI", "BI", "B", "Loading data|DAX|Dashboards|Sharing reports"],
      ["Advanced Excel", "XL", "B", "Formulas|Pivot tables|Charts|Automation"],
      ["Data Engineering", "DE", "A", "Pipelines|Warehouses|Scheduling|Data quality"],
      ["Apache Spark", "apachespark", "A", "DataFrames|Spark SQL|Streaming|Tuning jobs"],
    ],
  },
  {
    name: "Cloud & DevOps",
    rows: [
      ["Git & GitHub", "git", "B", "Commits and branches|Pull requests|Fixing conflicts|Working in a team"],
      ["Linux", "LX", "B", "Files and commands|Permissions|Processes|Servers"],
      ["AWS", "amazonwebservices", "I", "Compute and storage|Networking|Databases|Costs and security"],
      ["Microsoft Azure", "azure", "I", "Core services|Identity|App hosting|Monitoring"],
      ["Google Cloud", "googlecloud", "I", "Core services|Cloud Run|BigQuery|IAM"],
      ["Docker", "docker", "I", "Images and containers|Dockerfiles|Compose|Shipping an app"],
      ["Kubernetes", "kubernetes", "A", "Pods and deployments|Services|Scaling|Debugging"],
      ["CI/CD", "githubactions", "I", "Pipelines|Automated tests|Deployments|Secrets"],
      ["Terraform", "terraform", "A", "Resources|State|Modules|Teams"],
    ],
  },
  {
    name: "Databases",
    rows: [
      ["MySQL", "mysql", "B", "Tables and keys|Queries|Indexes|Backups"],
      ["PostgreSQL", "postgresql", "I", "Data types|Advanced queries|Indexes|Performance"],
      ["MongoDB", "mongodb", "B", "Documents|Queries|Aggregation|Schema design"],
      ["Redis", "redis", "I", "Data types|Caching|Queues|Pub/sub"],
      ["Firebase", "firebase", "B", "Login|Firestore|Storage|Security rules"],
    ],
  },
  {
    name: "Cyber Security",
    rows: [
      ["Cyber Security Basics", "CS", "B", "Threats|Passwords and login|Networks|Staying safe"],
      ["Ethical Hacking", "EH", "I", "Rules and permission|Finding weak points|Testing in a lab|Writing a report"],
      ["Web App Security", "WS", "I", "OWASP Top 10|Login flaws|Input checks|Secure design"],
      ["Cloud Security", "CL", "A", "Identity|Network rules|Encryption|Monitoring"],
    ],
  },
  {
    name: "Core CS & Interviews",
    rows: [
      ["Data Structures & Algorithms", "DS", "I", "Arrays and strings|Trees and graphs|Dynamic programming|Interview practice"],
      ["System Design", "SD", "A", "Scaling basics|Databases and caches|Queues|Design interviews"],
      ["Object-Oriented Programming", "OO", "B", "Classes|Inheritance|Polymorphism|Design patterns"],
      ["Operating Systems", "OS", "I", "Processes|Threads|Memory|Scheduling"],
      ["Computer Networks", "CN", "I", "How the internet works|TCP/IP|HTTP and DNS|Troubleshooting"],
      ["Aptitude & Interviews", "AP", "B", "Quant and logic|Resume|HR questions|Mock interviews"],
    ],
  },
  {
    name: "Design",
    rows: [
      ["UI/UX Design", "UX", "B", "User research|Wireframes|Visual design|Testing with users"],
      ["Figma", "figma", "B", "Frames and layout|Components|Prototypes|Handing over to developers"],
    ],
  },
  {
    name: "New Tech",
    rows: [
      ["Game Development with Unity", "unity", "B", "Scenes and objects|C# scripts|Physics|Publishing a game"],
      ["Unreal Engine", "unrealengine", "I", "Editor|Blueprints|Levels|Packaging"],
      ["Blockchain & Web3", "solidity", "I", "How blockchains work|Solidity|Smart contracts|Testing"],
      ["Internet of Things", "arduino", "B", "Arduino|Sensors|Sending data|A smart device"],
      ["AR & VR", "XR", "I", "3D basics|Unity XR|Interaction|Phone AR"],
      ["Robotics", "RO", "I", "Motors and sensors|Control|ROS basics|Simulation"],
      ["Quantum Computing", "QC", "A", "Qubits|Gates|Circuits|Simple algorithms"],
    ],
  },
];

const slug = (s: string) =>
  s.toLowerCase().replace(/\+/g, "p").replace(/#/g, "-sharp").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const COURSES: Course[] = GROUPS.flatMap((g) =>
  g.rows.map(([name, mark, level, topics]) => {
    const isIcon = mark === mark.toLowerCase();
    return {
      id: slug(name),
      name,
      icon: isIcon ? mark : undefined,
      short: isIcon ? name.slice(0, 2) : mark,
      level: LEVELS[level],
      topics: topics.split("|"),
      group: g.name,
      status: name === "Python" ? "first" : "soon",
    };
  })
);
export const COURSE_GROUPS = GROUPS.map((g) => g.name);
export const courseById = (id: string) => COURSES.find((c) => c.id === id);
export const statusText = (c: Course) => (c.status === "first" ? "Opening first" : "Coming soon");
