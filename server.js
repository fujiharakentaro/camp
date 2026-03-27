const http = require('http');

const html = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>じゃんけんゲーム</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }

    @keyframes rainbow-bg {
      0%   { background-position: 0% 50%; }
      50%  { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }


    body {
      font-family: 'Segoe UI', sans-serif;
      background: linear-gradient(270deg,
        #ff0000, #ff7700, #ffff00, #00ff00,
        #00ffff, #0000ff, #8b00ff, #ff0000);
      background-size: 800% 800%;
      animation: rainbow-bg 4s ease infinite;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      overflow: hidden;
      position: relative;
    }

    #particles {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
    }

    .particle {
      position: absolute;
      font-size: 2rem;
      transform-origin: center;
      user-select: none;
      opacity: 0.75;
    }

    .container {
      position: relative;
      z-index: 1;
    }

    .container {
      text-align: center;
      padding: 40px;
      background: rgba(0,0,0,0.45);
      border-radius: 20px;
      backdrop-filter: blur(10px);
      width: 480px;
      position: relative;
      z-index: 1;
    }

    h1 { font-size: 2.5rem; margin-bottom: 10px; }
    .subtitle { color: #ddd; margin-bottom: 30px; }

    .score-board {
      display: flex;
      justify-content: space-around;
      background: rgba(255,255,255,0.1);
      border-radius: 12px;
      padding: 15px;
      margin-bottom: 20px;
      font-size: 1.1rem;
    }
    .score-item span { font-size: 1.8rem; font-weight: bold; display: block; }
    .score-item .win  { color: #4ade80; }
    .score-item .lose { color: #f87171; }
    .score-item .draw { color: #facc15; }

    /* ルーレット表示 */
    .roulette {
      font-size: 5rem;
      margin-bottom: 6px;
      height: 90px;
      display: flex;
      align-items: center;
      justify-content: center;
      filter: drop-shadow(0 0 12px rgba(255,255,255,0.7));
    }
    .roulette-label {
      font-size: 1.1rem;
      color: #ddd;
      margin-bottom: 20px;
      min-height: 1.5em;
    }

    .choices {
      display: flex;
      justify-content: center;
      gap: 20px;
      margin-bottom: 30px;
    }
    .choice-btn {
      font-size: 2.2rem;
      background: rgba(255,255,255,0.15);
      border: 2px solid rgba(255,255,255,0.3);
      border-radius: 16px;
      padding: 14px 20px;
      cursor: pointer;
      transition: all 0.2s;
      color: white;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .choice-btn .btn-label { font-size: 0.85rem; }
    .choice-btn:hover {
      background: rgba(255,255,255,0.3);
      transform: scale(1.1);
      border-color: white;
    }
    .choice-btn:active { transform: scale(0.95); }

    .result-area {
      min-height: 150px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .hands {
      font-size: 4rem;
      margin-bottom: 10px;
      display: flex;
      gap: 30px;
      align-items: center;
    }
    .hands .vs { font-size: 1.2rem; color: #aaa; }
    .result-text {
      font-size: 1.8rem;
      font-weight: bold;
      margin-bottom: 6px;
    }
    .result-text.win  { color: #4ade80; }
    .result-text.lose { color: #f87171; }
    .result-text.draw { color: #facc15; }
    .detail { color: #ccc; font-size: 0.95rem; }

    .reset-btn {
      margin-top: 20px;
      padding: 10px 30px;
      background: rgba(255,255,255,0.15);
      border: 1px solid rgba(255,255,255,0.35);
      border-radius: 8px;
      color: white;
      cursor: pointer;
      font-size: 0.9rem;
      transition: background 0.2s;
    }
    .reset-btn:hover { background: rgba(255,255,255,0.28); }
  </style>
</head>
<body>
  <div id="particles"></div>
  <div class="container">
    <h1>✊ じゃんけん</h1>
    <p class="subtitle">手を選んでください</p>

    <div class="score-board">
      <div class="score-item">
        <span class="win" id="wins">0</span>勝ち
      </div>
      <div class="score-item">
        <span class="draw" id="draws">0</span>あいこ
      </div>
      <div class="score-item">
        <span class="lose" id="losses">0</span>負け
      </div>
    </div>

    <!-- CPUの手ルーレット -->
    <div class="roulette" id="roulette">✊</div>
    <div class="roulette-label" id="roulette-label">← CPU の手</div>

    <div class="choices">
      <button class="choice-btn" onclick="play('rock')">
        ✊<span class="btn-label">グー</span>
      </button>
      <button class="choice-btn" onclick="play('scissors')">
        ✌️<span class="btn-label">チョキ</span>
      </button>
      <button class="choice-btn" onclick="play('paper')">
        ✋<span class="btn-label">パー</span>
      </button>
    </div>

    <div class="result-area" id="result-area">
      <p style="color:#999">上のボタンを押してゲームスタート！</p>
    </div>

    <button class="reset-btn" onclick="reset()">スコアをリセット</button>
  </div>

  <script>
    // パーティクル生成 & アニメーション
    (function() {
      const container = document.getElementById('particles');
      const hands = ['✊', '✌️', '✋'];
      const COUNT = 60;
      const W = () => window.innerWidth;
      const H = () => window.innerHeight;

      const particles = [];

      function randBetween(a, b) { return a + Math.random() * (b - a); }

      function createParticle(i) {
        const el = document.createElement('span');
        el.className = 'particle';
        el.textContent = hands[i % hands.length];
        const size = randBetween(1.4, 3.2);
        el.style.fontSize = size + 'rem';
        container.appendChild(el);

        // scale: 手前に飛んでくる用。小さい(遠い)→大きい(近い)
        const scale = randBetween(0.05, 0.4);
        return {
          el,
          x: Math.random() * W(),
          y: Math.random() * H(),
          vx: randBetween(-2.2, 2.2),
          vy: randBetween(-2.2, 2.2),
          angle: Math.random() * 360,
          rotSpeed: randBetween(-2.5, 2.5),
          scale,
          scaleSpeed: randBetween(0.008, 0.025), // 近づく速さ
        };
      }

      function resetParticle(p) {
        p.x = Math.random() * W();
        p.y = Math.random() * H();
        p.vx = randBetween(-2.2, 2.2);
        p.vy = randBetween(-2.2, 2.2);
        p.scale = randBetween(0.05, 0.15);
        p.scaleSpeed = randBetween(0.008, 0.025);
        p.rotSpeed = randBetween(-2.5, 2.5);
      }

      for (let i = 0; i < COUNT; i++) {
        particles.push(createParticle(i));
      }

      function tick() {
        const w = W(), h = H();
        for (const p of particles) {
          p.x     += p.vx;
          p.y     += p.vy;
          p.angle += p.rotSpeed;
          p.scale += p.scaleSpeed;

          // 近づきすぎたらリセット（消えて遠くから再登場）
          if (p.scale > 2.8) {
            resetParticle(p);
          }

          // 画面外に出たら反対側から再登場
          if (p.x < -120) p.x = w + 60;
          if (p.x > w+120) p.x = -60;
          if (p.y < -120) p.y = h + 60;
          if (p.y > h+120) p.y = -60;

          // 遠い(小)は薄く、近い(大)になるにつれ濃くなり、最後は消える
          const opacity = p.scale < 0.2
            ? p.scale / 0.2 * 0.7
            : p.scale > 2.0
              ? (2.8 - p.scale) / 0.8 * 0.7
              : 0.7;

          p.el.style.left      = p.x + 'px';
          p.el.style.top       = p.y + 'px';
          p.el.style.opacity   = Math.max(0, opacity);
          p.el.style.transform = \`translate(-50%,-50%) rotate(\${p.angle}deg) scale(\${p.scale})\`;
        }
        requestAnimationFrame(tick);
      }

      tick();
    })();

    const emojis  = { rock: '✊', scissors: '✌️', paper: '✋' };
    const names   = { rock: 'グー', scissors: 'チョキ', paper: 'パー' };
    const choices = ['rock', 'scissors', 'paper'];
    let wins = 0, draws = 0, losses = 0;

    // ルーレット
    let rouletteIdx = 0;
    let rouletteTimer = null;

    function startRoulette() {
      if (rouletteTimer) return;
      rouletteTimer = setInterval(() => {
        rouletteIdx = (rouletteIdx + 1) % choices.length;
        document.getElementById('roulette').textContent = emojis[choices[rouletteIdx]];
        document.getElementById('roulette-label').textContent = '← CPU の手';
      }, 80);
    }

    function stopRoulette() {
      if (rouletteTimer) {
        clearInterval(rouletteTimer);
        rouletteTimer = null;
      }
    }

    // ページ読み込み後すぐルーレット開始
    startRoulette();

    function play(player) {
      // ルーレット停止 → 現在表示中の手がCPUの手
      stopRoulette();
      const cpu = choices[rouletteIdx];

      document.getElementById('roulette-label').textContent =
        names[cpu] + ' で決定！';

      let result, label;
      if (player === cpu) {
        result = 'draw'; label = 'あいこ！';
        draws++;
      } else if (
        (player === 'rock'     && cpu === 'scissors') ||
        (player === 'scissors' && cpu === 'paper')    ||
        (player === 'paper'    && cpu === 'rock')
      ) {
        result = 'win'; label = 'あなたの勝ち！';
        wins++;
      } else {
        result = 'lose'; label = 'あなたの負け...';
        losses++;
      }

      document.getElementById('wins').textContent   = wins;
      document.getElementById('draws').textContent  = draws;
      document.getElementById('losses').textContent = losses;

      document.getElementById('result-area').innerHTML = \`
        <div class="hands">
          <span title="あなた">\${emojis[player]}</span>
          <span class="vs">VS</span>
          <span title="CPU">\${emojis[cpu]}</span>
        </div>
        <div class="result-text \${result}">\${label}</div>
        <div class="detail">あなた: \${names[player]} ／ CPU: \${names[cpu]}</div>
      \`;

      // 1秒後にルーレット再開
      setTimeout(() => startRoulette(), 1000);
    }

    function reset() {
      wins = draws = losses = 0;
      document.getElementById('wins').textContent   = 0;
      document.getElementById('draws').textContent  = 0;
      document.getElementById('losses').textContent = 0;
      document.getElementById('result-area').innerHTML =
        '<p style="color:#999">上のボタンを押してゲームスタート！</p>';
      startRoulette();
    }
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});

server.listen(3000, () => {
  console.log('じゃんけんゲーム起動中: http://localhost:3000');
});
