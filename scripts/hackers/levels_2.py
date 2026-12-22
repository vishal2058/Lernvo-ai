from dsl import *

# ---- Block 4: functions
L("Build a tool", "def makes a function. return sends a value back. Without return you get None.",
  O("def f():\n    x = 5\nprint(f())", "5", "0", "An error", why="There is no return, so the result is None."),
  O("def f(n):\n    return n * 2\n    print(\"hi\")\nprint(f(3))", "hi\n6", "6\nhi", "3", why="Nothing after return runs."),
  F("Write area(w, h) that returns the area of a rectangle.", "def area(w, h):\n    return w * h", "area(3, 4)", "area(5, 0)", start=""),
  F("Write absolute(n) that returns n without its minus sign. Do not use abs().", "def absolute(n):\n    if n < 0:\n        return -n\n    return n", "absolute(-4)", "absolute(7)", start=""))
L("Default settings", "A parameter can have a default: def f(x, n=2). You can also pass values by name.",
  O("def f(a, b=2):\n    return a + b\nprint(f(1), f(1, 5))", "3 3", "1 6", "An error", why="b is 2 unless you give it a value."),
  O("def add(x, box=[]):\n    box.append(x)\n    return box\nadd(1)\nprint(add(2))", "[2]", "[1]", "[]", why="The default list is made once and shared by every call."),
  F("power(x, n) returns x to the power n. n should be 2 if it is not given.", "def power(x, n=2):\n    return x ** n", "power(5)", "power(2, 10)", start="def power("),
  F('greet(name, word) returns "word name". word should be Hi by default.', 'def greet(name, word="Hi"):\n    return f"{word} {name}"', 'greet("Asha")', 'greet("Ravi", word="Run")', start="def greet("))
L("Any number of keys", "*args collects extra values in a tuple. **kwargs collects named values in a dict.",
  O("def f(*a):\n    return len(a)\nprint(f(4, 5, 6))", "1", "15", "(4, 5, 6)", why="a is a tuple holding all three values."),
  O("def f(**k):\n    return sorted(k)\nprint(f(b=1, a=2))", "[1, 2]", "{'b': 1, 'a': 2}", "['b', 'a']", why="k is a dict. Sorting it gives its keys in order."),
  F("add_all takes any number of values and returns their sum.", "def add_all(*nums):\n    return sum(nums)", "add_all(1, 2, 3)", "add_all()", start="def add_all("),
  F("Unpack the list nums into max() with a star and return the result plus 1.", "def top(nums):\n    return max(*nums) + 1", "top([3, 8, 2])", "top([1, 1])", need=["*nums"]))
L("Inside and outside", "A variable made inside a function lives only there. global and nonlocal reach outside.",
  O("x = 1\ndef f():\n    x = 9\nf()\nprint(x)", "9", "None", "An error", why="The x inside f is a separate local variable."),
  Q("What happens when f() runs?", "UnboundLocalError", "It prints 5", "It prints 6", "It prints 1", why="Assigning to n makes it local, but it has no value yet.", code="n = 5\ndef f():\n    n = n + 1\n    print(n)"),
  F("Make hit() add 1 to the global variable score and return it.", "score = 0\ndef hit():\n    global score\n    score += 1\n    return score", "[hit(), hit(), hit()]", start="score = 0\ndef hit():\n    ", need=["global"]),
  F("Return the list nums doubled without changing the original list.", "def double(nums):\n    out = []\n    for n in nums:\n        out.append(n * 2)\n    return out", "(lambda a: (double(a), a))([1, 2])", "double([])"))
L("One-line tools", "lambda makes a small function: lambda x: x + 1",
  O("f = lambda a, b: a * b\nprint(f(3, 4))", "7", "34", "<lambda>", why="It returns a * b."),
  O("print((lambda s: s[::-1])(\"abc\"))", "abc", "c", "An error", why="The lambda is made and called right away."),
  F("Make a variable called square that is a lambda returning n * n.", "square = lambda n: n * n", "square(5)", "square(-2)", start="square = ", need=["lambda"]),
  F("apply(f, x) calls f on x twice, like f(f(x)), and returns the result.", "def apply(f, x):\n    return f(f(x))", "apply(lambda n: n + 3, 1)", 'apply(lambda s: s + "!", "go")'))
L("List forge", "[expr for x in items if test] builds a list in one line.",
  O("print([n * n for n in range(4)])", "[1, 4, 9, 16]", "[0, 1, 2, 3]", "[1, 4, 9]", why="range(4) is 0, 1, 2, 3."),
  O("print([c for c in \"a1b2\" if c.isdigit()])", "[1, 2]", "['a', 'b']", "['a', '1', 'b', '2']", why="The digits stay text because they come from a string."),
  F("Return the squares of only the odd numbers in nums, using a comprehension.", "def odd_squares(nums):\n    return [n * n for n in nums if n % 2 == 1]", "odd_squares([1, 2, 3])", "odd_squares([2])", need=["for", "["]),
  F("Flatten a list of lists into one list, using a comprehension.", "def flat(rows):\n    return [x for row in rows for x in row]", "flat([[1, 2], [3]])", "flat([])", need=["for"]))
L("Dict forge", "{k: v for ...} builds a dict. {x for ...} builds a set.",
  O("print({n: n * 2 for n in (1, 2)})", "{2, 4}", "[1, 2, 2, 4]", "{1: 1, 2: 2}", why="Each n becomes a key and n * 2 its value."),
  O('print(len({w[0] for w in ["ant", "ape", "bat"]}))', "3", "1", "6", why="The set holds only a and b."),
  F("Return a dict that maps each word to its length.", "def sizes(words):\n    return {w: len(w) for w in words}", 'sizes(["key", "door"])', "sizes([])"),
  F("Swap the keys and values of the dict d.", "def swap(d):\n    return {v: k for k, v in d.items()}", 'swap({"a": 1, "b": 2})', "swap({})"))
L("Sort the loot", "sorted(items, key=f) sorts by f. map() changes every item and filter() keeps some.",
  O('print(sorted(["bb", "a", "ccc"], key=len, reverse=True))', "['a', 'bb', 'ccc']", "['ccc', 'a', 'bb']", "['bb', 'a', 'ccc']", why="It sorts by length, longest first."),
  O("print(list(map(str, [1, 2])))", "[1, 2]", "'12'", "['12']", why="str() is applied to every item."),
  F("people is a list of (name, age). Return it sorted by age.", "def by_age(people):\n    return sorted(people, key=lambda p: p[1])", 'by_age([("A", 30), ("B", 20)])', "by_age([])", need=["key"]),
  F("Return the words sorted by last letter.", "def by_last(words):\n    return sorted(words, key=lambda w: w[-1])", 'by_last(["cab", "bca", "abd"])', 'by_last(["z"])'))
L("Walk in pairs", "enumerate() gives index and item. zip() walks through two lists together.",
  O('for i, c in enumerate("ab", start=1):\n    print(i, c, end=" ")', "0 a 1 b", "a 1 b 2", "1 a 1 b", why="start=1 makes the counter begin at 1."),
  O("print(list(zip([1, 2, 3], \"ab\")))", "[(1, 'a'), (2, 'b'), (3, None)]", "[1, 'a', 2, 'b']", "An error", why="zip stops at the shortest input."),
  F("Return the index of x in items, or -1. Use enumerate.", "def find(items, x):\n    for i, v in enumerate(items):\n        if v == x:\n            return i\n    return -1", "find([5, 6, 7], 7)", "find([1], 9)", need=["enumerate"]),
  F("Return the dot product: multiply matching items of a and b and add them up.", "def dot(a, b):\n    return sum(x * y for x, y in zip(a, b))", "dot([1, 2, 3], [4, 5, 6])", "dot([], [])", need=["zip"]))
L("The mirror hall", "A recursive function calls itself on a smaller problem. It needs a base case to stop.",
  O("def f(n):\n    if n == 0:\n        return 0\n    return n + f(n - 1)\nprint(f(4))", "4", "24", "0", why="4 + 3 + 2 + 1 + 0 is 10."),
  Q("What happens if a recursive function has no base case?", "RecursionError", "It returns None", "It returns 0", "It runs faster", why="Python stops it once the calls go too deep."),
  F("Return n factorial using recursion. The factorial of 0 is 1.", "def fact(n):\n    if n == 0:\n        return 1\n    return n * fact(n - 1)", "fact(5)", "fact(0)"),
  F("Return the sum of the digits of n using recursion.", "def digits(n):\n    if n < 10:\n        return n\n    return n % 10 + digits(n // 10)", "digits(1234)", "digits(7)"))

# ---- Block 5: errors, files and the standard library
L("Trap the error", "Code that may fail goes in try. except handles the error so the program continues.",
  O("try:\n    print(1 / 0)\nexcept ZeroDivisionError:\n    print(\"trap\")", "1", "ZeroDivisionError", "0", why="The error jumps straight to the except block."),
  Q('Which error does int("abc") raise?', "ValueError", "TypeError", "NameError", "KeyError", why="The type is right, but the text is not a number."),
  F("Return a / b. If b is zero, return None.", "def safe(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None", "safe(6, 3)", "safe(1, 0)", need=["except"]),
  F("Turn s into an int. If that fails, return -1.", "def to_int(s):\n    try:\n        return int(s)\n    except ValueError:\n        return -1", 'to_int("42")', 'to_int("x9")', need=["except"]))
L("Sound the alarm", "raise starts an error on purpose. Make your own by extending Exception.",
  O("try:\n    raise ValueError(\"bad key\")\nexcept ValueError as e:\n    print(e)", "ValueError", "ValueError: bad key", "e", why="Printing the error shows its message."),
  Q("Which line makes a custom error type?", "class JailError(Exception): pass", "def JailError(): raise", "JailError = Error()", "raise class JailError", why="Custom errors are classes that extend Exception."),
  F("Return age. If it is below 0, raise ValueError.", "def check(age):\n    if age < 0:\n        raise ValueError(\"age below zero\")\n    return age", "check(5)", "caught(lambda: check(-1))", need=["raise"]),
  F("Make LockError, a subclass of Exception. open_it(code) raises it unless code is 7, and then returns open.", 'class LockError(Exception):\n    pass\n\ndef open_it(code):\n    if code != 7:\n        raise LockError()\n    return "open"', "open_it(7)", "caught(lambda: open_it(1))", "issubclass(LockError, Exception)", start="class LockError"))
L("Always clean up", "else runs when nothing failed. finally always runs, even after an error or a return.",
  O("def f():\n    try:\n        return \"A\"\n    finally:\n        print(\"B\")\nprint(f())", "A", "A\nB", "B", why="finally runs before the function hands back its value."),
  O("try:\n    x = 1\nexcept:\n    print(\"E\")\nelse:\n    print(\"OK\")", "E", "E\nOK", "Nothing", why="No error happened, so else runs."),
  F("log is a list. Call f(). Whether it fails or not, append done to log. Swallow any error and return log.", 'def guard(f, log):\n    try:\n        f()\n    except Exception:\n        pass\n    finally:\n        log.append("done")\n    return log', "guard(lambda: 1 / 0, [])", 'guard(lambda: 1, ["a"])', need=["finally"]),
  F("Return the value for key k in d, or missing if there is a KeyError.", 'def look(d, k):\n    try:\n        return d[k]\n    except KeyError:\n        return "missing"', 'look({"a": 1}, "a")', 'look({}, "a")', need=["except"]))
L("Secret files", "with open(path, mode) as f: opens a file and closes it for you. Modes: r read, w write, a add.",
  Q("Which mode adds to the end of a file and keeps what is there?", '"a"', '"w"', '"r"', '"x"', why="w wipes the file first. a appends."),
  O('with open("t.txt", "w") as f:\n    f.write("a\\nb\\n")\nwith open("t.txt") as f:\n    print(len(f.readlines()))', "1", "4", "3", why="The file has two lines."),
  P("Write escape into plan.txt, then read the file and print it.", 'with open("plan.txt", "w") as f:\n    f.write("escape")\nwith open("plan.txt") as f:\n    print(f.read())', need=["open(", "with"]),
  F("Return how many lines in the file at path are not empty.", 'def count(path):\n    n = 0\n    with open(path) as f:\n        for line in f:\n            if line.strip():\n                n += 1\n    return n', 'count(tmpfile("a\\n\\nb\\n"))', 'count(tmpfile(""))', need=["open("]))
L("Decode the data", "json.loads() turns JSON text into Python data. json.dumps() goes the other way.",
  O('import json\nd = json.loads(\'{"n": [1, 2]}\')\nprint(d["n"][1])', "1", "n", "[1, 2]", why="The JSON becomes a dict holding a list."),
  O("import json\nprint(json.dumps({\"ok\": True}))", "{'ok': True}", "{\"ok\": True}", "ok", why="JSON uses double quotes and lowercase true."),
  F("text is a JSON list of objects that each have a name. Return the list of names.", 'import json\ndef names(text):\n    return [p["name"] for p in json.loads(text)]', 'names(\'[{"name": "A"}, {"name": "B"}]\')', 'names("[]")', start="import json\ndef names(text):\n    "),
  F("Return the dict d as JSON text with its keys sorted.", "import json\ndef pack(d):\n    return json.dumps(d, sort_keys=True)", 'pack({"b": 1, "a": [2]})', "pack({})", start="import json\ndef pack(d):\n    "))
L("Borrowed power", "import brings in a module. from math import sqrt brings in just one thing.",
  O("import math\nprint(math.ceil(4.1), math.floor(4.9))", "4 5", "4 4", "5 5", why="ceil goes up and floor goes down."),
  Q("Which line makes sqrt(9) work without math. in front?", "from math import sqrt", "import math", "import sqrt", "include math.sqrt", why="from ... import puts the name directly in your code."),
  F("Return the length of the long side of a right triangle with sides a and b. Use math.", "import math\ndef hyp(a, b):\n    return math.hypot(a, b)", "hyp(3, 4)", "hyp(5, 12)", start="import math\ndef hyp(a, b):\n    ", need=["math."]),
  F("Return the greatest common divisor of a and b using math.", "import math\ndef common(a, b):\n    return math.gcd(a, b)", "common(12, 18)", "common(7, 5)", start="import math\ndef common(a, b):\n    ", need=["math."]))
L("Beat the clock", "datetime handles dates. Subtracting two dates gives a timedelta.",
  O("from datetime import date\nprint((date(2026, 3, 1) - date(2026, 2, 27)).days)", "3", "4", "1", why="February 2026 has 28 days."),
  O('from datetime import date\nprint(date(2026, 1, 5).strftime("%d/%m/%Y"))', "01/05/2026", "5/1/2026", "2026-01-05", why="%d is the day and %m is the month, both with two digits."),
  F("a and b are dates. Return how many days lie between them, never negative.", "from datetime import date\ndef gap(a, b):\n    return abs((a - b).days)", "gap(date(2026, 1, 1), date(2026, 1, 31))", "gap(date(2026, 5, 2), date(2026, 5, 1))", start="from datetime import date\ndef gap(a, b):\n    "),
  F('text looks like 2026-08-15. Return the year as an int, using date.fromisoformat.', "from datetime import date\ndef year(text):\n    return date.fromisoformat(text).year", 'year("2026-08-15")', 'year("1999-01-01")', start="from datetime import date\ndef year(text):\n    "))
L("Smart boxes", "collections has Counter for counting, defaultdict for grouping, and namedtuple for records.",
  O('from collections import Counter\nprint(Counter("hello").most_common(1))', "[('h', 1)]", "('l', 2)", "l", why="l appears twice, and most_common returns a list of pairs."),
  O("from collections import defaultdict\nd = defaultdict(int)\nd[\"a\"] += 5\nprint(d[\"a\"], d[\"z\"])", "5 None", "KeyError", "0 0", why="A missing key starts at int(), which is 0."),
  F("Return the item that appears most often in items. Use Counter.", "from collections import Counter\ndef top(items):\n    return Counter(items).most_common(1)[0][0]", "top([1, 2, 2, 3])", 'top("zzy")', start="from collections import Counter\ndef top(items):\n    "),
  F("Group words by their first letter. Return a normal dict of letter to list.", "from collections import defaultdict\ndef group(words):\n    d = defaultdict(list)\n    for w in words:\n        d[w[0]].append(w)\n    return dict(d)", 'group(["ant", "bat", "ape"])', "group([])", start="from collections import defaultdict\ndef group(words):\n    "))
L("Endless chains", "itertools builds loops for you: chain, combinations, permutations, accumulate and more.",
  O("from itertools import combinations\nprint(len(list(combinations([1, 2, 3, 4], 2))))", "12", "8", "4", why="There are 6 different pairs when order doesn't matter."),
  O("from itertools import accumulate\nprint(list(accumulate([1, 2, 3])))", "[6]", "[1, 2, 3]", "[1, 2, 6]", why="It keeps a running total."),
  F("Return every pair of different items as a list of tuples.", "from itertools import combinations\ndef pairs(items):\n    return list(combinations(items, 2))", "pairs([1, 2, 3])", 'pairs("ab")', start="from itertools import combinations\ndef pairs(items):\n    "),
  F("Return every 2-digit code made from the letters in s, as strings. Letters may repeat.", 'from itertools import product\ndef codes(s):\n    return ["".join(p) for p in product(s, repeat=2)]', 'codes("ab")', 'codes("x")', start="from itertools import product\ndef codes(s):\n    "))
L("Pattern hunter", "A regex describes text: \\d is a digit, \\w a letter or digit, + means one or more.",
  O('import re\nprint(re.findall(r"\\d+", "a12b345"))', "['1', '2', '3', '4', '5']", "[12, 345]", "['a', 'b']", why="\\d+ takes each whole run of digits, as text."),
  Q("Which pattern matches exactly 10 digits and nothing else?", r"^\d{10}$", r"\d+10", r"\d{10,}", r"[10]\d", why="^ and $ tie the pattern to the start and the end."),
  F("Return the sum of every number found in the text s.", 'import re\ndef add(s):\n    return sum(int(n) for n in re.findall(r"\\d+", s))', 'add("3 keys, 12 bars")', 'add("none")', start="import re\ndef add(s):\n    ", need=["re."]),
  F("Replace every digit in s with # using re.sub.", 'import re\ndef mask(s):\n    return re.sub(r"\\d", "#", s)', 'mask("pin 4821")', 'mask("no")', start="import re\ndef mask(s):\n    ", need=["re.sub"]))

# ---- Block 6: classes
L("Blueprints", "A class is a plan. Calling it makes an object with its own data.",
  O("class Box:\n    pass\na = Box()\na.size = 3\nprint(a.size)", "Box", "None", "An error", why="You can attach data to an object with a dot."),
  O("class Box:\n    pass\nprint(Box() == Box())", "True", "None", "An error", why="Two separate objects are not equal unless the class says how to compare them."),
  F("Make a class Door with a method knock that returns Who is there?", 'class Door:\n    def knock(self):\n        return "Who is there?"', "Door().knock()", start="class Door:\n    "),
  F("Make a class Zombie with a class variable legs set to 2.", "class Zombie:\n    legs = 2", "Zombie.legs", "Zombie().legs", start="class Zombie:\n    "))
L("Born ready", "__init__ runs when an object is made. self is the object itself.",
  O("class Cat:\n    def __init__(self, name):\n        self.name = name\nprint(Cat(\"Tom\").name)", "name", "Cat", "None", why="__init__ stored Tom on the object."),
  Q("What is self?", "The object the method was called on", "The class", "A keyword for private data", "The parent class", why="Python passes the object in as the first argument."),
  F("Hero(name, hp) should store both values as attributes.", "class Hero:\n    def __init__(self, name, hp):\n        self.name = name\n        self.hp = hp", 'Hero("Neo", 5).name', 'Hero("Neo", 5).hp', start="class Hero:\n    "),
  F("Add a method hit(n) to Hero that lowers hp by n, but never below 0, and returns hp.", "class Hero:\n    def __init__(self, hp):\n        self.hp = hp\n\n    def hit(self, n):\n        self.hp = max(0, self.hp - n)\n        return self.hp", "Hero(10).hit(3)", "Hero(2).hit(5)", start="class Hero:\n    def __init__(self, hp):\n        self.hp = hp\n\n    def hit(self, n):\n        "))
L("Speak up", "__str__ decides what print() shows. __repr__ is the version for developers.",
  O("class A:\n    def __str__(self):\n        return \"key\"\nprint(A())", "<A object>", "A", "None", why="print() uses __str__."),
  O("class A:\n    def __repr__(self):\n        return \"A!\"\nprint([A()])", "[<A object>]", "A!", "[A]", why="Inside a list, Python shows each item's repr."),
  F('str(Card("Ace", 14)) should give Ace (14).', 'class Card:\n    def __init__(self, name, value):\n        self.name = name\n        self.value = value\n\n    def __str__(self):\n        return f"{self.name} ({self.value})"', 'str(Card("Ace", 14))', 'str(Card("Two", 2))', start="class Card:\n    def __init__(self, name, value):\n        self.name = name\n        self.value = value\n\n    "),
  F('repr(Point(1, 2)) should give Point(1, 2).', 'class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    def __repr__(self):\n        return f"Point({self.x}, {self.y})"', "repr(Point(1, 2))", "repr(Point(0, -3))", start="class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\n    "))
L("Shared secrets", "A class variable is shared by all objects. @classmethod gets the class; @staticmethod gets neither.",
  O("class A:\n    n = 0\n    def __init__(self):\n        A.n += 1\nA(); A(); A()\nprint(A.n)", "0", "1", "An error", why="Every new object adds 1 to the shared counter."),
  O("class A:\n    items = []\na, b = A(), A()\na.items.append(1)\nprint(b.items)", "[]", "None", "An error", why="The list belongs to the class, so both objects see it."),
  F("Give Temp a static method to_f(c) that returns c * 9 / 5 + 32.", "class Temp:\n    @staticmethod\n    def to_f(c):\n        return c * 9 / 5 + 32", "Temp.to_f(100)", "Temp().to_f(0)", start="class Temp:\n    ", need=["staticmethod"]),
  F('Give User a class method from_text(s). "Asha:20" makes a User with name Asha and age 20.', 'class User:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\n    @classmethod\n    def from_text(cls, s):\n        name, age = s.split(":")\n        return cls(name, int(age))', 'User.from_text("Asha:20").name', 'User.from_text("Asha:20").age', start="class User:\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age\n\n    ", need=["classmethod"]))
L("Family of guards", "class Dog(Animal) gets everything Animal has, and can replace any of it.",
  O("class A:\n    def hi(self):\n        return \"A\"\nclass B(A):\n    pass\nprint(B().hi())", "B", "None", "An error", why="B has no hi of its own, so it uses A's."),
  O("class A: pass\nclass B(A): pass\nprint(isinstance(B(), A), isinstance(A(), B))", "True True", "False True", "False False", why="Every B is an A, but an A is not a B."),
  F('Animal.speak returns "...". Make Dog a child of Animal whose speak returns Woof.', 'class Animal:\n    def speak(self):\n        return "..."\n\nclass Dog(Animal):\n    def speak(self):\n        return "Woof"', "Dog().speak()", "Animal().speak()", "issubclass(Dog, Animal)", start='class Animal:\n    def speak(self):\n        return "..."\n\n'),
  F("Return how many objects in items are instances of cls or its children.", "def count(items, cls):\n    return sum(1 for x in items if isinstance(x, cls))", 'count([1, "a", 2.5, True], int)', 'count([], str)', need=["isinstance"]))
L("Call the parent", "super() reaches the parent's version, so you can add to it instead of copying it.",
  O("class A:\n    def go(self):\n        return \"a\"\nclass B(A):\n    def go(self):\n        return super().go() + \"b\"\nprint(B().go())", "a", "b", "ba", why="super().go() gives a, and then b is added."),
  O("class A: pass\nclass B(A): pass\nclass C(B): pass\nprint([k.__name__ for k in C.__mro__][:3])", "['A', 'B', 'C']", "['C', 'A', 'B']", "['C']", why="Python searches the class itself, then its parents in order."),
  F("Boss extends Zombie. Its __init__(hp, armor) must call super() for hp and also store armor.", "class Zombie:\n    def __init__(self, hp):\n        self.hp = hp\n\nclass Boss(Zombie):\n    def __init__(self, hp, armor):\n        super().__init__(hp)\n        self.armor = armor", "Boss(50, 9).hp", "Boss(50, 9).armor", start="class Zombie:\n    def __init__(self, hp):\n        self.hp = hp\n\nclass Boss(Zombie):\n    ", need=["super()"]),
  F("Every shape has an area() method. Return the total area of the list shapes.", "def total(shapes):\n    return sum(s.area() for s in shapes)", "total([type('S', (), {'area': lambda self: 4})(), type('R', (), {'area': lambda self: 6})()])", "total([])"))
L("Private wing", "A leading underscore means private. @property makes a method look like an attribute.",
  O("class A:\n    @property\n    def size(self):\n        return 5\nprint(A().size)", "5()", "<property>", "An error", why="A property is read without brackets."),
  Q("What does the name _pin tell other programmers?", "It is internal, please don't touch it", "It can't be read at all", "It is a constant", "It is encrypted", why="Python doesn't block access. The underscore is a promise."),
  F("Give Circle a property called area that returns 3 * r * r.", "class Circle:\n    def __init__(self, r):\n        self.r = r\n\n    @property\n    def area(self):\n        return 3 * self.r * self.r", "Circle(2).area", "Circle(0).area", start="class Circle:\n    def __init__(self, r):\n        self.r = r\n\n    ", need=["property"]),
  F("Bank has a balance property that starts at 0, and deposit(n) that raises ValueError if n is not above 0.", "class Bank:\n    def __init__(self):\n        self._balance = 0\n\n    @property\n    def balance(self):\n        return self._balance\n\n    def deposit(self, n):\n        if n <= 0:\n            raise ValueError()\n        self._balance += n", "(lambda b: (b.deposit(50), b.balance)[1])(Bank())", "caught(lambda: Bank().deposit(-1))", start="class Bank:\n    def __init__(self):\n        self._balance = 0\n\n    "))
L("Magic methods", "Special methods give your objects operators: __add__ for +, __len__ for len(), __eq__ for ==.",
  O("class V:\n    def __init__(self, x):\n        self.x = x\n    def __add__(self, o):\n        return V(self.x + o.x)\nprint((V(2) + V(3)).x)", "23", "2", "An error", why="+ calls __add__, which builds a new V."),
  Q("Which method lets you write obj[0]?", "__getitem__", "__index__", "__call__", "__get__", why="Square brackets call __getitem__."),
  F("Make two Coin objects equal when their value is equal.", "class Coin:\n    def __init__(self, value):\n        self.value = value\n\n    def __eq__(self, other):\n        return self.value == other.value", "Coin(5) == Coin(5)", "Coin(5) == Coin(1)", start="class Coin:\n    def __init__(self, value):\n        self.value = value\n\n    "),
  F("Make len(team) work, and team[i] return the member at i.", "class Team:\n    def __init__(self, members):\n        self.members = members\n\n    def __len__(self):\n        return len(self.members)\n\n    def __getitem__(self, i):\n        return self.members[i]", 'len(Team(["A", "B"]))', 'Team(["A", "B"])[1]', start="class Team:\n    def __init__(self, members):\n        self.members = members\n\n    "))
L("Quick records", "@dataclass writes __init__, __repr__ and __eq__ for you.",
  O("from dataclasses import dataclass\n@dataclass\nclass P:\n    x: int\n    y: int = 0\nprint(P(3))", "P(3)", "P(x=3)", "(3, 0)", why="The dataclass repr shows every field, including defaults."),
  Q("How do you give a dataclass field an empty list as default?", "field(default_factory=list)", "= []", "= list", "= None[]", why="A shared list is unsafe, so dataclasses ask for a factory."),
  F("Make a dataclass Item with name (str) and price (int, default 10).", "from dataclasses import dataclass\n\n@dataclass\nclass Item:\n    name: str\n    price: int = 10", 'Item("key")', 'Item("map", 5) == Item("map", 5)', start="from dataclasses import dataclass\n\n"),
  F("Make a frozen dataclass Pos with x and y, both int, so it can't be changed.", "from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Pos:\n    x: int\n    y: int", "Pos(1, 2)", "caught(lambda: setattr(Pos(1, 2), 'x', 9))", start="from dataclasses import dataclass\n\n", need=["frozen"]))
L("Rules of the prison", "An abstract class lists methods its children must write. An Enum is a fixed set of names.",
  O("from enum import Enum\nclass C(Enum):\n    RED = 1\nprint(C.RED.name, C.RED.value)", "C.RED 1", "red 1", "1 RED", why="Every member has a name and a value."),
  Q("What happens when you create an object of a class with an unfinished @abstractmethod?", "TypeError", "It works", "It returns None", "NameError", why="Python refuses until every abstract method is written."),
  F("Make an Enum called State with OPEN = 1 and SHUT = 0.", "from enum import Enum\n\nclass State(Enum):\n    OPEN = 1\n    SHUT = 0", "State.OPEN.value", "State(0).name", "len(State)", start="from enum import Enum\n\n"),
  F("Make an abstract class Shape with an abstract method area, and Square(s) that implements it.", "from abc import ABC, abstractmethod\n\nclass Shape(ABC):\n    @abstractmethod\n    def area(self):\n        pass\n\nclass Square(Shape):\n    def __init__(self, s):\n        self.s = s\n\n    def area(self):\n        return self.s * self.s", "Square(4).area()", "caught(lambda: Shape())", start="from abc import ABC, abstractmethod\n\n"))
