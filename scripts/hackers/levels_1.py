from dsl import *

# ---- Block 1: first commands
L("Wake the terminal", "print() shows text on the screen. Text goes inside quotes.",
  O('print("Hello")', '"Hello"', "print", "Hello()", why="print() shows the text without the quotes."),
  Q("Which line prints the word Python?", 'print("Python")', "print(Python)", 'Print("Python")', 'echo "Python"', why="Lowercase print, with the text in quotes."),
  P("Print exactly: Hello World", 'print("Hello World")'),
  P("Print Open on the first line and Door on the second.", 'print("Open")\nprint("Door")'))
L("Name your loot", "A variable is a name for a value: key = 7. Use the name later without quotes.",
  O('key = 7\nprint(key)', "key", "= 7", '"7"', why="Without quotes, Python looks up the value stored in key."),
  Q("Which is a valid variable name?", "guard_1", "1guard", "guard-1", "class", why="Names can't start with a digit, contain a dash, or be a reserved word."),
  P("Make a variable called name with the value Neo, then print it.", 'name = "Neo"\nprint(name)', need=["name"]),
  P("Set a to 4 and b to 6. Print a + b.", 'a = 4\nb = 6\nprint(a + b)', need=["a + b|a+b"]))
L("Hidden notes", "Python ignores everything after #. Use \\n inside a string to start a new line.",
  O('# print("A")\nprint("B")', "A", "A\nB", "# B", why="The first line is a comment, so it never runs."),
  O('print("run\\nfast")', "run\\nfast", "runfast", "run fast", why="\\n is one character that means new line."),
  P('Print this, including the quotes: He said "run"', "print('He said \"run\"')"),
  P("Use one print() and \\n to show Up, then Down on the next line.", 'print("Up\\nDown")', need=["\\n"]))
L("Count the bricks", "Python follows maths order: brackets, then * and /, then + and -.",
  O("print(2 + 3 * 4)", "20", "24", "14.0", why="3 * 4 runs first, then 2 is added."),
  O("print(10 / 2)", "5", "2", "0", why="/ always gives a decimal number, so the answer is 5.0."),
  P("A wall has 12 rows of 8 bricks. Print the total using *.", "print(12 * 8)", need=["*"]),
  P("Print the average of 10, 20 and 60. Use brackets.", "print((10 + 20 + 60) / 3)", need=["(", "/"]))
L("Leftover power", "// divides and drops the decimal. % gives the remainder. ** is power.",
  O("print(17 // 5, 17 % 5)", "3.4 2", "2 3", "3 0", why="5 fits into 17 three times, with 2 left over."),
  O("print(2 ** 5)", "10", "25", "7", why="2 multiplied by itself 5 times is 32."),
  P("Print the last digit of 7349 using %.", "print(7349 % 10)", need=["%"]),
  P("130 minutes is how many full hours and minutes? Print them with a space between, using // and %.", "print(130 // 60, 130 % 60)", need=["//", "%"]))
L("Shape shifter", "int(), float() and str() change a value from one type to another.",
  O('print("5" + "5")', "10", "5 5", "An error", why="Both are text, so + joins them."),
  O("print(int(7.9))", "8", "7.9", "7.0", why="int() cuts off the decimal part. It does not round."),
  P('code = "40"\nAdd 2 to it as a number and print the result.', 'code = "40"\nprint(int(code) + 2)', need=["int("], start='code = "40"\n'),
  P("Print the type of 3.14 using type().", "print(type(3.14))", need=["type("]))
L("Listen for signals", "input() reads what the user types. It always gives back text.",
  Q("The user types 5. What type is x?", "str", "int", "float", "bool", why="input() always returns text, even for digits.", code="x = input()"),
  Q("Which line reads a whole number?", "n = int(input())", "n = input(int)", "n = int.input()", "n = input() + 0", why="Read the text first, then convert it with int()."),
  P("Read a name with input() and print Hi and the name. The guard types: Zoya", 'name = input()\nprint("Hi", name)', need=["input("], stdin=["Zoya"]),
  P("Read two whole numbers, one per line, and print their sum. They will be 30 and 12.", "a = int(input())\nb = int(input())\nprint(a + b)", need=["input("], stdin=["30", "12"]))
L("Fill the blanks", "An f-string puts values into text: f\"Cell {n}\".",
  O('n = 3\nprint(f"Cell {n + 1}")', "Cell {n + 1}", "Cell 3", "Cell 31", why="Python works out whatever is inside the braces."),
  O('print(f"{3.14159:.2f}")', "3.14159", "3.1", "3.142", why=":.2f keeps two digits after the decimal point."),
  P('hero = "Ravi" and level = 8 are ready. Print: Ravi is on level 8', 'hero = "Ravi"\nlevel = 8\nprint(f"{hero} is on level {level}")', need=["{"], start='hero = "Ravi"\nlevel = 8\n'),
  P("price = 49.5. Use an f-string to print it with 2 decimals: 49.50", 'price = 49.5\nprint(f"{price:.2f}")', need=["{"], start="price = 49.5\n"))
L("True or false", "Comparisons give True or False. == checks equality; = stores a value.",
  O("print(5 == 5.0)", "False", "5", "An error", why="They are different types but equal in value."),
  O("print(3 != 3)", "True", "3", "0", why="!= means not equal. 3 is equal to 3."),
  P("age = 20. Print whether age is at least 18.", "age = 20\nprint(age >= 18)", need=[">="], start="age = 20\n"),
  P('Print whether "cat" and "Cat" are equal.', 'print("cat" == "Cat")', need=["=="]))
L("First gate", "Mix it all: variables, maths, conversion and f-strings.",
  O('a = 5\na = a + 3\na *= 2\nprint(a)', "8", "11", "13", why="a becomes 8, then doubles to 16."),
  O("x, y = 1, 2\nx, y = y, x\nprint(x, y)", "1 2", "2 2", "1 1", why="Python can swap two variables in one line."),
  P("c = 25 is a temperature in Celsius. Print it in Fahrenheit: c * 9 / 5 + 32", "c = 25\nprint(c * 9 / 5 + 32)", start="c = 25\n", need=["c"]),
  P('Three apples cost 15 each. Print: Total: 45. Work out the total in the f-string.', 'print(f"Total: {3 * 15}")', need=["{"]))

# ---- Block 2: decisions and loops
L("The guard asks", "if runs its indented block only when the condition is True.",
  O("x = 3\nif x > 5:\n    print(\"A\")\nprint(\"B\")", "A", "A\nB", "Nothing", why="The condition is False, so only the line outside the if runs."),
  Q("What is wrong with this code?", "The print line is not indented", "if needs brackets", "x has no value", "Nothing is wrong", why="The block under an if must be indented.", code='x = 1\nif x:\nprint("go")'),
  P('power = 9. If power is more than 5, print Unlock', 'power = 9\nif power > 5:\n    print("Unlock")', need=["if"], start="power = 9\n"),
  F("Return the word hot if t is above 35. Otherwise return ok.", 'def check(t):\n    if t > 35:\n        return "hot"\n    return "ok"', "check(40)", "check(35)", "check(10)"))
L("Pick a tunnel", "elif checks another condition. else runs when nothing matched.",
  O("n = 15\nif n > 10:\n    print(\"big\")\nelif n > 5:\n    print(\"mid\")\nelse:\n    print(\"low\")", "mid", "big\nmid", "low", why="Only the first matching branch runs."),
  Q("How many branches of an if / elif / else can run?", "Exactly one", "All that are True", "At least two", "None", why="Python stops at the first True condition, or uses else."),
  F("Return even or odd for the number n.", 'def kind(n):\n    if n % 2 == 0:\n        return "even"\n    else:\n        return "odd"', "kind(4)", "kind(7)", "kind(0)"),
  F("Return A for 90 or more, B for 75 or more, otherwise C.", 'def grade(m):\n    if m >= 90:\n        return "A"\n    elif m >= 75:\n        return "B"\n    return "C"', "grade(95)", "grade(75)", "grade(40)"))
L("Double lock", "and needs both. or needs one. not flips the answer.",
  O("print(True and not False)", "False", "None", "An error", why="not False is True, and True and True is True."),
  O('print(0 or "key")', "0", "True", "False", why="or gives the first truthy value. 0 counts as false."),
  F("Return True only if n is between 10 and 20, including both.", "def inside(n):\n    return n >= 10 and n <= 20", "inside(10)", "inside(21)", "inside(15)"),
  F("Entry is allowed if the person has a key or is the boss. Return True or False.", "def enter(key, boss):\n    return key or boss", "enter(False, True)", "enter(False, False)", "enter(True, False)"))
L("Keep digging", "while repeats its block as long as the condition stays True.",
  O("n = 3\nwhile n > 0:\n    print(n, end=\" \")\n    n -= 1", "3 2 1 0", "1 2 3", "3 3 3", why="It stops as soon as n becomes 0."),
  Q("What happens here?", "It loops forever", "It prints once", "It prints nothing", "It gives an error", why="n never changes, so the condition is always True.", code="n = 1\nwhile n > 0:\n    print(n)"),
  P("Use while to print 1 to 5, one number per line.", "n = 1\nwhile n <= 5:\n    print(n)\n    n += 1", need=["while"]),
  F("Count how many times n can be halved with // until it reaches 0.", "def halves(n):\n    count = 0\n    while n > 0:\n        n = n // 2\n        count += 1\n    return count", "halves(8)", "halves(1)", "halves(0)", need=["while"]))
L("Patrol route", "for i in range(n) runs n times, with i going from 0 to n - 1.",
  O("for i in range(2, 8, 2):\n    print(i, end=\" \")", "2 4 6 8", "2 3 4 5 6 7", "0 2 4 6", why="Start at 2, step by 2, stop before 8."),
  O("print(len(range(5, 10)))", "10", "6", "4", why="5, 6, 7, 8, 9 is five numbers."),
  P("Use a for loop to print 0 to 4, one per line.", "for i in range(5):\n    print(i)", need=["for", "range"]),
  F("Return the sum of all numbers from 1 to n. Use a loop.", "def total(n):\n    s = 0\n    for i in range(1, n + 1):\n        s += i\n    return s", "total(5)", "total(1)", "total(100)"))
L("Read the wall", "A for loop can walk through text one letter at a time.",
  O('for c in "abc":\n    print(c, end="-")', "abc-", "a-b-c", "-a-b-c", why="end adds a dash after every letter, including the last."),
  O('n = 0\nfor c in "banana":\n    if c == "a":\n        n += 1\nprint(n)', "2", "6", "1", why="The letter a appears three times."),
  F("Count the vowels (a e i o u) in the lowercase word w.", 'def vowels(w):\n    n = 0\n    for c in w:\n        if c in "aeiou":\n            n += 1\n    return n', 'vowels("python")', 'vowels("education")', 'vowels("")'),
  F("Return the word backwards. Build it letter by letter in a loop.", 'def back(w):\n    out = ""\n    for c in w:\n        out = c + out\n    return out', 'back("jail")', 'back("a")', need=["for"]))
L("Break out", "break leaves the loop. continue skips to the next round.",
  O("for i in range(5):\n    if i == 3:\n        break\n    print(i, end=\" \")", "0 1 2 3", "0 1 2 4", "1 2 3", why="The loop stops the moment i is 3, before printing."),
  O("for i in range(4):\n    if i == 1:\n        continue\n    print(i, end=\" \")", "0 1 2 3", "0", "2 3", why="continue skips printing only for 1."),
  F("Return the first number in the list that is above 50. Return None if there isn't one.", "def first_big(nums):\n    for n in nums:\n        if n > 50:\n            return n\n    return None", "first_big([10, 60, 70])", "first_big([1, 2])"),
  P("Print 1 to 6 on separate lines but skip 4, using continue.", "for i in range(1, 7):\n    if i == 4:\n        continue\n    print(i)", need=["continue"]))
L("Loops in loops", "The inner loop finishes completely for every step of the outer loop.",
  O("n = 0\nfor a in range(3):\n    for b in range(4):\n        n += 1\nprint(n)", "7", "4", "9", why="3 outer rounds times 4 inner rounds is 12."),
  O('for r in range(1, 4):\n    print("#" * r)', "###\n###\n###", "#\n#\n#", "###\n##\n#", why="The text is repeated r times on each line."),
  P("Print a wall of 3 rows. Each row is 5 # signs.", 'for r in range(3):\n    print("#" * 5)', need=["for"]),
  F("Return a list of all products a * b for a in 1 to n and b in 1 to n, in order.", "def table(n):\n    out = []\n    for a in range(1, n + 1):\n        for b in range(1, n + 1):\n            out.append(a * b)\n    return out", "table(2)", "table(3)", "table(1)"))
L("Match the code", "match compares one value with several patterns. case _ catches the rest.",
  O('cmd = "up"\nmatch cmd:\n    case "down":\n        print(1)\n    case "up":\n        print(2)\n    case _:\n        print(3)', "1", "3", "2\n3", why="Only the matching case runs."),
  Q("What does case _ mean?", "Anything not matched above", "An empty string", "A private case", "A syntax error", why="The underscore matches every value."),
  F('Use match. Return stop for red, go for green, and wait for anything else.', 'def light(c):\n    match c:\n        case "red":\n            return "stop"\n        case "green":\n            return "go"\n        case _:\n            return "wait"', 'light("red")', 'light("green")', 'light("blue")', need=["match"]),
  F("Use match on the tuple p. Return origin for (0, 0), otherwise return x + y.", 'def spot(p):\n    match p:\n        case (0, 0):\n            return "origin"\n        case (x, y):\n            return x + y', "spot((0, 0))", "spot((3, 4))", need=["match"]))
L("FizzBuzz gate", "Real problems mix loops with conditions. Check the special case first.",
  Q("In FizzBuzz, why check 15 before 3 and 5?", "15 matches both, so it must be caught first", "15 is the largest", "Python sorts conditions", "It doesn't matter", why="If 3 is checked first, 15 would only give Fizz."),
  O("for n in range(20, 0, -7):\n    print(n, end=\" \")", "20 13 6 -1", "20 14 7", "13 6", why="It counts down by 7 and stops before 0."),
  F("Return FizzBuzz if n divides by 3 and 5, Fizz for 3, Buzz for 5, otherwise n.", 'def fizz(n):\n    if n % 15 == 0:\n        return "FizzBuzz"\n    if n % 3 == 0:\n        return "Fizz"\n    if n % 5 == 0:\n        return "Buzz"\n    return n', "fizz(15)", "fizz(9)", "fizz(10)", "fizz(7)"),
  F("Return True if n is a prime number.", "def prime(n):\n    if n < 2:\n        return False\n    for i in range(2, n):\n        if n % i == 0:\n            return False\n    return True", "prime(7)", "prime(9)", "prime(1)", "prime(2)"))

# ---- Block 3: text and collections
L("Letter by number", "Indexes start at 0. Negative indexes count from the end.",
  O('w = "stone"\nprint(w[1], w[-1])', "s e", "t n", "s n", why="Index 1 is the second letter and -1 is the last."),
  Q("What happens here?", "IndexError", "It prints c", "It prints nothing", "It prints None", why="The last valid index is 2.", code='w = "abc"\nprint(w[3])'),
  F("Return the first and last letters of w joined together.", "def ends(w):\n    return w[0] + w[-1]", 'ends("guard")', 'ends("ab")'),
  F("Return the middle letter of w. Its length is always odd.", "def middle(w):\n    return w[len(w) // 2]", 'middle("abc")', 'middle("stone")'))
L("Cut the bars", "s[a:b] takes from a up to, but not including, b. s[::-1] reverses.",
  O('print("prison"[1:4])', "pris", "riso", "pri", why="It takes indexes 1, 2 and 3."),
  O('print("abcdef"[::2])', "bdf", "ab", "abcdef", why="A step of 2 takes every second letter."),
  F("Return the last three letters of w.", "def tail(w):\n    return w[-3:]", 'tail("hacker")', 'tail("abc")'),
  F("Return True if w reads the same backwards.", "def pal(w):\n    return w == w[::-1]", 'pal("level")', 'pal("jail")', 'pal("")'))
L("Text tools", "upper(), strip(), replace() and find() return a new string. The old one stays the same.",
  O('s = "key"\ns.upper()\nprint(s)', "KEY", "Key", "None", why="Strings never change. The new text was thrown away."),
  O('print("  go ".strip() + "!")', "  go !", "go !", "  go!", why="strip() removes the spaces at both ends."),
  F("Remove spaces from both ends of s and make it lowercase.", "def clean(s):\n    return s.strip().lower()", 'clean("  HeLLo ")', 'clean("OK")'),
  F("Hide a password: return a string of * with the same length as s.", 'def hide(s):\n    return "*" * len(s)', 'hide("secret")', 'hide("")'))
L("Split the message", "split() turns text into a list. join() turns a list into text.",
  O('print("a,b,c".split(","))', "a b c", "('a', 'b', 'c')", "['a,b,c']", why="split() always returns a list."),
  O('print("-".join(["x", "y"]))', "-x-y", "x-y-", "xy", why="The dash goes only between the items."),
  F("Return how many words are in the sentence s.", "def words(s):\n    return len(s.split())", 'words("run to the door")', 'words("")', 'words("hi")'),
  F('Return the initials of a name in capitals. For "asha rao" return AR.', 'def initials(name):\n    out = ""\n    for part in name.split():\n        out += part[0].upper()\n    return out', 'initials("asha rao")', 'initials("ravi")'))
L("Your backpack", "A list keeps items in order: bag = [1, 2]. You can change items by index.",
  O("bag = [5, 6, 7]\nbag[1] = 9\nprint(bag)", "[5, 6, 7]", "[9, 6, 7]", "[5, 9, 6, 7]", why="Index 1 is the second item."),
  O("print(3 in [1, 2, 3])", "False", "2", "3", why="in checks whether an item is there."),
  F("Return the biggest number in nums without using max().", "def biggest(nums):\n    best = nums[0]\n    for n in nums:\n        if n > best:\n            best = n\n    return best", "biggest([3, 9, 2])", "biggest([-5, -1])"),
  F("Return the average of the list nums.", "def avg(nums):\n    return sum(nums) / len(nums)", "avg([2, 4, 6])", "avg([5])"))
L("Pack and drop", "append adds to the end, insert adds at a place, pop removes and returns, remove deletes by value.",
  O("a = [1, 2, 3]\nx = a.pop()\nprint(x, a)", "1 [2, 3]", "3 [1, 2, 3]", "None [1, 2]", why="pop() takes the last item off the list."),
  O("a = [3, 1, 2]\nb = a.sort()\nprint(b)", "[1, 2, 3]", "[3, 1, 2]", "An error", why="sort() changes the list itself and returns None."),
  F("Add x to the end of items and return the list.", "def add(items, x):\n    items.append(x)\n    return items", "add([1], 2)", 'add([], "key")'),
  F("Return a new list with only the even numbers from nums.", "def evens(nums):\n    out = []\n    for n in nums:\n        if n % 2 == 0:\n            out.append(n)\n    return out", "evens([1, 2, 3, 4])", "evens([1])"))
L("Copy or clone", "b = a points to the same list. a[:] or a.copy() makes a real copy.",
  O("a = [1]\nb = a\nb.append(2)\nprint(a)", "[1]", "[2]", "An error", why="Both names point to one list."),
  O("a = [1, 2, 3, 4]\nprint(a[1:-1])", "[1, 2, 3]", "[2, 3, 4]", "[1, 4]", why="It drops the first and the last item."),
  F("Return a reversed copy of nums. Do not change nums itself.", "def flip(nums):\n    return nums[::-1]", "flip([1, 2, 3])", "(lambda a: (flip(a), a))([1, 2])"),
  F("Move the first item of nums to the end and return the new list.", "def rotate(nums):\n    return nums[1:] + nums[:1]", "rotate([1, 2, 3])", "rotate([])"))
L("Sealed box", "A tuple is like a list that can't be changed. You can unpack it into names.",
  O("a, *b = (1, 2, 3)\nprint(b)", "(2, 3)", "2", "3", why="The star collects the rest into a list."),
  Q("What happens here?", "TypeError", "t becomes (9, 2)", "t becomes [9, 2]", "Nothing", why="Tuples can't be changed after they are made.", code="t = (1, 2)\nt[0] = 9"),
  F("Return the smallest and the largest of nums as a tuple.", "def low_high(nums):\n    return min(nums), max(nums)", "low_high([4, 1, 9])", "low_high([2])"),
  F("p and q are (x, y) points. Return their sum as a tuple.", "def add(p, q):\n    return (p[0] + q[0], p[1] + q[1])", "add((1, 2), (3, 4))", "add((0, 0), (5, -5))"))
L("No duplicates", "A set keeps each value once. Use & for common items, | for all, - for difference.",
  O("print(len({1, 2, 2, 3, 3}))", "5", "2", "6", why="Duplicates are dropped, leaving 1, 2 and 3."),
  O("print({1, 2} & {2, 3})", "{1, 2, 3}", "{1}", "{1, 3}", why="& keeps what is in both sets."),
  F("Return True if nums contains any duplicate.", "def dup(nums):\n    return len(set(nums)) != len(nums)", "dup([1, 2, 1])", "dup([1, 2])", "dup([])"),
  F("Return a sorted list of the values found in both a and b.", "def common(a, b):\n    return sorted(set(a) & set(b))", "common([1, 2, 3], [3, 2, 9])", "common([1], [2])"))
L("Key and value", "A dict maps keys to values. get() returns None, or your default, if the key is missing.",
  O('d = {"a": 1}\nprint(d.get("b", 0))', "None", "1", "KeyError", why="b is missing, so get() returns the default 0."),
  O('d = {"x": 1, "y": 2}\nfor k in d:\n    print(k, end=" ")', "1 2", "x 1 y 2", "('x', 1) ('y', 2)", why="Looping over a dict gives its keys."),
  F("Count each letter of w. Return a dict of letter to count.", "def count(w):\n    d = {}\n    for c in w:\n        d[c] = d.get(c, 0) + 1\n    return d", 'count("aab")', 'count("")'),
  F("prices is a dict and cart is a list of names. Return the total price.", "def bill(prices, cart):\n    total = 0\n    for name in cart:\n        total += prices[name]\n    return total", 'bill({"pen": 5, "book": 40}, ["pen", "book", "pen"])', 'bill({}, [])'))
