const navWrap = document.querySelector('.nav-wrap');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const links = [...document.querySelectorAll('.nav-link')];

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        const isOpen = menuToggle.classList.toggle('open');
        navLinks.classList.toggle('open', isOpen);
        document.body.classList.toggle('menu-open', isOpen);
        menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    links.forEach(link => link.addEventListener('click', () => {
        menuToggle.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.classList.remove('menu-open');
        menuToggle.setAttribute('aria-expanded', 'false');
    }));
}
window.addEventListener('scroll', () => {
    if (navWrap) navWrap.classList.toggle('scrolled', window.scrollY > 30);
});

const sections = document.querySelectorAll('.section[id]');
const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    });
}, { rootMargin: '-35% 0px -55%', threshold: 0 });
sections.forEach(section => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

const form = document.getElementById('contactForm');
const formStatus = document.querySelector('.form-status');
if (form && formStatus) {
    form.addEventListener('submit', event => {
        event.preventDefault();
        const name = new FormData(form).get('name').trim();
        formStatus.textContent = `Thank you, ${name}! Your message is ready to send.`;
        form.reset();
    });
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const clockTime = document.getElementById('clock-time');
const clockDate = document.getElementById('clock-date');
function updateClock() {
    const now = new Date();
    if (clockTime) {
        clockTime.textContent = new Intl.DateTimeFormat(undefined, {
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        }).format(now);
    }
    if (clockDate) {
        clockDate.textContent = new Intl.DateTimeFormat(undefined, {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        }).format(now);
    }
}
updateClock();
setInterval(updateClock, 1000);

const quizQuestions = [
    {
        question: 'In eukaryotic DNA replication, which enzyme lays down the short RNA primers needed by DNA polymerases?',
        options: ['DNA ligase', 'Primase', 'Topoisomerase I', 'Telomerase'],
        answer: 'Primase',
        explanation: 'Primase synthesizes short RNA primers that provide a free 3′-OH group for DNA polymerase to extend.'
    },
    {
        question: 'Which quantum number determines the shape of an atomic orbital?',
        options: ['Principal quantum number (n)', 'Azimuthal quantum number (ℓ)', 'Magnetic quantum number (mℓ)', 'Spin quantum number (ms)'],
        answer: 'Azimuthal quantum number (ℓ)',
        explanation: 'The azimuthal, or angular-momentum, quantum number ℓ determines an orbital’s subshell and shape (s, p, d, or f).'
    },
    {
        question: 'A population is in Hardy–Weinberg equilibrium with allele frequencies p = 0.7 and q = 0.3. What fraction is expected to be heterozygous?',
        options: ['0.09', '0.21', '0.42', '0.49'],
        answer: '0.42',
        explanation: 'The heterozygote frequency is 2pq: 2 × 0.7 × 0.3 = 0.42, or 42%.'
    },
    {
        question: 'For a spontaneous process in an isolated system, what must happen to the system’s total entropy?',
        options: ['It must decrease', 'It must remain exactly constant', 'It must increase', 'It must equal zero'],
        answer: 'It must increase',
        explanation: 'The second law of thermodynamics says the total entropy of an isolated system increases for a spontaneous irreversible process; it stays constant in the ideal reversible limit.'
    },
    {
        question: 'What condition maintains a stable main-sequence star against gravitational collapse?',
        options: ['Radiation pressure exactly cancels magnetic fields', 'Outward pressure balances inward gravitational force', 'Nuclear fusion stops gravitational attraction', 'The star has no net energy flow'],
        answer: 'Outward pressure balances inward gravitational force',
        explanation: 'A main-sequence star is approximately in hydrostatic equilibrium: the inward pull of gravity is balanced by the outward pressure of its hot interior.'
    }
];

let quizIndex = 0;
let quizScore = 0;
let quizSelected = null;

const quizQuestion = document.getElementById('quiz-question');
const quizOptions = document.getElementById('quiz-options');
const quizProgress = document.getElementById('quiz-progress');
const quizFeedback = document.getElementById('quiz-feedback');
const quizSubmit = document.getElementById('quiz-submit');
const quizNext = document.getElementById('quiz-next');
const quizRestart = document.getElementById('quiz-restart');

function renderQuizQuestion() {
    const item = quizQuestions[quizIndex];
    quizSelected = null;
    quizQuestion.textContent = item.question;
    quizProgress.textContent = `Question ${quizIndex + 1} of ${quizQuestions.length}`;
    quizFeedback.textContent = '';
    quizSubmit.hidden = false;
    quizSubmit.disabled = true;
    quizNext.hidden = true;
    quizRestart.hidden = true;
    quizOptions.innerHTML = '';

    item.options.forEach(option => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'quiz-option';
        button.textContent = option;
        button.addEventListener('click', () => {
            quizOptions.querySelectorAll('.quiz-option').forEach(optionButton => optionButton.classList.remove('selected'));
            button.classList.add('selected');
            quizSelected = option;
            quizSubmit.disabled = false;
        });
        quizOptions.appendChild(button);
    });
}

if (quizSubmit) {
    quizSubmit.addEventListener('click', () => {
        if (!quizSelected) return;
        const item = quizQuestions[quizIndex];
        const isCorrect = quizSelected === item.answer;
        if (isCorrect) quizScore++;

        quizOptions.querySelectorAll('.quiz-option').forEach(button => {
            button.disabled = true;
            if (button.textContent === item.answer) button.classList.add('correct');
            if (button.textContent === quizSelected && !isCorrect) button.classList.add('incorrect');
        });

        quizFeedback.textContent = `${isCorrect ? 'Correct!' : `Not quite. The answer is ${item.answer}.`} ${item.explanation}`;
        quizSubmit.hidden = true;

        if (quizIndex < quizQuestions.length - 1) {
            quizNext.hidden = false;
        } else {
            quizProgress.textContent = `Final score: ${quizScore} of ${quizQuestions.length}`;
            quizRestart.hidden = false;
        }
    });
}

if (quizNext) {
    quizNext.addEventListener('click', () => {
        quizIndex++;
        renderQuizQuestion();
    });
}

if (quizRestart) {
    quizRestart.addEventListener('click', () => {
        quizIndex = 0;
        quizScore = 0;
        renderQuizQuestion();
    });
}

if (quizQuestion) renderQuizQuestion();
<article class="game-panel reveal" aria-labelledby="ttt-title">
    <h3 id="ttt-title">Tic-Tac-Toe</h3>
    <p class="game-description">Play against the computer or challenge a friend.</p>

    <div class="ttt-mode-row">
        <label for="ttt-mode">Game mode</label>
        <select id="ttt-mode">
            <option value="computer">Player vs Computer</option>
            <option value="player">Player vs Player</option>
        </select>
    </div>

    <div class="ttt-scoreboard" aria-label="Tic-Tac-Toe scoreboard">
        <div class="ttt-score">
            <span class="ttt-score-label" id="ttt-x-label">You (X)</span>
            <span class="ttt-score-value" id="ttt-x-score">0</span>
        </div>
        <div class="ttt-score">
            <span class="ttt-score-label">Draws</span>
            <span class="ttt-score-value" id="ttt-draw-score">0</span>
        </div>
        <div class="ttt-score">
            <span class="ttt-score-label" id="ttt-o-label">Computer (O)</span>
            <span class="ttt-score-value" id="ttt-o-score">0</span>
        </div>
    </div>

    <p class="game-status" id="ttt-status" aria-live="polite">Your turn — X</p>
    <div class="ttt-board" id="ttt-board" role="group" aria-label="Tic-Tac-Toe board"></div>

    <div class="game-actions">
        <button class="game-button" id="ttt-restart" type="button">Restart round</button>
        <button class="game-button" id="ttt-reset-scores" type="button">Reset scores</button>
    </div>
</article>
const chessSymbols = {
    wr: '♖', wn: '♘', wb: '♗', wq: '♕', wk: '♔', wp: '♙',
    br: '♜', bn: '♞', bb: '♝', bq: '♛', bk: '♚', bp: '♟'
};
let chessBoard, chessTurn, chessSelected, chessEnPassant;
const chessBoardElement = document.getElementById('chess-board');
const chessStatus = document.getElementById('chess-status');
const chessReset = document.getElementById('chess-reset');

function startChessGame() {
    chessBoard = [
        ['br','bn','bb','bq','bk','bb','bn','br'],
        ['bp','bp','bp','bp','bp','bp','bp','bp'],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['','','','','','','',''],
        ['wp','wp','wp','wp','wp','wp','wp','wp'],
        ['wr','wn','wb','wq','wk','wb','wn','wr']
    ];
    chessTurn = 'w';
    chessSelected = null;
    chessEnPassant = null;
    renderChessBoard();
}

function chessColor(piece) { return piece ? piece[0] : ''; }
function chessType(piece) { return piece ? piece[1] : ''; }
function chessClone() { return chessBoard.map(row => row.slice()); }
function chessInBounds(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }

function findChessKing(testBoard, side) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (testBoard[r][c] === side + 'k') return [r, c];
        }
    }
    return null;
}

function chessAttacked(testBoard, r, c, bySide) {
    for (let rr = 0; rr < 8; rr++) {
        for (let cc = 0; cc < 8; cc++) {
            const piece = testBoard[rr][cc];
            if (chessColor(piece) !== bySide) continue;
            const t = chessType(piece);
            const dr = r - rr;
            const dc = c - cc;
            const ar = Math.abs(dr);
            const ac = Math.abs(dc);

            if (t === 'p') {
                const dir = bySide === 'w' ? -1 : 1;
                if (dr === dir && ac === 1) return true;
            } else if (t === 'n') {
                if ((ar === 2 && ac === 1) || (ar === 1 && ac === 2)) return true;
            } else if (t === 'k') {
                if (Math.max(ar, ac) === 1) return true;
            } else if (t === 'b' || t === 'r' || t === 'q') {
                const diagonal = ar === ac;
                const straight = dr === 0 || dc === 0;
                if (!((t === 'b' && diagonal) || (t === 'r' && straight) || (t === 'q' && (diagonal || straight)))) continue;
                const sr = Math.sign(dr);
                const sc = Math.sign(dc);
                let y = rr + sr;
                let x = cc + sc;
                let clear = true;
                while (y !== r || x !== c) {
                    if (testBoard[y][x]) { clear = false; break; }
                    y += sr;
                    x += sc;
                }
                if (clear) return true;
            }
        }
    }
    return false;
}

function chessInCheck(testBoard, side) {
    const king = findChessKing(testBoard, side);
    return king ? chessAttacked(testBoard, king[0], king[1], side === 'w' ? 'b' : 'w') : true;
}

function chessPseudoMoves(r, c, testBoard = chessBoard) {
    const piece = testBoard[r][c];
    if (!piece) return [];
    const side = chessColor(piece);
    const t = chessType(piece);
    const moves = [];
    const add = (rr, cc, extra = {}) => {
        if (!chessInBounds(rr, cc)) return;
        const target = testBoard[rr][cc];
        if (!target || chessColor(target) !== side) moves.push({ r: rr, c: cc, ...extra });
    };

    if (t === 'p') {
        const dir = side === 'w' ? -1 : 1;
        if (chessInBounds(r + dir, c) && !testBoard[r + dir][c]) {
            add(r + dir, c);
            const start = side === 'w' ? 6 : 1;
            if (r === start && !testBoard[r + 2 * dir][c]) add(r + 2 * dir, c, { double: true });
        }
        for (const dc of [-1, 1]) {
            const rr = r + dir;
            const cc = c + dc;
            if (!chessInBounds(rr, cc)) continue;
            if (testBoard[rr][cc] && chessColor(testBoard[rr][cc]) !== side) add(rr, cc);
            if (chessEnPassant && chessEnPassant.r === rr && chessEnPassant.c === cc) add(rr, cc, { enPassant: true });
        }
    } else if (t === 'n') {
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) add(r + dr, c + dc);
    } else if (t === 'b' || t === 'r' || t === 'q') {
        const dirs = [];
        if (t === 'b' || t === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
        if (t === 'r' || t === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
        for (const [dr, dc] of dirs) {
            let rr = r + dr;
            let cc = c + dc;
            while (chessInBounds(rr, cc)) {
                if (!testBoard[rr][cc]) add(rr, cc);
                else { if (chessColor(testBoard[rr][cc]) !== side) add(rr, cc); break; }
                rr += dr;
                cc += dc;
            }
        }
    } else if (t === 'k') {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr || dc) add(r + dr, c + dc);
            }
        }
    }
    return moves;
}

function chessLegalMoves(r, c) {
    const side = chessColor(chessBoard[r][c]);
    return chessPseudoMoves(r, c).filter(move => {
        const test = chessClone();
        const piece = test[r][c];
        test[move.r][move.c] = piece;
        test[r][c] = '';
        if (move.enPassant) test[r][move.c] = '';
        return !chessInCheck(test, side);
    });
}

function chessHasAnyLegalMove(side) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (chessColor(chessBoard[r][c]) === side && chessLegalMoves(r, c).length) return true;
        }
    }
    return false;
}

function makeChessMove(fromR, fromC, move) {
    const piece = chessBoard[fromR][fromC];
    chessBoard[move.r][move.c] = piece;
    chessBoard[fromR][fromC] = '';
    if (move.enPassant) chessBoard[fromR][move.c] = '';
    if (chessType(piece) === 'p' && (move.r === 0 || move.r === 7)) chessBoard[move.r][move.c] = chessColor(piece) + 'q';
    chessEnPassant = move.double ? { r: (fromR + move.r) / 2, c: fromC } : null;
    chessTurn = chessTurn === 'w' ? 'b' : 'w';
    chessSelected = null;
    renderChessBoard();
}

function renderChessBoard() {
    if (!chessBoardElement) return;
    chessBoardElement.innerHTML = '';
    let valid = [];
    if (chessSelected) valid = chessLegalMoves(chessSelected.r, chessSelected.c);

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const square = document.createElement('button');
            square.type = 'button';
            square.className = 'chess-square ' + ((r + c) % 2 ? 'dark' : 'light');
            square.setAttribute('role', 'gridcell');
            square.setAttribute('aria-label', `Square ${r + 1}, ${c + 1}`);
            if (chessSelected && chessSelected.r === r && chessSelected.c === c) square.classList.add('selected');
            const move = valid.find(item => item.r === r && item.c === c);
            if (move) square.classList.add(chessBoard[r][c] ? 'capture' : 'valid');
            if (chessBoard[r][c]) square.textContent = chessSymbols[chessBoard[r][c]];
            square.addEventListener('click', () => clickChessSquare(r, c));
            chessBoardElement.appendChild(square);
        }
    }

    const checked = chessInCheck(chessBoard, chessTurn);
    const movesExist = chessHasAnyLegalMove(chessTurn);
    let text = (chessTurn === 'w' ? 'White' : 'Black') + ' to move';
    if (!movesExist) text = checked ? 'Checkmate — ' + (chessTurn === 'w' ? 'Black' : 'White') + ' wins' : 'Stalemate';
    else if (checked) text = (chessTurn === 'w' ? 'White' : 'Black') + ' is in check';
    if (chessStatus) chessStatus.textContent = text;
}

function clickChessSquare(r, c) {
    const piece = chessBoard[r][c];
    if (chessSelected) {
        const move = chessLegalMoves(chessSelected.r, chessSelected.c).find(item => item.r === r && item.c === c);
        if (move) {
            makeChessMove(chessSelected.r, chessSelected.c, move);
            return;
        }
    }
    if (piece && chessColor(piece) === chessTurn) chessSelected = { r, c };
    else chessSelected = null;
    renderChessBoard();
}

if (chessReset) chessReset.onclick = startChessGame;
if (chessBoardElement) startChessGame();
