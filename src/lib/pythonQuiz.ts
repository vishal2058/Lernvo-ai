// Short Python practice questions. `a` is the index of the right option.
export type Topic = "Basics" | "Strings" | "Lists & dicts" | "Functions";
export type Question = { id: string; topic: Topic; q: string; code?: string; options: string[]; a: number; why: string };

export const TOPICS: Topic[] = ["Basics", "Strings", "Lists & dicts", "Functions"];

export const QUESTIONS: Question[] = [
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
