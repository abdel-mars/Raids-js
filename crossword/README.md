# Crossword Solver

A backtracking-based crossword puzzle solver built in JavaScript.  
It takes an input puzzle (in encoded string form) and a list of words, and fills the puzzle **only if** there is exactly one valid solution. If not, it returns `'Error'`.

---

## Problem Overview

- The crossword grid is provided as a **string**, where:
  - Numbers:
    - `1` → one word starts here
    - `2` → two words start here (across and down)
  - `.` → cell is blocked and never filled
  - `0` → an open, fillable cell (used internally after parsing)

- A list of **words** is provided and must be used to completely and uniquely fill the grid.

### Constraints:
- If there’s **no solution**, or **multiple valid solutions**, or the input is malformed → print `"Error"`
- Words must be:
  - **Unique**
  - **All used once**
  - **Exactly match** the number of slots in the grid

---

## File Structure
crosswordSolver/
├── crosswordSolver.js # Main solver function and entry point
├── tools.js # All helper logic (parsing, placing, backtracking)
├── test.js # Automated test runner
└── README.md # Project description

## How To Run

node crosswordSolver.js
