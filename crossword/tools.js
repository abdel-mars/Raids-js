function parse(puzzle) {
    if (typeof puzzle !== 'string' || puzzle === '') return null;
    const trimed = puzzle.trim();

    if (!/^[012.\n]+$/.test(trimed)) return null;
    const rows = trimed.split("\n");
    let res = [];

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        let cells = [];
        let j = 0;
        while (row.length > j) {
            cells.push(row[j])
            j++;
        }
        res.push(cells)
    }
    return res;
}

function nBwords(Grid) {
    let nb = 0;
    for (let r = 0; r < Grid.length; r++) {
        for (let c = 0; c < Grid[0].length; c++) {
            if (Grid[r][c] === '1') nb += 1;
            else if (Grid[r][c] === '2') nb += 2;
        }
    }
    return nb;
}

function finD(Grid) {
    const res = [];
    const rows = Grid.length;
    const cols = Grid[0].length;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const cell = Grid[r][c];
            if (cell !== '1' && cell !== '2') continue;

            const is2 = cell === '2';
            let checkAcross = false;

            if ((c === 0 || Grid[r][c-1] === '.') &&
                (c + 1 < cols && Grid[r][c+1] !== '.')) {
                    let len = 1;
                    let cc = c + 1;
                    while(cc < cols && Grid[r][cc] !== '.') {
                        len++;
                        cc++;
                    }
                    res.push({row: r, col: c, dir: 'across', length: len});
                    checkAcross = true;
            }

            if ((r === 0 || Grid[r-1][c] === '.') &&
                (r + 1 < rows && Grid[r+1][c] !== '.')) {
                    if (is2 || !checkAcross) {
                        let len = 1;
                        let rr = r + 1;
                        while(rr < rows && Grid[rr][c] !== '.') {
                            len++;
                            rr++;
                        }
                        res.push({row: r, col: c, dir: 'down', length: len});
                    }
            }
        }
    }
    return res;
}

function allZero(Grid) {
    for (let r = 0; r < Grid.length; r++) {
        for (let c = 0; c < Grid[0].length; c++) {
            if (Grid[r][c] >= '1' && Grid[r][c] <= '2') {
                Grid[r][c] = '0';
            }
        }
    }
}

function deepCopie(Grid) {
    return Grid.map(row => [...row])
}

function fits(Grid, word, slot) {
    const {row, col, dir, length} = slot;

    if (word.length !== length) return false;

    for (let i = 0; i < length; i++) {
        const r = dir === 'across' ? row : row + i;
        const c = dir === 'across' ? col + i : col;
        const cell = Grid[r][c];

        if (cell !== '0' && cell !== word[i]) return false;
    }
    return true;
}

function putWord(Grid, word, slot) {
    const {row, col, dir, length} = slot;
    const rememberMe = [];

    for (let i = 0; i < length; i++) {
        const r = dir === 'across' ? row : row + i;
        const c = dir === 'across' ? col + i : col;

        if (Grid[r][c] === '0') {
            Grid[r][c] = word[i];
            rememberMe.push([r, c]);
        }
    }
    return rememberMe;
}

function deleteIt(Grid, rememberMe) {
    for (let i = 0; i < rememberMe.length; i++) {
        const [r, c] = rememberMe[i];
        Grid[r][c] = '0';
    }
}

function backtrack(Grid, slots, words, used, index, soloutions) {
    if (index === slots.length) {
        soloutions.push(deepCopie(Grid));
        return;
    }
    if (soloutions.length > 1) return;
    const slot = slots[index];

    for (let i = 0; i < words.length; i++) {
        if (used[i]) continue;

        const word = words[i];
        
        if (fits(Grid, word, slot)) {
            const rememberMe = putWord(Grid, word, slot);
            used[i] = true;

            backtrack(Grid, slots, words, used, index+1, soloutions);

            used[i]=false;
            deleteIt(Grid, rememberMe);
        }
    }
}

module.exports = {
    parse,
    nBwords,
    finD,
    allZero,
    backtrack,
    deleteIt,

};
