// ==================== 大富翁世界之旅 - 客户端 ====================

// 连接 Socket.IO
const socket = io();

// 游戏状态
let myPlayerId = null;
let myRoomId = null;
let roomData = null;
let waitingForRoll = false;
let roomPassword = '';

// DOM 元素
const lobbyScreen = document.getElementById('lobby');
const gameScreen = document.getElementById('game');
const btnCreate = document.getElementById('btnCreate');
const btnJoin = document.getElementById('btnJoin');
const btnRoll = document.getElementById('btnRoll');
const btnBuy = document.getElementById('btnBuy');
const btnSkip = document.getElementById('btnSkip');
const btnBail = document.getElementById('btnBail');
const btnStart = document.getElementById('btnStart');
const buyActions = document.getElementById('buyActions');
const lobbyError = document.getElementById('lobbyError');
const winOverlay = document.getElementById('winOverlay');
const winMessage = document.getElementById('winMessage');
const btnBackToLobby = document.getElementById('btnBackToLobby');
const boardCanvas = document.getElementById('boardCanvas');
const ctx = boardCanvas.getContext('2d');
const gameLog = document.getElementById('gameLog');
const playersList = document.getElementById('playersList');
const propertyPanel = document.getElementById('propertyPanel');
const propertyInfo = document.getElementById('propertyInfo');
const turnIndicator = document.getElementById('turnIndicator');
const roomIdDisplay = document.getElementById('roomIdDisplay');
const playerCountDisplay = document.getElementById('playerCountDisplay');
const btnCopyRoom = document.getElementById('btnCopyRoom');
const roomPasswordHint = document.getElementById('roomPasswordHint');

// ==================== 大厅 ====================

// Tab 切换
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    lobbyError.style.display = 'none';
  });
});

// 创建房间
btnCreate.addEventListener('click', () => {
  const name = document.getElementById('createName').value.trim() || '玩家';
  const password = document.getElementById('createPassword').value.trim();
  roomPassword = password;
  lobbyError.style.display = 'none';

  socket.emit('createRoom', { playerName: name, password }, (res) => {
    if (res.success) {
      myPlayerId = res.playerId;
      myRoomId = res.room.id;
      enterGame(res.room);
    } else {
      showLobbyError(res.error);
    }
  });
});

// 加入房间
btnJoin.addEventListener('click', () => {
  const name = document.getElementById('joinName').value.trim() || '玩家';
  const roomId = document.getElementById('joinRoomId').value.trim();
  const password = document.getElementById('joinPassword').value.trim();
  lobbyError.style.display = 'none';

  if (!roomId) return showLobbyError('请输入房间号');

  socket.emit('joinRoom', { roomId, playerName: name, password }, (res) => {
    if (res.success) {
      myPlayerId = res.playerId;
      myRoomId = res.room.id;
      enterGame(res.room);
    } else {
      showLobbyError(res.error);
    }
  });
});

function showLobbyError(msg) {
  lobbyError.textContent = msg;
  lobbyError.style.display = 'block';
}

function enterGame(room) {
  roomData = room;
  lobbyScreen.classList.remove('active');
  gameScreen.classList.add('active');
  roomIdDisplay.textContent = room.id;
  playerCountDisplay.textContent = room.playerCount;

  // 复制房间号按钮
  btnCopyRoom.onclick = () => {
    navigator.clipboard.writeText(room.id).then(() => {
      btnCopyRoom.textContent = '✅';
      setTimeout(() => { btnCopyRoom.textContent = '📋'; }, 1500);
    });
  };

  // 密码提示
  if (roomPassword) {
    roomPasswordHint.textContent = `🔑 密码: ${roomPassword}`;
    roomPasswordHint.style.display = 'block';
  } else {
    roomPasswordHint.style.display = 'none';
  }

  // 房主显示开始按钮
  if (myPlayerId === room.players[0]?.id || room.players.find(p => p.id === myPlayerId && room.status === 'waiting')) {
    updateUI(room);
  }

  updateBoard(room);
  updatePlayers(room);
  updateLog(room);
  resizeCanvas();

  // 如果在游戏中，恢复状态
  if (room.status === 'playing') {
    updateUI(room);
  }
}

// 返回大厅
btnBackToLobby.addEventListener('click', () => {
  socket.disconnect();
  location.reload();
});

// ==================== Canvas 棋盘绘制 ====================

const BOARD_SIZE = 28;
let canvasSize = 700;

function resizeCanvas() {
  const wrapper = boardCanvas.parentElement;
  const maxSize = Math.min(wrapper.clientWidth - 20, window.innerHeight - 40, 700);
  canvasSize = maxSize;
  boardCanvas.width = canvasSize;
  boardCanvas.height = canvasSize;
  if (roomData) updateBoard(roomData);
}

window.addEventListener('resize', resizeCanvas);

function updateBoard(room) {
  const S = canvasSize;
  const margin = S * 0.04;
  const cellW = (S - margin * 2) / 7;
  const cellH = (S - margin * 2) / 7;
  const cornerSize = cellW; // corners are same as edge cells in this layout

  ctx.clearRect(0, 0, S, S);

  // 背景
  ctx.fillStyle = '#1a3a2a';
  ctx.fillRect(0, 0, S, S);

  // 绘制中心
  const cx = margin + cellW;
  const cy = margin + cellH;
  const cw = cellW * 5;
  const ch = cellH * 5;
  ctx.fillStyle = '#0d2818';
  ctx.fillRect(cx, cy, cw, ch);
  ctx.strokeStyle = '#2a5a3a';
  ctx.lineWidth = 2;
  ctx.strokeRect(cx, cy, cw, ch);

  // 中心标题
  ctx.fillStyle = '#e2b04a';
  ctx.font = `bold ${S * 0.028}px "Noto Sans SC", "Microsoft YaHei", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('🌍 大富翁', cx + cw / 2, cy + ch * 0.35);
  ctx.fillText('世界之旅', cx + cw / 2, cy + ch * 0.35 + S * 0.04);
  ctx.font = `${S * 0.018}px "Noto Sans SC", "Microsoft YaHei", sans-serif`;
  ctx.fillStyle = '#8899aa';
  ctx.fillText(`房间: ${room.id}`, cx + cw / 2, cy + ch * 0.55);

  // 骰子显示在中心
  if (room.dice && room.dice[0] > 0) {
    const dx = cx + cw * 0.25;
    const dy = cy + ch * 0.68;
    const ds = S * 0.06;
    drawDie(dx - ds, dy, ds, room.dice[0]);
    drawDie(dx + ds, dy, ds, room.dice[1]);
  }

  // 绘制每个格子
  for (const space of BOARD_DATA) {
    const idx = space.index;
    let x, y, w, h;

    if (idx >= 0 && idx <= 6) {
      // 底行 (0-6)
      x = margin + (6 - idx) * cellW;
      y = margin + 6 * cellH;
      w = cellW;
      h = cellH;
    } else if (idx >= 7 && idx <= 13) {
      // 左列 (7-13)
      x = margin;
      y = margin + (13 - idx) * cellH;
      w = cellW;
      h = cellH;
    } else if (idx >= 14 && idx <= 20) {
      // 顶行 (14-20)
      x = margin + (idx - 14) * cellW;
      y = margin;
      w = cellW;
      h = cellH;
    } else {
      // 右列 (21-27)
      x = margin + 6 * cellW;
      y = margin + (idx - 21) * cellH;
      w = cellW;
      h = cellH;
    }

    drawSpace(x, y, w, h, space, room);
  }

  // 绘制玩家棋子
  if (room.players) {
    room.players.forEach((player, pi) => {
      if (player.bankrupt || !player.connected) return;
      const space = BOARD_DATA[player.position];
      let px, py;
      const spaceSize = cellW;

      if (space.index >= 0 && space.index <= 6) {
        px = margin + (6 - space.index) * cellW + cellW / 2;
        py = margin + 6 * cellH + cellH / 2;
      } else if (space.index >= 7 && space.index <= 13) {
        px = margin + cellW / 2;
        py = margin + (13 - space.index) * cellH + cellH / 2;
      } else if (space.index >= 14 && space.index <= 20) {
        px = margin + (space.index - 14) * cellW + cellW / 2;
        py = margin + cellH / 2;
      } else {
        px = margin + 6 * cellW + cellW / 2;
        py = margin + (space.index - 21) * cellH + cellH / 2;
      }

      const offsetX = (pi % 2 === 0 ? -1 : 1) * S * 0.012;
      const offsetY = (pi < 2 ? -1 : 1) * S * 0.012;
      const tokenR = S * 0.022;

      // 棋子阴影
      ctx.beginPath();
      ctx.arc(px + offsetX + 2, py + offsetY + 2, tokenR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fill();

      // 棋子主体
      ctx.beginPath();
      ctx.arc(px + offsetX, py + offsetY, tokenR, 0, Math.PI * 2);
      ctx.fillStyle = player.color;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 当前回合高亮
      if (room.players[room.currentPlayerIndex]?.id === player.id) {
        ctx.beginPath();
        ctx.arc(px + offsetX, py + offsetY, tokenR + 3, 0, Math.PI * 2);
        ctx.strokeStyle = '#f1c40f';
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  }
}

function drawSpace(x, y, w, h, space, room) {
  const isCorner = [0, 7, 14, 21].includes(space.index);
  const ownerId = room.spaceOwners?.[space.index];

  // 格子背景
  ctx.fillStyle = '#16213e';
  if (space.type === 'property') {
    const groupColor = COLOR_MAP[space.group] || '#16213e';
    ctx.fillStyle = groupColor;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.globalAlpha = 1;
  }
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);

  // 顶部色条 (属性)
  if (space.type === 'property') {
    ctx.fillStyle = COLOR_MAP[space.group] || '#555';
    ctx.fillRect(x + 1, y + 1, w - 2, isCorner ? 8 : 5);
  }

  // 拥有者标记
  if (ownerId) {
    const owner = room.players?.find(p => p.id === ownerId);
    if (owner) {
      ctx.fillStyle = owner.color;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(x + 1, y + h - (isCorner ? 8 : 5), w - 2, isCorner ? 8 : 5);
      ctx.globalAlpha = 1;
    }
  }

  // 文字
  ctx.fillStyle = '#eee';
  const fontSize = isCorner ? w * 0.14 : w * 0.12;
  ctx.font = `bold ${fontSize}px "Noto Sans SC", "Microsoft YaHei", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (isCorner) {
    ctx.fillText(space.icon, x + w / 2, y + h * 0.35);
    ctx.fillStyle = '#f1c40f';
    ctx.fillText(space.name, x + w / 2, y + h * 0.65);
  } else {
    ctx.fillText(space.icon, x + w / 2, y + h * 0.28);
    ctx.fillStyle = '#eee';
    ctx.fillText(space.name, x + w / 2, y + h * 0.58);

    if (space.price) {
      ctx.fillStyle = '#e2b04a';
      ctx.font = `${fontSize * 0.75}px "Noto Sans SC", "Microsoft YaHei", sans-serif`;
      ctx.fillText(`¥${space.price}`, x + w / 2, y + h * 0.82);
    }
  }
}

function drawDie(x, y, size, value) {
  ctx.fillStyle = '#fff';
  ctx.fillRect(x - size / 2, y - size / 2, size, size);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - size / 2, y - size / 2, size, size);

  const dots = {
    1: [[0,0]], 2: [[-1,-1],[1,1]], 3: [[-1,-1],[0,0],[1,1]],
    4: [[-1,-1],[-1,1],[1,-1],[1,1]], 5: [[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],
    6: [[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]
  };

  ctx.fillStyle = '#333';
  for (const [dx, dy] of (dots[value] || [])) {
    ctx.beginPath();
    ctx.arc(x + dx * size * 0.25, y + dy * size * 0.25, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ==================== UI 更新 ====================

function updateUI(room) {
  roomData = room;
  const me = room.players?.find(p => p.id === myPlayerId);
  const isMyTurn = room.players?.[room.currentPlayerIndex]?.id === myPlayerId;
  const isHost = room.hostId === myPlayerId;
  const isWaiting = room.status === 'waiting';

  // 开始按钮
  btnStart.style.display = (isHost && isWaiting) ? 'block' : 'none';

  // 骰子按钮
  btnRoll.style.display = (!isWaiting) ? 'block' : 'none';
  btnRoll.disabled = !(isMyTurn && room.turnPhase === 'rolling');

  // 购买区
  const canBuy = me?.canBuy && isMyTurn;
  buyActions.style.display = canBuy ? 'flex' : 'none';
  if (canBuy) {
    const space = BOARD_DATA[me.position];
    btnBuy.textContent = `🏠 购买 ${space.name} (¥${space.price})`;
  }
  if (!canBuy) {
    btnBuy.style.display = 'none';
    btnSkip.style.display = 'none';
  } else {
    btnBuy.style.display = 'block';
    btnSkip.style.display = 'block';
  }

  // 保释按钮
  const inJail = me?.inJail && isMyTurn && room.turnPhase === 'rolling';
  btnBail.style.display = inJail ? 'block' : 'none';

  // 回合提示
  if (isWaiting) {
    turnIndicator.textContent = '⏳ 等待房主开始游戏...';
    turnIndicator.style.color = '#8899aa';
  } else if (isMyTurn && room.turnPhase === 'rolling') {
    turnIndicator.textContent = me?.inJail ? '🔒 你在监狱中，掷骰子或支付保释金' : '🎲 轮到你了！掷骰子';
    turnIndicator.style.color = '#f1c40f';
  } else if (isMyTurn) {
    turnIndicator.textContent = '⏳ 处理中...';
    turnIndicator.style.color = '#8899aa';
  } else {
    const cp = room.players?.[room.currentPlayerIndex];
    turnIndicator.textContent = `⏳ 等待 ${cp?.name || '...'} 操作`;
    turnIndicator.style.color = '#8899aa';
  }

  // 属性面板
  updatePropertyPanel(room);

  updateBoard(room);
  updatePlayers(room);
  updateLog(room);
}

function updatePlayers(room) {
  playersList.innerHTML = room.players?.map((p, i) => {
    const isCurrent = i === room.currentPlayerIndex;
    const cls = `player-row${isCurrent ? ' current-turn' : ''}${p.bankrupt ? ' player-disconnected' : ''}${!p.connected ? ' player-disconnected' : ''}`;
    return `
      <div class="${cls}">
        <div class="player-dot" style="background:${p.color}"></div>
        <span class="player-name">${p.emoji || ''} ${p.name}${p.bankrupt ? ' 💔破产' : ''}${!p.connected ? ' 📴' : ''}</span>
        <span class="player-money">¥${p.money.toLocaleString()}</span>
      </div>
    `;
  }).join('');
}

function updatePropertyPanel(room) {
  const me = room.players?.find(p => p.id === myPlayerId);
  if (!me || me.properties.length === 0) {
    propertyPanel.style.display = 'none';
    return;
  }
  propertyPanel.style.display = 'block';
  const props = me.properties.map(idx => BOARD_DATA[idx]).filter(Boolean);
  propertyInfo.innerHTML = props.map(s => {
    const hasFull = hasFullSet(room, s.group, myPlayerId);
    return `<div class="property-info-text">${s.icon} ${s.name} — ¥${s.price} ${hasFull ? '⭐全套' : ''}</div>`;
  }).join('');
}

function hasFullSet(room, group, playerId) {
  const groupSpaces = BOARD_DATA.filter(s => s.group === group);
  return groupSpaces.every(s => room.spaceOwners?.[s.index] === playerId);
}

function updateLog(room) {
  const logs = room.log || [];
  gameLog.innerHTML = logs.slice(-20).reverse().map(l =>
    `<div>${l}</div>`
  ).join('');
  gameLog.scrollTop = 0;
}

// ==================== 操作按钮 ====================

btnRoll.addEventListener('click', () => {
  if (!waitingForRoll) {
    waitingForRoll = true;
    btnRoll.disabled = true;
    socket.emit('rollDice', {}, (res) => {
      waitingForRoll = false;
      if (!res.success) {
        alert(res.error);
        btnRoll.disabled = false;
      }
    });
  }
});

btnBuy.addEventListener('click', () => {
  const me = roomData?.players?.find(p => p.id === myPlayerId);
  if (!me?.canBuy) return;

  const space = BOARD_DATA[me.position];
  if (me.money < space.price) {
    alert('钱不够！');
    return;
  }

  socket.emit('buyProperty', {}, (res) => {
    if (!res?.success) alert('购买失败');
  });
});

btnSkip.addEventListener('click', () => {
  socket.emit('skipBuy');
});

btnBail.addEventListener('click', () => {
  const me = roomData?.players?.find(p => p.id === myPlayerId);
  if (!me?.inJail) return;
  if (me.money < 500) {
    alert('钱不够支付保释金！');
    return;
  }
  socket.emit('payBail', {}, (res) => {
    if (!res?.success) alert(res?.error || '支付失败');
  });
});

btnStart.addEventListener('click', () => {
  socket.emit('startGame', {}, (res) => {
    if (!res?.success) alert(res.error);
  });
});

// ==================== Socket 事件 ====================

socket.on('roomUpdate', (room) => {
  roomData = room;
  updateUI(room);
});

socket.on('gameStarted', (room) => {
  roomData = room;
  updateUI(room);
});

socket.on('gameStateUpdate', (room) => {
  roomData = room;
  waitingForRoll = false;
  updateUI(room);
});

socket.on('gameOver', (room) => {
  roomData = room;
  updateUI(room);
  const winner = room.players?.find(p => !p.bankrupt && p.connected);
  if (winner) {
    winMessage.innerHTML = `${winner.emoji} <strong>${winner.name}</strong> 赢得比赛！<br>最终资产：¥${winner.money.toLocaleString()}`;
  } else {
    winMessage.textContent = '游戏结束！';
  }
  winOverlay.style.display = 'flex';
});

// ==================== 棋盘数据（客户端副本） ====================
const BOARD_DATA = [
  { index: 0, name: '起点', icon: '🚩', type: 'corner', group: null },
  { index: 1, name: '北京', icon: '🏮', type: 'property', price: 600, group: 'brown' },
  { index: 2, name: '社区福利', icon: '📦', type: 'community', group: null },
  { index: 3, name: '东京', icon: '🗼', type: 'property', price: 600, group: 'brown' },
  { index: 4, name: '所得税', icon: '💰', type: 'tax', group: null },
  { index: 5, name: '首尔', icon: '🏯', type: 'property', price: 800, group: 'lightblue' },
  { index: 6, name: '机会', icon: '❓', type: 'chance', group: null },
  { index: 7, name: '监狱', icon: '🔒', type: 'corner', group: null },
  { index: 8, name: '曼谷', icon: '🛕', type: 'property', price: 800, group: 'lightblue' },
  { index: 9, name: '新加坡', icon: '🏙️', type: 'property', price: 1000, group: 'lightblue' },
  { index: 10, name: '社区福利', icon: '📦', type: 'community', group: null },
  { index: 11, name: '迪拜', icon: '🕌', type: 'property', price: 1200, group: 'pink' },
  { index: 12, name: '伊斯坦布尔', icon: '🏛️', type: 'property', price: 1400, group: 'pink' },
  { index: 13, name: '机会', icon: '❓', type: 'chance', group: null },
  { index: 14, name: '免费停车', icon: '🅿️', type: 'corner', group: null },
  { index: 15, name: '莫斯科', icon: '⛪', type: 'property', price: 1600, group: 'orange' },
  { index: 16, name: '伦敦', icon: '🏰', type: 'property', price: 1600, group: 'orange' },
  { index: 17, name: '社区福利', icon: '📦', type: 'community', group: null },
  { index: 18, name: '巴黎', icon: '🗼', type: 'property', price: 1800, group: 'orange' },
  { index: 19, name: '罗马', icon: '🏟️', type: 'property', price: 1800, group: 'red' },
  { index: 20, name: '机会', icon: '❓', type: 'chance', group: null },
  { index: 21, name: '进监狱', icon: '🚔', type: 'goto_jail', group: null },
  { index: 22, name: '纽约', icon: '🗽', type: 'property', price: 2000, group: 'red' },
  { index: 23, name: '洛杉矶', icon: '🌴', type: 'property', price: 2200, group: 'red' },
  { index: 24, name: '社区福利', icon: '📦', type: 'community', group: null },
  { index: 25, name: '里约', icon: '🏖️', type: 'property', price: 2200, group: 'yellow' },
  { index: 26, name: '超级税', icon: '💎', type: 'tax', group: null },
  { index: 27, name: '悉尼', icon: '🎭', type: 'property', price: 2400, group: 'yellow' }
];

const COLOR_MAP = {
  brown: '#8B4513',
  lightblue: '#5DADE2',
  pink: '#FF69B4',
  orange: '#FF8C00',
  red: '#DC143C',
  yellow: '#D4AC0D'
};

// ==================== 初始化 ====================
resizeCanvas();
