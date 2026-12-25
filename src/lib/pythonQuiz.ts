// Short practice questions: Python, then AI, data and quantum. `a` is the index of the right option.
export type Topic = "Basics" | "Strings" | "Lists & dicts" | "Functions" | "AI basics" | "Machine learning" | "AI agents" | "Data & Power BI" | "Quantum AI";
export type Question = { id: string; topic: Topic; q: string; code?: string; options: string[]; a: number; why: string };

export const PYTHON_TOPICS: Topic[] = ["Basics", "Strings", "Lists & dicts", "Functions"];
export const AI_TOPICS: Topic[] = ["AI basics", "Machine learning", "AI agents", "Data & Power BI", "Quantum AI"];
export const TOPICS: Topic[] = [...PYTHON_TOPICS, ...AI_TOPICS];

const PYTHON: Question[] = [
  { id: "b1", topic: "Basics", q: "What does this print?", code: "print(2 + 3 * 4)", options: ["20", "14", "24", "234"], a: 1, why: "Multiplication runs before addition: 3 * 4 is 12, plus 2 is 14." },
  { id: "s1", topic: "Strings", q: "What does this print?", code: 'print("Hi" * 3)', options: ["Hi3", "HiHiHi", "Hi Hi Hi", "An error"], a: 1, why: "Multiplying a string repeats it, with no spaces in between." },
  { id: "l1", topic: "Lists & dicts", q: "What does this print?", code: "nums = [10, 20, 30]\nprint(nums[1])", options: ["10", "20", "30", "1"], a: 1, why: "Counting starts at 0, so index 1 is the second item." },
  { id: "f1", topic: "Functions", q: "What does this print?", code: "def add(a, b):\n    return a + b\n\nprint(add(2, 5))", options: ["25", "a + b", "7", "None"], a: 2, why: "The function returns 2 + 5, which is 7." },
  { id: "b2", topic: "Basics", q: "What does this print?", code: "print(7 // 2)", options: ["3.5", "3", "4", "1"], a: 1, why: "// divides and drops the decimal part, so 3.5 becomes 3." },
  { id: "s2", topic: "Strings", q: "What does this print?", code: 'word = "Python"\nprint(word[0])', options: ["P", "y", "n", "Python"], a: 0, why: "Index 0 is the first letter." },
  { id: "l2", topic: "Lists & dicts", q: "Which line adds 4 to the end of the list?", code: "nums = [1, 2, 3]", options: ["nums.add(4)", "nums.push(4)", "nums.append(4)", "nums.insert(4)"], a: 2, why: "append() adds one item to the end of a list." },
  { id: "f2", topic: "Functions", q: "What does this print?", code: 'def hello():\n    x = 5\n\nprint(hello())', options: ["5", "None", "0", "An error"], a: 1, why: "A function with no return statement gives back None." },
  { id: "b3", topic: "Basics", q: "What does this print?", code: "print(10 % 3)", options: ["3", "1", "0", "3.33"], a: 1, why: "% gives the remainder: 10 is 3 * 3 plus 1." },
  { id: "s3", topic: "Strings", q: "What does this print?", code: 'print("Lernvo"[1:4])', options: ["Ler", "ern", "ernv", "rnv"], a: 1, why: "A slice starts at index 1 and stops before index 4." },
  { id: "l3", topic: "Lists & dicts", q: "What does this print?", code: 'ages = {"Asha": 20, "Ravi": 22}\nprint(ages["Ravi"])', options: ["Ravi", "20", "22", "1"], a: 2, why: "Square brackets with a key return that key's value." },
  { id: "f3", topic: "Functions", q: "What does this print?", code: 'def greet(name="friend"):\n    return "Hi " + name\n\nprint(greet())', options: ["Hi", "Hi name", "Hi friend", "An error"], a: 2, why: "No value was passed, so the default \"friend\" is used." },
  { id: "b4", topic: "Basics", q: "What does this print?", code: 'print(type("5"))', options: ["<class 'int'>", "<class 'str'>", "<class 'float'>", "5"], a: 1, why: "Quotes make it text, so its type is str." },
  { id: "s4", topic: "Strings", q: "What does this print?", code: 'name = "Vishal"\nprint(f"Hello {name}")', options: ["Hello {name}", "Hello name", "Hello Vishal", "An error"], a: 2, why: "An f-string puts the variable's value inside the braces." },
  { id: "l4", topic: "Lists & dicts", q: "What does this print?", code: "nums = [5, 1, 9]\nprint(nums[-1])", options: ["5", "1", "9", "An error"], a: 2, why: "Index -1 is the last item." },
  { id: "f4", topic: "Functions", q: "What does this print?", code: "double = lambda n: n * 2\nprint(double(6))", options: ["12", "66", "8", "n * 2"], a: 0, why: "lambda makes a small function. Here it returns 6 * 2." },
  { id: "b5", topic: "Basics", q: "What does this print?", code: "for i in range(3):\n    print(i, end=\" \")", options: ["1 2 3", "0 1 2", "0 1 2 3", "3"], a: 1, why: "range(3) starts at 0 and stops before 3." },
  { id: "s5", topic: "Strings", q: "What does this print?", code: 'print("a,b,c".split(","))', options: ["a b c", "['a', 'b', 'c']", "('a', 'b', 'c')", "abc"], a: 1, why: "split() cuts the text at each comma and returns a list." },
  { id: "l5", topic: "Lists & dicts", q: "What does this print?", code: "print([n * n for n in range(1, 4)])", options: ["[1, 2, 3]", "[1, 4, 9]", "[1, 4, 9, 16]", "[2, 4, 6]"], a: 1, why: "It squares 1, 2 and 3. range(1, 4) stops before 4." },
  { id: "f5", topic: "Functions", q: "What does this print?", code: "def total(*nums):\n    return sum(nums)\n\nprint(total(1, 2, 3))", options: ["6", "123", "(1, 2, 3)", "An error"], a: 0, why: "*nums collects all the values, and sum() adds them." },
  { id: "b6", topic: "Basics", q: "What does this print?", code: "x = 5\nx += 2\nprint(x > 6 and x < 10)", options: ["True", "False", "7", "An error"], a: 0, why: "x becomes 7. It is above 6 and below 10, so both parts are true." },
  { id: "s6", topic: "Strings", q: "What does this print?", code: 'print(len("AI ML"))', options: ["4", "5", "2", "6"], a: 1, why: "The space counts too: A, I, space, M, L." },
  { id: "l6", topic: "Lists & dicts", q: "What does this print?", code: "a = [1, 2]\nb = a\nb.append(3)\nprint(a)", options: ["[1, 2]", "[1, 2, 3]", "[3]", "An error"], a: 1, why: "b = a does not copy. Both names point to the same list." },
  { id: "f6", topic: "Functions", q: "What does this print?", code: "x = 1\n\ndef change():\n    x = 9\n\nchange()\nprint(x)", options: ["9", "1", "None", "An error"], a: 1, why: "The x inside the function is a separate, local variable." },
];

const AI: Question[] = [
  { id: "ai1", topic: "AI basics", q: "What does a large language model do when it writes?", options: ["Copies a saved web page", "Asks a person", "Predicts the next piece of text", "Looks in a dictionary"], a: 2, why: "It predicts one small piece of text, called a token, then the next, using the text so far." },
  { id: "ml1", topic: "Machine learning", q: "You predict the price of a house. What kind of problem is it?", options: ["Regression", "Classification", "Clustering", "Sorting"], a: 0, why: "The answer is a number, so it is regression. Classification picks a category." },
  { id: "ag1", topic: "AI agents", q: "What makes an AI agent different from a simple chatbot?", options: ["It has a nicer voice", "It never makes mistakes", "It works without a model", "It can plan steps and use tools"], a: 3, why: "An agent works towards a goal: it plans, uses tools such as search, and looks at the result." },
  { id: "da1", topic: "Data & Power BI", q: "What is DAX in Power BI?", options: ["A chart type", "A formula language", "A file format", "A cloud server"], a: 1, why: "DAX is the language for calculations in Power BI, such as total sales or growth." },
  { id: "qu1", topic: "Quantum AI", q: "What is the basic unit of information in a quantum computer?", options: ["Byte", "Pixel", "Qubit", "Token"], a: 2, why: "A qubit. Unlike a normal bit, it can be in a mix of 0 and 1 until it is measured." },
  { id: "ai2", topic: "AI basics", q: "An AI tool gives a confident answer that is false. What is this called?", options: ["Hallucination", "Overclocking", "Compression", "Encryption"], a: 0, why: "It is called a hallucination. Always check important facts from another source." },
  { id: "ml2", topic: "Machine learning", q: "A model scores 99% on training data and 60% on new data. What happened?", options: ["Underfitting", "Perfect fit", "Clustering", "Overfitting"], a: 3, why: "It memorised the training data and does not work well on new data. That is overfitting." },
  { id: "ag2", topic: "AI agents", q: "What does MCP stand for in AI?", options: ["Main Computer Program", "Model Context Protocol", "Machine Code Parser", "Multi Chat Platform"], a: 1, why: "The Model Context Protocol is an open standard that connects AI apps to tools and data." },
  { id: "da2", topic: "Data & Power BI", q: "Which SQL word keeps only the rows you want?", options: ["ORDER BY", "JOIN", "WHERE", "SELECT"], a: 2, why: "WHERE filters rows, for example WHERE city = 'Pune'." },
  { id: "qu2", topic: "Quantum AI", q: "What happens to a qubit when you measure it?", options: ["It becomes 0 or 1", "It turns into two qubits", "It stays a mix", "It is deleted"], a: 0, why: "Measuring gives a plain 0 or 1, and the mix of both is gone." },
  { id: "ai3", topic: "AI basics", q: "Which prompt will give the most useful answer?", options: ["Tell me about exams", "Exams?", "Help", "Make a 7-day plan for my DBMS exam, 2 hours a day"], a: 3, why: "It says the task, the subject and the limits, so the model does not have to guess." },
  { id: "ml3", topic: "Machine learning", q: "Why do we keep a separate test set?", options: ["To train faster", "To check the model on data it has not seen", "To save storage", "To draw charts"], a: 1, why: "Only new data shows if the model learned the pattern or just memorised the answers." },
  { id: "ag3", topic: "AI agents", q: "What does RAG add to a language model?", options: ["More colours", "A faster keyboard", "Useful text found in your documents", "A new language"], a: 2, why: "Retrieval-augmented generation finds the right text first and gives it to the model with your question." },
  { id: "da3", topic: "Data & Power BI", q: "Which chart best shows sales going up or down over 12 months?", options: ["Line chart", "Pie chart", "Word cloud", "Gauge"], a: 0, why: "A line chart shows change over time clearly." },
  { id: "qu3", topic: "Quantum AI", q: "Two qubits are linked so that their results depend on each other. What is this called?", options: ["Overfitting", "Recursion", "Encryption", "Entanglement"], a: 3, why: "Entanglement. Together with superposition, it is what quantum algorithms use." },
  { id: "ai4", topic: "AI basics", q: "Which of these is always part of the other?", options: ["AI is part of deep learning", "Machine learning is part of deep learning", "Deep learning is part of machine learning", "None of these"], a: 2, why: "Deep learning is one kind of machine learning, and machine learning is one part of AI." },
  { id: "ml4", topic: "Machine learning", q: "You group customers without any labels. What is it?", options: ["Regression", "Classification", "Clustering", "Testing"], a: 2, why: "Clustering finds groups by itself, with no right answers given." },
  { id: "ag4", topic: "AI agents", q: "An agent is about to delete files. What is the safest design?", options: ["Ask a person first", "Let it run", "Run it twice", "Hide the message"], a: 0, why: "Ask a person before any step that cannot be undone." },
  { id: "da4", topic: "Data & Power BI", q: "A column has empty cells. What should you do first?", options: ["Delete the whole file", "Fill them all with 0", "Ignore them", "Find out why they are empty"], a: 3, why: "The reason decides the fix. Filling with 0 can make averages wrong." },
  { id: "qu4", topic: "Quantum AI", q: "Which sentence about quantum computers is true today?", options: ["They replace all laptops", "They may help with some special problems", "They run every program faster", "They need no electricity"], a: 1, why: "They may help with certain problems, such as simulating molecules. For daily work, normal computers are better." },
];

/** One Python question, then one AI question, and so on, so a learner meets both from the first day. */
export const QUESTIONS: Question[] = PYTHON.flatMap((q, i) => (AI[i] ? [q, AI[i]] : [q]));
