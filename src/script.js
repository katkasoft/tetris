const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');
const blockSize = 30;
let isBlockFlying = false;
let isGameOver = false;
const rows = 20;
const cols = 10;
const board = Array.from({ length: rows }, () => Array(cols).fill(0));
let score = 0;
const SHAPES = [
    [[0, 0], [0, 1], [1, 0], [1, 1]], // O
    [[0, 0], [0, 1], [0, 2], [0, 3]], // I
    [[0, 1], [1, 0], [1, 1], [1, 2]], // T
    [[0, 0], [1, 0], [1, 1], [1, 2]], // L
    [[0, 2], [1, 0], [1, 1], [1, 2]], // J
    [[0, 1], [0, 2], [1, 0], [1, 1]], // S
    [[0, 0], [0, 1], [1, 1], [1, 2]], // Z
];

function generateBlock() {
    if (isGameOver) return;
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const startX = 4;
    const startY = 0;
    let canPlace = shape.every(cell => {
        const y = startY + cell[0];
        const x = startX + cell[1];
        return board[y][x] === 0;
    });
    if (!canPlace) {
        isGameOver = true;
        alert(`GAME OVER. Score: ${score}`);
        location.reload();
        return;
    }
    shape.forEach(cell => {
        board[startY + cell[0]][startX + cell[1]] = 2;
    });
    isBlockFlying = true;
}

function shiftRowDown(rowIndex) {
    for (let y = rowIndex; y > 0; y--) {
        board[y] = [...board[y - 1]];
    }
    board[0] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
}

function checkAndClearLines() {
    for (let y = board.length - 1; y >= 0; y--) {
        if (board[y].every(cell => cell === 1)) {
            shiftRowDown(y);
            y++; 
            score++;
        }
    }
}

function goDown() {
    let canMove = true;
    const activeBlocks = [];
    for (let y = 0; y < 20; y++) {
        for (let x = 0; x < 10; x++) {
            if (board[y][x] === 2) {
                activeBlocks.push({x, y});
                if (y + 1 >= 20 || board[y + 1][x] === 1) {
                    canMove = false;
                }
            }
        }
    }
    if (canMove) {
        activeBlocks.reverse().forEach(b => board[b.y][b.x] = 0);
        activeBlocks.forEach(b => board[b.y + 1][b.x] = 2);
    } else {
        activeBlocks.forEach(b => board[b.y][b.x] = 1);
        isBlockFlying = false;
        checkAndClearLines(); 
    }
}

function shiftX(add) {
    const activeBlocks = [];
    let canMove = true;
    for (let y = 0; y < 20; y++) {
        for (let x = 0; x < 10; x++) {
            if (board[y][x] === 2) {
                activeBlocks.push({x, y});
                const nextX = x + add;
                if (nextX < 0 || nextX > 9 || board[y][nextX] === 1) {
                    canMove = false;
                }
            }
        }
    }
    if (canMove) {
        activeBlocks.forEach(b => board[b.y][b.x] = 0);
        activeBlocks.forEach(b => board[b.y][b.x + add] = 2);
    }
}

function rotate() {
    const activeBlocks = [];
    for (let y = 0; y < 20; y++) {
        for (let x = 0; x < 10; x++) {
            if (board[y][x] === 2) activeBlocks.push({x, y});
        }
    }
    if (activeBlocks.length === 0) return;
    const centerX = activeBlocks[0].x;
    const centerY = activeBlocks[0].y;
    const newPositions = activeBlocks.map(b => {
        return {
            x: centerX - (b.y - centerY),
            y: centerY + (b.x - centerX)
        };
    });
    const canRotate = newPositions.every(p => 
        p.x >= 0 && p.x < 10 && p.y >= 0 && p.y < 20 && board[p.y][p.x] !== 1
    );
    if (canRotate) {
        activeBlocks.forEach(b => board[b.y][b.x] = 0);
        newPositions.forEach(p => board[p.y][p.x] = 2);
    }
}

function drawBoard() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    board.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value > 0) {
                context.fillStyle = 'red';
                context.fillRect(x * blockSize, y * blockSize, blockSize, blockSize);
                context.strokeRect(x * blockSize, y * blockSize, blockSize, blockSize);
            }
        });
    });
}

function gameLoop() {
    if (!isBlockFlying) generateBlock();
    goDown();
    drawBoard();
}

document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') shiftX(-1);
    if (event.key === 'ArrowRight') shiftX(1);
    if (event.key === 'ArrowDown') goDown();
    if (event.key === 'ArrowUp') rotate();
    if (event.key === " ") {
        for (let i = 0; i < 20; i++) {
            goDown();
        }
    }
    drawBoard();
});

setInterval(gameLoop, 500);