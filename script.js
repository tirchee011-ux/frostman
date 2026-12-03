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

    links.forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('open');
            navLinks.classList.remove('open');
            document.body.classList.remove('menu-open');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

window.addEventListener('scroll', () => {
    if (navWrap) navWrap.classList.toggle('scrolled', window.scrollY > 30);
});

const sections = document.querySelectorAll('.section[id]');
const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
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
    { question: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Mercury'], answer: 'Mars' },
    { question: 'What is the largest ocean on Earth?', options: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], answer: 'Pacific' },
    { question: 'Which language runs in a web browser?', options: ['Python', 'JavaScript', 'C++', 'Java'], answer: 'JavaScript' },
    { question: 'How many continents are usually recognized?', options: ['5', '6', '7', '8'], answer: '7' },
    { question: 'What is the capital of Nigeria?', options: ['Lagos', 'Abuja', 'Kano', 'Ibadan'], answer: 'Abuja' }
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

        quizFeedback.textContent = isCorrect ? 'Correct!' : `Not quite. The answer is ${item.answer}.`;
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

const chessBoardElement = document.getElementById('chess-board');
const chessStatus = document.getElementById('chess-status');
const chessReset = document.getElementById('chess-reset');
const chessSymbols = {
    wp: '♙', wn: '♘', wb: '♗', wr: '♖', wq: '♕', wk: '♔',
    bp: '♟', bn: '♞', bb: '♝', br: '♜', bq: '♛', bk: '♚'
};
let chessGame = null;
let selectedSquare = null;
let computerThinking = false;

function updateChessStatus() {
    if (!chessStatus || !chessGame) return;
    if (chessGame.isCheckmate()) {
        chessStatus.textContent = chessGame.turn() === 'w' ? 'Checkmate! The computer wins.' : 'Checkmate! You win.';
    } else if (chessGame.isDraw()) {
        chessStatus.textContent = 'The game is a draw.';
    } else if (chessGame.isCheck()) {
        chessStatus.textContent = chessGame.turn() === 'w' ? 'Your king is in check!' : 'The computer is in check.';
    } else {
        chessStatus.textContent = computerThinking ? 'Computer is thinking...' : 'Your move (White).';
    }
}

function renderChessBoard(lastMove = null) {
    if (!chessBoardElement || !chessGame) return;
    chessBoardElement.innerHTML = '';
    const board = chessGame.board();

    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const squareName = `${String.fromCharCode(97 + col)}${8 - row}`;
            const square = document.createElement('button');
            square.type = 'button';
            square.className = `chess-square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
            square.dataset.square = squareName;
            square.setAttribute('role', 'gridcell');
            square.setAttribute('aria-label', squareName);

            if (selectedSquare === squareName) square.classList.add('selected');
            if (lastMove && (lastMove.from === squareName || lastMove.to === squareName)) square.classList.add('last-move');

            const piece = board[row][col];
            if (piece) {
                square.textContent = chessSymbols[piece.color + piece.type];
                square.setAttribute('aria-label', `${piece.color === 'w' ? 'White' : 'Black'} ${piece.type} on ${squareName}`);
            }

            square.addEventListener('click', () => handleChessSquareClick(squareName));
            chessBoardElement.appendChild(square);
        }
    }
}

function handleChessSquareClick(squareName) {
    if (!chessGame || computerThinking || chessGame.isGameOver() || chessGame.turn() !== 'w') return;

    const piece = chessGame.get(squareName);

    if (selectedSquare) {
        try {
            const move = chessGame.move({ from: selectedSquare, to: squareName, promotion: 'q' });
            if (move) {
                selectedSquare = null;
                renderChessBoard(move);
                updateChessStatus();
                if (!chessGame.isGameOver()) {
                    computerThinking = true;
                    updateChessStatus();
                    window.setTimeout(makeComputerMove, 450);
                }
                return;
            }
        } catch (error) {
            selectedSquare = null;
        }
    }

    if (piece && piece.color === 'w') {
        selectedSquare = squareName;
        renderChessBoard();
    } else {
        selectedSquare = null;
        renderChessBoard();
    }
}

function makeComputerMove() {
    if (!chessGame || chessGame.isGameOver()) {
        computerThinking = false;
        updateChessStatus();
        return;
    }

    const moves = chessGame.moves({ verbose: true });
    if (!moves.length) {
        computerThinking = false;
        updateChessStatus();
        return;
    }

    const captureMoves = moves.filter(move => move.captured);
    const checkMoves = moves.filter(move => move.san.includes('+'));
    const pool = checkMoves.length ? checkMoves : (captureMoves.length ? captureMoves : moves);
    const move = pool[Math.floor(Math.random() * pool.length)];
    const result = chessGame.move(move);
    computerThinking = false;
    renderChessBoard(result);
    updateChessStatus();
}

function resetChessGame() {
    if (typeof Chess !== 'undefined') {
        chessGame = new Chess();
        selectedSquare = null;
        computerThinking = false;
        renderChessBoard();
        updateChessStatus();
    } else if (chessStatus) {
        chessStatus.textContent = 'Chess library could not load. Please refresh the page.';
    }
}

if (chessBoardElement) {
    resetChessGame();
    if (chessReset) chessReset.addEventListener('click', resetChessGame);
}
