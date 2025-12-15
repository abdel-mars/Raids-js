const { parse, nBwords, finD, allZero, backtrack, } = require('./tools.js');

function crosswordSolver(puzzle, words) {
    if (typeof puzzle !== 'string' || !Array.isArray(words)) {
        console.log("Error");
        return;
    }
    const Grid = parse(puzzle);
    if (!Grid || Grid.length === 0 || words.length === 0) {
        console.log('Error');
        return;
    }
    const nbOfWords = nBwords(Grid);
    if (nbOfWords !== words.length) {
        console.log('Error');
        return;

    }
    const unique = new Set(words);
    if (unique.size !== words.length) {
        console.log('Error');
        return;
    }
    const slots = finD(Grid);
    if (slots.length !== words.length) {
        console.log('Error');
        return;
    } 

    const used = Array(words.length).fill(false);
    const soloutions = [];

    allZero(Grid);
    backtrack(Grid, slots, words, used, 0, soloutions);
    if (soloutions.length === 1) {
        const GridRes = soloutions[0];
        const res = GridRes.map(row => row.join("")).join('\n');
        console.log(res);
   } else {
        console.log('Error')
        return;
    }
}

const puzzle = `2001\n0..0\n1000\n0..0`
const words = ['casa', 'alan', 'ciao', 'anta']
crosswordSolver(puzzle, words)

module.exports = { crosswordSolver };