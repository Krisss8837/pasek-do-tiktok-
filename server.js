const { WebcastPushConnection } = require('./node_modules/tiktok-live-connector');
const http = require('http');
const { Server } = require('socket.io');

const tiktokUsername = "krisss8837";
const TARGET_LIKES = 1000000; 

const server = http.createServer((req, res) => {
    if (req.url === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
            <!DOCTYPE html>
            <html lang="pl">
            <head>
                <meta charset="UTF-8">
                <style>
                    html, body {
                        width: 100vw;
                        height: 100vh;
                        margin: 0;
                        padding: 0;
                        background: transparent;
                        overflow: hidden;
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        color: white;
                        display: flex;
                        align-items: flex-start;
                        justify-content: flex-start;
                    }
                    .container {
                        width: 650px; /* Zwiększona szerokość paska */
                        background: rgba(0, 0, 0, 0.85);
                        padding: 20px;
                        border-radius: 16px;
                        box-shadow: 0 6px 20px rgba(0,0,0,0.6);
                        border: 2px solid rgba(255,255,255,0.15);
                        margin: 10px;
                    }
                    .header {
                        display: flex;
                        justify-content: space-between;
                        font-size: 20px; /* Większa czcionka */
                        font-weight: bold;
                        margin-bottom: 10px;
                        text-shadow: 1px 1px 3px black;
                    }
                    .progress-bar-bg {
                        width: 100%;
                        height: 32px; /* Grubszy pasek postępu */
                        background: rgba(255, 255, 255, 0.2);
                        border-radius: 16px;
                        overflow: hidden;
                        position: relative;
                    }
                    .progress-bar-fill {
                        height: 100%;
                        width: 0%;
                        background: linear-gradient(90deg, #fe2c55, #25f4ee);
                        border-radius: 16px;
                        transition: width 0.3s ease-out;
                    }
                    .stats {
                        text-align: right;
                        font-size: 16px; /* Większe statysty */
                        margin-top: 8px;
                        color: #ddd;
                        font-weight: 600;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <span>Cel polubień:</span>
                        <span id="percentage">0.00%</span>
                    </div>
                    <div class="progress-bar-bg">
                        <div id="fill" class="progress-bar-fill"></div>
                    </div>
                    <div class="stats">
                        <span id="current">0</span> / <span id="target">1,000,000</span>
                    </div>
                </div>

                <script src="/socket.io/socket.io.js"></script>
                <script>
                    const socket = io();
                    const fill = document.getElementById('fill');
                    const percentageEl = document.getElementById('percentage');
                    const currentEl = document.getElementById('current');
                    const targetEl = document.getElementById('target');
                    
                    targetEl.innerText = ${TARGET_LIKES}.toLocaleString('pl-PL');

                    socket.on('updateStats', (data) => {
                        currentEl.innerText = data.likes.toLocaleString('pl-PL');
                        percentageEl.innerText = data.percentage + '%';
                        fill.style.width = data.percentage + '%';
                    });
                </script>
            </body>
            </html>
        `);
    }
});

const io = new Server(server);
let totalLikes = 0;

const tiktokTv = new WebcastPushConnection(tiktokUsername);

tiktokTv.connect().then(state => {
    console.log(`[SUKCES] Połączono z live użytkownika: ${state.roomInfo.owner.uniqueId}`);
}).catch(err => {
    console.error('[BŁĄD] Nie udało się połączyć:', err.message);
});

tiktokTv.on('like', data => {
    totalLikes += data.likeCount;
    
    let percentage = (totalLikes / TARGET_LIKES) * 100;
    if (percentage > 100) percentage = 100;

    io.emit('updateStats', {
        likes: totalLikes,
        percentage: percentage.toFixed(2)
    });
});

server.listen(3000, () => {
    console.log('Serwer działa! Otwórz TikTok Live Studio.');
});
