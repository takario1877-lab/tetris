const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const nextCanvas = document.getElementById('next');
const nextContext = nextCanvas.getContext('2d');
const scoreElement = document.getElementById('score');
const startButton = document.getElementById('start-button');

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 20;
const NEXT_COLS = 4;
const NEXT_ROWS = 4;

const COLORS = [
    null,
    '#00f0ff', // I (Cyan)
    '#f0ff00', // O (Yellow)
    '#a000f0', // T (Purple)
    '#0070ff', // L (Blue)
    '#f0f0f0', // J (White)
    '#00ff00', // S (Green)
    '#ff0000'  // Z (Red)
];

const PIECES = [
    [], // 0
    [[1, 1, 1, 1]], // I
    [[2, 2], [2, 2]], // O
    [[0, 3, 0], [3, 3, 3]], // T
    [[0, 0, 4], [4, 4, 4]], // L
    [[5, 0, 0], [5, 5, 5]], // J
    [[0, 6, 6], [6, 6, 0]], // S
    [[7, 7, 0], [0, 7, 7]]  // Z
];

let board = createBoard(ROWS, COLS);
let nextBoard = createBoard(NEXT_ROWS, NEXT_COLS);
let piece;
let nextPiece;
let score = 0;
let gameOver = false;
let gameInterval;

function createBoard(rows, cols) {
    return Array.from({ length: rows }, () => Array(cols).fill(0));
}

function draw() {
    // Draw main board
    board.forEach((row, y) => {
        row.forEach((value, x) => {
            drawBlock(context, x, y, value);
        });
    });

    // Draw piece
    if (piece) {
        piece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value > 0) {
                    drawBlock(context, piece.x + x, piece.y + y, value);
                }
            });
        });
    }
}

function drawNext() {
    // Clear next board
    nextContext.fillStyle = '#000';
    nextContext.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
    
    // Draw next piece
    if (nextPiece) {
        const xOffset = (NEXT_COLS - nextPiece.shape[0].length) / 2;
        const yOffset = (NEXT_ROWS - nextPiece.shape.length) / 2;
        nextPiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value > 0) {
                    drawBlock(nextContext, xOffset + x, yOffset + y, value, BLOCK_SIZE);
                }
            });
        });
    }
}

function drawBlock(ctx, x, y, value, blockSize = BLOCK_SIZE) {
    ctx.fillStyle = COLORS[value] || '#000';
    ctx.fillRect(x * blockSize, y * blockSize, blockSize, blockSize);
    ctx.strokeStyle = '#0a0a1f';
    ctx.strokeRect(x * blockSize, y * blockSize, blockSize, blockSize);
}

function newPiece() {
    const rand = Math.floor(Math.random() * (PIECES.length - 1)) + 1;
    return {
        shape: PIECES[rand],
        color: COLORS[rand],
        x: Math.floor(COLS / 2) - Math.floor(PIECES[rand][0].length / 2),
        y: 0
    };
}

function isValidMove(matrix, offsetX, offsetY) {
    for (let y = 0; y < matrix.length; y++) {
        for (let x = 0; x < matrix[y].length; x++) {
            if (matrix[y][x] !== 0) {
                let newX = offsetX + x;
                let newY = offsetY + y;
                if (newX < 0 || newX >= COLS || newY >= ROWS || (board[newY] && board[newY][newX] !== 0)) {
                    return false;
                }
            }
        }
    }
    return true;
}

function rotate(matrix) {
    // Transpose the matrix
    const transposed = matrix[0].map((_, colIndex) => matrix.map(row => row[colIndex]));
    // Reverse each row to get the clockwise rotation
    return transposed.map(row => row.reverse());
}

function merge(piece) {
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                board[piece.y + y][piece.x + x] = value;
            }
        });
    });
}

function clearLines() {
    let linesCleared = 0;
    outer: for (let y = ROWS - 1; y >= 0; y--) {
        for (let x = 0; x < COLS; x++) {
            if (board[y][x] === 0) {
                continue outer;
            }
        }

        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        linesCleared++;
        y++; // Re-check the same row index
    }
    
    if (linesCleared > 0) {
        score += linesCleared * 10;
        scoreElement.innerText = score;
    }
}

function drop() {
    if (!isValidMove(piece.shape, piece.x, piece.y + 1)) {
        merge(piece);
        clearLines();
        piece = nextPiece;
        nextPiece = newPiece();
        drawNext();
        if (!isValidMove(piece.shape, piece.x, piece.y)) {
            // Game Over
            clearInterval(gameInterval);
            gameOver = true;
            alert("ゲームオーバー！スコア: " + score);
        }
    } else {
        piece.y++;
    }
    draw();
}

function gameLoop() {
    if (!gameOver) {
        drop();
    }
}

function startGame() {
    board = createBoard(ROWS, COLS);
    score = 0;
    scoreElement.innerText = score;
    gameOver = false;
    piece = newPiece();
    nextPiece = newPiece();
    draw();
    drawNext();
    
    if(gameInterval) clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, 1000);
}

document.addEventListener('keydown', event => {
    if(gameOver) return;

    if (event.code === 'Space') {
        event.preventDefault(); // Stop page from scrolling
        while (isValidMove(piece.shape, piece.x, piece.y + 1)) {
            piece.y++;
        }
        drop();
    } else if (event.key === 'ArrowLeft') {
        if (isValidMove(piece.shape, piece.x - 1, piece.y)) {
            piece.x--;
        }
    } else if (event.key === 'ArrowRight') {
        if (isValidMove(piece.shape, piece.x + 1, piece.y)) {
            piece.x++;
        }
    } else if (event.key === 'ArrowDown') {
        drop();
    } else if (event.key === 'ArrowUp') {
        const rotated = rotate(piece.shape);
        if (isValidMove(rotated, piece.x, piece.y)) {
            piece.shape = rotated;
        }
    }
    draw();
});

startButton.addEventListener('click', startGame);

// Initial draw
draw();
drawNext();
