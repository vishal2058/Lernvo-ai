// Assignments (small programs, checked by real Python) and projects (built step by step by the learner).
import type { CodeTask } from "@/components/hackers/levels";

export type Assignment = { id: string; title: string; /** do it after this chapter of the Python course */ after: number; about: string; hint: string; task: CodeTask };
const a = (id: string, title: string, after: number, about: string, hint: string, task: string, start: string, sol: string, tests: [string, string][]): Assignment => ({
  id, title, after, about, hint, task: { k: "code", task, start, sol, need: [], tests },
});

export const ASSIGNMENTS: Assignment[] = [
  a("bill", "Shop bill", 4, "Add up a bill with tax, like a real shop does.", "Tax is total * tax / 100. Add it to the total, then use round(x, 2).",
    "Write bill(price, qty, tax). Multiply price by qty, add tax percent, and return the total rounded to 2 places.", "def bill(price, qty, tax):\n    ",
    "def bill(price, qty, tax):\n    total = price * qty\n    return round(total + total * tax / 100, 2)", [["bill(50, 2, 5)", "105.0"], ["bill(99, 3, 18)", "350.46"], ["bill(0, 5, 12)", "0.0"]]),
  a("email", "College email maker", 5, "Turn a student's name into a clean email address.", "strip() removes outside spaces and lower() makes small letters. Join the parts with an f-string.",
    "Write email(first, last). Remove extra spaces, make it lowercase, and return it like asha.patil@college.in", "def email(first, last):\n    ",
    "def email(first, last):\n    return f\"{first.strip().lower()}.{last.strip().lower()}@college.in\"", [["email('Asha', 'Patil')", "'asha.patil@college.in'"], ["email(' RAVI ', 'Kumar ')", "'ravi.kumar@college.in'"]]),
  a("grade", "Grade card", 7, "Decide a grade from marks.", "Check the highest marks first: if, then elif, elif, and else.",
    "Write grade(marks). Return A for 75 or more, B for 60 or more, C for 40 or more, and Fail below 40.", "def grade(marks):\n    ",
    "def grade(marks):\n    if marks >= 75:\n        return \"A\"\n    elif marks >= 60:\n        return \"B\"\n    elif marks >= 40:\n        return \"C\"\n    return \"Fail\"", [["grade(75)", "'A'"], ["grade(60)", "'B'"], ["grade(59)", "'C'"], ["grade(39)", "'Fail'"]]),
  a("table", "Times table", 9, "Let a loop do the boring work.", "Start with an empty list. In the loop, use range(1, 11) and append n * i.",
    "Write table(n). Return a list with n times 1, up to n times 10.", "def table(n):\n    ",
    "def table(n):\n    return [n * i for i in range(1, 11)]", [["table(2)", "[2, 4, 6, 8, 10, 12, 14, 16, 18, 20]"], ["table(7)[-1]", "70"], ["len(table(5))", "10"]]),
  a("average", "Class average", 10, "The first number every data analyst looks at.", "sum(marks) / len(marks) gives the average. Check for an empty list before you divide.",
    "Write average(marks). Return the average rounded to 1 place. Return 0 for an empty list.", "def average(marks):\n    ",
    "def average(marks):\n    if not marks:\n        return 0\n    return round(sum(marks) / len(marks), 1)", [["average([70, 80, 90])", "80.0"], ["average([33, 34])", "33.5"], ["average([])", "0"]]),
  a("words", "Word counter", 12, "Count words, the first step in teaching a computer to read.", "Use text.lower().split(), then count[w] = count.get(w, 0) + 1.",
    "Write count(text). Return a dictionary with how many times each word appears. Big and small letters are the same.", "def count(text):\n    ",
    "def count(text):\n    out = {}\n    for w in text.lower().split():\n        out[w] = out.get(w, 0) + 1\n    return out", [["count('AI is fun and AI is useful') == {'ai': 2, 'is': 2, 'fun': 1, 'and': 1, 'useful': 1}", "True"], ["count('')", "{}"]]),
  a("password", "Password checker", 13, "Tell a strong password from a weak one.", "any(c.isdigit() for c in p) tells you if there is a digit. isupper() works the same way.",
    "Write strong(p). Return True if p has 8 or more characters, at least one digit and at least one capital letter.", "def strong(p):\n    ",
    "def strong(p):\n    return len(p) >= 8 and any(c.isdigit() for c in p) and any(c.isupper() for c in p)", [["strong('Lernvo2027')", "True"], ["strong('lernvo2027')", "False"], ["strong('Ab1')", "False"], ["strong('LernvoStudy')", "False"]]),
  a("clean", "Clean messy data", 16, "Real data has mistakes. Keep the numbers and drop the rest.", "Put float(v) inside try. In except ValueError, use continue.",
    "Write clean(values). Each value is text. Return a list of floats and skip anything that is not a number.", "def clean(values):\n    ",
    "def clean(values):\n    out = []\n    for v in values:\n        try:\n            out.append(float(v))\n        except ValueError:\n            continue\n    return out", [["clean(['10', 'abc', '2.5'])", "[10.0, 2.5]"], ["clean(['', 'NA'])", "[]"]]),
  a("account", "Bank account", 19, "Build your first useful class.", "Save the balance in __init__ as self.balance. In withdraw, check the balance first.",
    "Write class Account with balance starting at 0, deposit(x), and withdraw(x). withdraw returns False when there is not enough money, otherwise it takes the money and returns True.", "class Account:\n    ",
    "class Account:\n    def __init__(self):\n        self.balance = 0\n    def deposit(self, x):\n        self.balance += x\n    def withdraw(self, x):\n        if x > self.balance:\n            return False\n        self.balance -= x\n        return True",
    [["(lambda a: (a.deposit(100), a.withdraw(30), a.balance)[1:])(Account())", "(True, 70)"], ["(lambda a: (a.withdraw(5), a.balance))(Account())", "(False, 0)"]]),
  a("model", "Your first prediction", 21, "Predict marks from study hours and measure the mistake. This is how machine learning begins.", "A guess is m * h + c. The error is abs(real - guess). Take the average of all errors.",
    "Write error(hours, marks, m, c). For each h, the guess is m * h + c. Return the average distance between the real marks and the guesses, rounded to 2 places.", "def error(hours, marks, m, c):\n    ",
    "def error(hours, marks, m, c):\n    gaps = [abs(y - (m * h + c)) for h, y in zip(hours, marks)]\n    return round(sum(gaps) / len(gaps), 2)", [["error([1, 2, 3], [50, 60, 70], 10, 40)", "0.0"], ["error([1, 2], [50, 65], 10, 40)", "2.5"]]),
];

export type Project = { id: string; title: string; line: string; uses: string; icon: string; steps: string[] };
export const PROJECTS: Project[] = [
  { id: "quiz", title: "Quiz game", line: "Ask questions, keep the score and show a result.", uses: "Python, chapters 1 to 13", icon: "practice", steps: ["Put 5 questions and answers in a list of dictionaries", "Ask each question with input() in a loop", "Count the right answers", "Show the score and a message for good, average and low", "Give it to a friend to play"] },
  { id: "expense", title: "Expense tracker", line: "Save what you spend and see where the money goes.", uses: "Python, chapters 1 to 17", icon: "notes", steps: ["Ask for the amount and the category", "Save each expense in a CSV file", "Read the file and add up every category", "Print the biggest category first", "Handle a wrong amount without crashing"] },
  { id: "report", title: "Marks report", line: "Turn a table of marks into charts and clear answers.", uses: "Python, pandas and Matplotlib", icon: "report", steps: ["Make a CSV with names, subjects and marks", "Load it with pandas and fix the empty cells", "Find the average and the topper in each subject", "Draw one bar chart and one line chart", "Write three things you learned from the data"] },
  { id: "predict", title: "Marks predictor", line: "Your first machine learning model.", uses: "Python and scikit-learn", icon: "courses", steps: ["Collect study hours and marks of 20 students", "Split the data into training and test parts", "Train a LinearRegression model", "Check the average error on the test part", "Predict the marks for a new student"] },
  { id: "helper", title: "AI study helper", line: "Use an AI tool to make notes and questions you can trust.", uses: "AI Fundamentals", icon: "community", steps: ["Choose one chapter from your college book", "Write a prompt for a one-page summary", "Ask for 10 questions with answers", "Check every fact against the book and mark the mistakes", "Improve the prompt and save the best version"] },
];

export const stepId = (p: Project, i: number) => `proj:${p.id}:${i}`;
export const assignId = (x: Assignment) => `assign:${x.id}`;
export const stepsDone = (p: Project, work: string[]) => p.steps.filter((_, i) => work.includes(stepId(p, i))).length;
