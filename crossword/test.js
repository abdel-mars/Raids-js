const { crosswordSolver } = require('./crosswordSolver');

const RESET = "\x1b[0m";
const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const CYAN = "\x1b[36m";
const BOLD = "\x1b[1m";

const testCases = [
  {
    name: "Basic valid puzzle",
    puzzle: `2001\n0..0\n1000\n0..0`,
    words: ['casa', 'alan', 'ciao', 'anta'],
    expected: `casa\ni..l\nanta\no..n`
  },
  {
    name: "Large summer puzzle",
    puzzle: `...1...........\n..1000001000...\n...0....0......\n.1......0...1..\n.0....100000000\n100000..0...0..\n.0.....1001000.\n.0.1....0.0....\n.10000000.0....\n.0.0......0....\n.0.0.....100...\n...0......0....\n..........0....`,
    words: ['sun','sunglasses','suncream','swimming','bikini','beach','icecream','tan','deckchair','sand','seaside','sandals'],
    expected: `...s...........\n..sunglasses...\n...n....u......\n.s......n...s..\n.w....deckchair\nbikini..r...n..\n.m.....seaside.\n.m.b....a.a....\n.icecream.n....\n.n.a......d....\n.g.c.....tan...\n...h......l....\n..........s....`
  },
  {
    name: "Summer puzzle reversed",
    puzzle: `...1...........\n..1000001000...\n...0....0......\n.1......0...1..\n.0....100000000\n100000..0...0..\n.0.....1001000.\n.0.1....0.0....\n.10000000.0....\n.0.0......0....\n.0.0.....100...\n...0......0....\n..........0....`,
    words: ['sandals','seaside','sand','deckchair','tan','icecream','beach','bikini','swimming','suncream','sunglasses','sun'],
    expected: `...s...........\n..sunglasses...\n...n....u......\n.s......n...s..\n.w....deckchair\nbikini..r...n..\n.m.....seaside.\n.m.b....a.a....\n.icecream.n....\n.n.a......d....\n.g.c.....tan...\n...h......l....\n..........s....`
  },
  {
    name: "Grocery puzzle",
    puzzle: `..1.1..1...\n10000..1000\n..0.0..0...\n..1000000..\n..0.0..0...\n1000..10000\n..0.1..0...\n....0..0...\n..100000...\n....0..0...\n....0......`,
    words: ['popcorn','fruit','flour','chicken','eggs','vegetables','pasta','pork','steak','cheese'],
    expected: `..p.f..v...\nflour..eggs\n..p.u..g...\n..chicken..\n..o.t..t...\npork..pasta\n..n.s..b...\n....t..l...\n..cheese...\n....a..s...\n....k......`
  },
  {
    name: "Mismatch word count",
    puzzle: `2001\n0..0\n2000\n0..0`,
    words: ['casa', 'alan', 'ciao', 'anta'],
    expected: `Error`
  },
  {
    name: "Invalid digit 3 in puzzle",
    puzzle: `0001\n0..0\n3000\n0..0`,
    words: ['casa', 'alan', 'ciao', 'anta'],
    expected: `Error`
  },
  {
    name: "Duplicate words",
    puzzle: `2001\n0..0\n1000\n0..0`,
    words: ['casa', 'casa', 'ciao', 'anta'],
    expected: `Error`
  },
  {
    name: "Empty puzzle",
    puzzle: ``,
    words: ['casa', 'alan', 'ciao', 'anta'],
    expected: `Error`
  },
  {
    name: "Multiple solutions (invalid)",
    puzzle: `2000\n0...\n0...\n0...`,
    words: ['abba', 'assa'],
    expected: `Error`
  },
  {
    name: "No valid solution",
    puzzle: `2001\n0..0\n1000\n0..0`,
    words: ['aaab', 'aaac', 'aaad', 'aaae'],
    expected: `Error`
  }
];

function captureOutput(fn) {
  const originalLog = console.log;
  let output = '';
  console.log = (...args) => {
    output += args.join(' ') + '\n';
  };
  try {
    fn();
  } finally {
    console.log = originalLog;
  }
  return output.trim();
}

let passedCount = 0;

testCases.forEach(({ name, puzzle, words, expected }, i) => {
  const output = captureOutput(() => crosswordSolver(puzzle, words));
  const passed = output === expected;

  if (passed) passedCount++;

  console.log(`${CYAN}\n${BOLD}Test ${i + 1}: ${name}${RESET}`);
  console.log(`${BOLD}Input Puzzle:${RESET}\n${puzzle}`);
  console.log(`${BOLD}Input Words:${RESET} [${words.join(', ')}]`);
  console.log(`${BOLD}Expected Output:${RESET}\n${expected}`);
  console.log(`${BOLD}Actual Output:${RESET}\n${output}`);
  console.log(`${passed ? GREEN + 'Passed' : RED + 'Failed'}${RESET}`);
});

console.log(`\n${BOLD}${GREEN}Passed ${passedCount}/${testCases.length} tests.${RESET}`);