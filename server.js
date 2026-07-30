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
                    /* Wymuszenie na poziomie przeglądarki konkretnej dużej rozdzielczości */
                    html {
                        width: 1920px;
                        height: 250px;
                    }
                    body {
                        width: 1920px;
                        height: 250px;
                        margin: 0;
                        padding: 20px;
                        background: transparent;
                        overflow: hidden;
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        color: white;
                        display: flex;
                        align-items: center;
                        justify-content: flex-start;
                        box-sizing: border-box;
                    }
                    .container {
                        width: 1200px;
                        background: rgba(0, 0, 0, 0.85);
                        padding: 30px;
                        border-radius: 20px;
                        box-shadow: 0 8px 30px rgba(0,0,0,0.7);
                        border: 3px solid rgba(255,255,255,0.2);
                        box-sizing: border-box;
                    }
                    .header {
                        display: flex;
                        justify-content: space-between;
                        font-size: 32px;
                        font-weight: bold;
                        margin-bottom: 15px;
                        text-shadow: 2px 2px 4px black;
                    }
                    .progress-bar-bg {
                        width: 100%;
                        height: 45px;
                        background: rgba(255, 255, 255, 0.2);
                        border-radius: 22px;
                        overflow: hidden;
                        position: relative;
                    }
                    .progress-bar-fill {
                        height: 100%;
                        width: 0%;
                        background: linear-gradient(90deg, #fe2c55, #25f4ee);
                        border-radius: 22px;
                        transition: width 0.3s ease-out;
                    }
                    .stats {
                        text-align: right;
                        font-size: 26px;
                        margin-top: 12px;
                        color: #ddd;
                        font-weight: bold;
                        text-shadow: 1px 1px 3px black;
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
