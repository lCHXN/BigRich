// ==================== 大富翁世界之旅 - P2P版 ====================

// ---- 棋盘数据 ----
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

const COLOR_MAP = { brown: '#8B4513', lightblue: '#5DADE2', pink: '#FF69B4', orange: '#FF8C00', red: '#DC143C', yellow: '#D4AC0D' };
const COLOR_GROUPS = {
  brown: { rentRate: 0.15, fullRate: 0.35 },
  lightblue: { rentRate: 0.15, fullRate: 0.35 },
  pink: { rentRate: 0.15, fullRate: 0.35 },
  orange: { rentRate: 0.15, fullRate: 0.35 },
  red: { rentRate: 0.15, fullRate: 0.35 },
  yellow: { rentRate: 0.15, fullRate: 0.35 }
};
const PLAYER_COLORS = ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12'];
const PLAYER_EMOJIS = ['🔴', '🔵', '🟢', '🟡'];

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function chanceDeck() { return shuffle([{ t: '🚩 前进到起点，领取 ¥2000！', a: 'move_to', p: 0, b: 2000 },{ t: '🗽 前往纽约观光！', a: 'move_to', p: 22 },{ t: '🗼 前往东京开会！', a: 'move_to', p: 3 },{ t: '⬅️ 后退3步', a: 'move_back', s: 3 },{ t: '🎁 中了彩票！获得 ¥1000', a: 'money', m: 1000 },{ t: '💸 交通罚款 ¥500', a: 'money', m: -500 },{ t: '🚔 被举报偷税，进监狱！', a: 'go_to_jail' },{ t: '✈️ 出国旅行奖金 ¥1500', a: 'money', m: 1500 }]); }
function communityDeck() { return shuffle([{ t: '🎂 生日快乐！获得礼金 ¥1000', a: 'money', m: 1000 },{ t: '🏥 支付医疗费 ¥500', a: 'money', m: -500 },{ t: '🏦 银行利息 ¥500', a: 'money', m: 500 },{ t: '🎓 获得奖学金 ¥1500', a: 'money', m: 1500 },{ t: '📚 支付学费 ¥1000', a: 'money', m: -1000 },{ t: '📋 收到退税 ¥800', a: 'money', m: 800 },{ t: '🔧 房屋维修费 ¥1000', a: 'money', m: -1000 },{ t: '🏆 知识竞赛冠军 ¥2000', a: 'money', m: 2000 }]); }

// ---- 全局状态 ----
let peer = null, isHost = false, myPeerId = null, myPlayerId = null, myPlayerName = '';
let gameState = null, roomPassword = '', connections = {};
let waitingForRoll = false;

// ---- DOM ----
const lobbyScreen = document.getElementById('lobby'), gameScreen = document.getElementById('game');
const btnCreate = document.getElementById('btnCreate'), btnJoin = document.getElementById('btnJoin');
const btnRoll = document.getElementById('btnRoll'), btnBuy = document.getElementById('btnBuy');
const btnSkip = document.getElementById('btnSkip'), btnBail = document.getElementById('btnBail');
const btnStart = document.getElementById('btnStart'), buyActions = document.getElementById('buyActions');
const lobbyError = document.getElementById('lobbyError'), winOverlay = document.getElementById('winOverlay');
const winMessage = document.getElementById('winMessage'), boardCanvas = document.getElementById('boardCanvas');
const ctx = boardCanvas.getContext('2d'), gameLog = document.getElementById('gameLog');
const playersList = document.getElementById('playersList'), propertyPanel = document.getElementById('propertyPanel');
const propertyInfo = document.getElementById('propertyInfo'), turnIndicator = document.getElementById('turnIndicator');
const roomIdDisplay = document.getElementById('roomIdDisplay'), playerCountDisplay = document.getElementById('playerCountDisplay');
const btnCopyRoom = document.getElementById('btnCopyRoom'), roomPasswordHint = document.getElementById('roomPasswordHint');
const btnBackToLobby = document.getElementById('btnBackToLobby');

// ---- Tab切换 ----
document.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.tab-btn').forEach(x => x.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(x => x.classList.remove('active'));
  b.classList.add('active'); document.getElementById('tab-' + b.dataset.tab).classList.add('active');
  lobbyError.style.display = 'none';
}));

// ---- 创建房间（房主） ----
btnCreate.addEventListener('click', () => {
  const name = document.getElementById('createName').value.trim() || '玩家';
  roomPassword = document.getElementById('createPassword').value.trim();
  createHost(name);
});

function createHost(name) {
  isHost = true; myPlayerName = name;
  const rid = 'br-' + Math.random().toString(36).substring(2, 8);
  myPeerId = rid; myPlayerId = 'host';

  peer = new Peer(rid, { debug: 0 });

  peer.on('open', () => {
    gameState = {
      id: rid, password: roomPassword, status: 'waiting', currentPlayerIndex: 0,
      turnPhase: 'rolling', dice: [0, 0], spaceOwners: {},
      chanceDeck: chanceDeck(), communityDeck: communityDeck(),
      log: [`🏠 房间 ${rid} 已创建，等待玩家加入...`],
      players: [{ id: 'host', name, money: 15000, position: 0, properties: [], inJail: false,
        jailTurns: 0, color: PLAYER_COLORS[0], emoji: PLAYER_EMOJIS[0], bankrupt: false, connected: true }],
      hostId: 'host'
    };
    enterGame();
    broadcastToAll({ type: 'stateUpdate', state: getSummary() });
  });

  peer.on('connection', (conn) => {
    conn.on('open', () => {
      if (gameState.players.length >= 4) { conn.send({ type: 'error', msg: '房间已满' }); conn.close(); return; }
      if (roomPassword && conn.metadata.password !== roomPassword) { conn.send({ type: 'error', msg: '密码错误' }); conn.close(); return; }

      const pIdx = gameState.players.length;
      const pid = conn.peer;
      const pl = { id: pid, name: conn.metadata.name, money: 15000, position: 0, properties: [],
        inJail: false, jailTurns: 0, color: PLAYER_COLORS[pIdx], emoji: PLAYER_EMOJIS[pIdx],
        bankrupt: false, connected: true };
      gameState.players.push(pl);
      connections[pid] = conn;
      gameState.log.push(`${pl.emoji} ${pl.name} 加入了房间`);

      conn.on('data', (d) => { if (d.type === 'action') handleAction(pid, d); });
      conn.on('close', () => handleDisconnect(pid));

      conn.send({ type: 'joined', pid, state: getSummary() });
      broadcastToAll({ type: 'stateUpdate', state: getSummary() });
    });
  });

  peer.on('error', (e) => { if (e.type === 'unavailable-id') { alert('创建房间失败，请重试'); } });
}

function handleAction(pid, d) {
  const player = gameState.players.find(p => p.id === pid);
  if (!player || player.bankrupt) return;
  const cur = gameState.players[gameState.currentPlayerIndex];

  switch (d.action) {
    case 'startGame':
      if (pid !== 'host' || gameState.status !== 'playing') {
        if (gameState.players.length < 2) return;
        gameState.status = 'playing';
        gameState.currentPlayerIndex = Math.floor(Math.random() * gameState.players.length);
        gameState.turnPhase = 'rolling';
        gameState.log.push('🎲 游戏开始！');
        gameState.log.push(`🎯 轮到 ${gameState.players[gameState.currentPlayerIndex].emoji} ${gameState.players[gameState.currentPlayerIndex].name} 掷骰子`);
        broadcastToAll({ type: 'stateUpdate', state: getSummary() });
      }
      break;
    case 'rollDice':
      if (cur.id !== pid || gameState.turnPhase !== 'rolling') return;
      doRoll(player);
      break;
    case 'buyProperty':
      if (cur.id !== pid || !player._canBuy || player.money < player._canBuyPrice) return;
      player.money -= player._canBuyPrice;
      player.properties.push(player.position);
      gameState.spaceOwners[player.position] = pid;
      player._canBuy = false;
      const sp = BOARD_DATA[player.position];
      gameState.log.push(`🏠 ${player.emoji} ${player.name} 购买了 ${sp.icon} ${sp.name} ¥${sp.price}`);
      broadcastToAll({ type: 'stateUpdate', state: getSummary() });
      setTimeout(() => nextTurn(), 800);
      break;
    case 'skipBuy':
      if (cur.id !== pid) return;
      player._canBuy = false;
      broadcastToAll({ type: 'stateUpdate', state: getSummary() });
      setTimeout(() => nextTurn(), 500);
      break;
    case 'payBail':
      if (cur.id !== pid || !player.inJail || player.money < 500) return;
      player.money -= 500; player.inJail = false; player.jailTurns = 0;
      gameState.log.push(`💸 ${player.emoji} ${player.name} 缴纳 ¥500 保释金出狱`);
      broadcastToAll({ type: 'stateUpdate', state: getSummary() });
      break;
  }
}

function doRoll(player) {
  const d1 = Math.floor(Math.random() * 6) + 1, d2 = Math.floor(Math.random() * 6) + 1;
  gameState.dice = [d1, d2];
  const isDoubles = d1 === d2;
  gameState.log.push(`🎲 ${player.emoji} ${player.name} 掷出 ${d1}+${d2}=${d1 + d2}${isDoubles ? ' (双数!)' : ''}`);

  if (player.inJail) {
    if (isDoubles) { player.inJail = false; player.jailTurns = 0; gameState.log.push(`🔓 ${player.emoji} ${player.name} 摇出双数，越狱！`); moveAndLand(player, d1 + d2); }
    else { player.jailTurns++; if (player.jailTurns >= 3) { player.inJail = false; player.jailTurns = 0; player.money -= 500; gameState.log.push(`💸 ${player.emoji} ${player.name} 坐满3轮付 ¥500 出狱`); moveAndLand(player, d1 + d2); } else { gameState.log.push(`🔒 ${player.emoji} ${player.name} 第${player.jailTurns}轮未出双数`); } }
  } else { moveAndLand(player, d1 + d2); }

  gameState.turnPhase = player._canBuy ? 'post_roll' : 'rolling';
  broadcastToAll({ type: 'stateUpdate', state: getSummary() });
  if (!player._canBuy && gameState.status === 'playing') { setTimeout(() => nextTurn(), 1500); }
}

function moveAndLand(player, steps) {
  const old = player.position, np = (old + steps) % BOARD_DATA.length;
  if (np < old && steps > 0) { player.money += 2000; gameState.log.push(`${player.emoji} ${player.name} 经过起点，领取 ¥2000`); }
  player.position = np;
  handleSpace(player);
}

function handleSpace(player) {
  const sp = BOARD_DATA[player.position];
  switch (sp.type) {
    case 'property': {
      const oid = gameState.spaceOwners[sp.index];
      if (!oid) { player._canBuy = true; player._canBuyPrice = sp.price; gameState.log.push(`${player.emoji} ${player.name} 到达 ${sp.icon} ${sp.name}(¥${sp.price})，可购买`); }
      else if (oid !== player.id) {
        const owner = gameState.players.find(p => p.id === oid);
        if (owner && !owner.bankrupt) {
          const hasFull = BOARD_DATA.filter(s => s.group === sp.group).every(s => gameState.spaceOwners[s.index] === oid);
          const rent = Math.floor(sp.price * (hasFull ? COLOR_GROUPS[sp.group].fullRate : COLOR_GROUPS[sp.group].rentRate));
          player.money -= rent; owner.money += rent;
          gameState.log.push(`${player.emoji} ${player.name} 向 ${owner.name} 支付 ${sp.name} 租金 ¥${rent}`);
          if (player.money < 0) bankrupt(player);
        }
      }
      break;
    }
    case 'tax': player.money -= sp.amount || 1500; gameState.log.push(`${player.emoji} ${player.name} 缴纳 ${sp.name} ¥${sp.amount || 1500}`); if (player.money < 0) bankrupt(player); break;
    case 'chance': drawCard(player, 'chance'); break;
    case 'community': drawCard(player, 'community'); break;
    case 'goto_jail': player.position = 7; player.inJail = true; player.jailTurns = 0; gameState.log.push(`${player.emoji} ${player.name} 被送进监狱！`); break;
    case 'corner': if (sp.index === 0) { player.money += 2000; gameState.log.push(`${player.emoji} ${player.name} 到达起点，领取 ¥2000`); } break;
  }
}

function drawCard(player, type) {
  const deck = type === 'chance' ? gameState.chanceDeck : gameState.communityDeck;
  const card = deck.pop(); deck.unshift(card);
  gameState.log.push(`${player.emoji} ${player.name} 抽到${type === 'chance' ? '❓机会' : '📦社区福利'}：${card.t}`);
  switch (card.a) {
    case 'money': player.money += card.m; if (player.money < 0) bankrupt(player); break;
    case 'move_to': { const op = player.position; player.position = card.p; if (card.p < op && card.b) { player.money += card.b; gameState.log.push(`${player.emoji} ${player.name} 经过起点，领取 ¥${card.b}`); } handleSpace(player); break; }
    case 'move_back': player.position = Math.max(0, player.position - card.s); handleSpace(player); break;
    case 'go_to_jail': player.position = 7; player.inJail = true; player.jailTurns = 0; break;
  }
}

function bankrupt(player) {
  player.bankrupt = true; player.money = 0;
  Object.keys(gameState.spaceOwners).forEach(k => { if (gameState.spaceOwners[k] === player.id) delete gameState.spaceOwners[k]; });
  gameState.log.push(`💔 ${player.emoji} ${player.name} 破产了！`);
}

function nextTurn() {
  const active = gameState.players.filter(p => !p.bankrupt);
  if (active.length <= 1) {
    gameState.status = 'finished';
    const w = active[0];
    gameState.log.push(`🎉🎉🎉 ${w.emoji} ${w.name} 赢得比赛！总资产 ¥${w.money}`);
    broadcastToAll({ type: 'gameOver', state: getSummary() });
    return;
  }
  let ni = gameState.currentPlayerIndex;
  const n = gameState.players.length;
  for (let i = 0; i < n; i++) { ni = (ni + 1) % n; if (!gameState.players[ni].bankrupt) break; }
  gameState.currentPlayerIndex = ni;
  gameState.turnPhase = 'rolling'; gameState.dice = [0, 0];
  gameState.log.push(`🎯 轮到 ${gameState.players[ni].emoji} ${gameState.players[ni].name} 掷骰子`);
  broadcastToAll({ type: 'stateUpdate', state: getSummary() });
}

function handleDisconnect(pid) {
  const p = gameState.players.find(x => x.id === pid);
  if (p) { p.connected = false; gameState.log.push(`📴 ${p.emoji} ${p.name} 断开连接`); }
  if (gameState.status === 'playing' && gameState.players[gameState.currentPlayerIndex]?.id === pid) nextTurn();
  broadcastToAll({ type: 'stateUpdate', state: getSummary() });
}

function getSummary() {
  return {
    id: gameState.id, status: gameState.status, hostId: 'host',
    playerCount: gameState.players.length, currentPlayerIndex: gameState.currentPlayerIndex,
    turnPhase: gameState.turnPhase, dice: gameState.dice, spaceOwners: gameState.spaceOwners,
    log: gameState.log.slice(-30),
    players: gameState.players.map(p => ({
      id: p.id, name: p.name, money: p.money, position: p.position,
      inJail: p.inJail, jailTurns: p.jailTurns, color: p.color, emoji: p.emoji,
      bankrupt: p.bankrupt, connected: p.connected, properties: p.properties,
      _canBuy: p._canBuy || false, _canBuyPrice: p._canBuyPrice || 0
    }))
  };
}

function broadcastToAll(msg) {
  // 也发给主机自己
  handleIncoming(msg);
  for (const pid in connections) { try { connections[pid].send(msg); } catch (e) {} }
}

// ---- 加入房间 ----
btnJoin.addEventListener('click', () => {
  const name = document.getElementById('joinName').value.trim() || '玩家';
  const rid = document.getElementById('joinRoomId').value.trim();
  const pw = document.getElementById('joinPassword').value.trim();
  if (!rid) return showErr('请输入房间号');
  joinRoom(rid, name, pw);
});

function joinRoom(rid, name, pw) {
  isHost = false; myPlayerName = name; myPeerId = null;
  peer = new Peer({ debug: 0 });

  peer.on('open', (myId) => {
    const conn = peer.connect(rid, { reliable: true, metadata: { name, password: pw } });
    conn.on('open', () => {
      connections[rid] = conn;
      conn.on('data', (d) => handleIncoming(d));
      conn.on('close', () => { alert('与房主断开连接'); location.reload(); });
      conn.on('error', () => { showErr('连接失败，请检查房间号'); });
    });
    conn.on('error', () => { showErr('连接失败，请检查房间号是否正确'); });
  });

  peer.on('error', (e) => { showErr('连接出错: ' + e.type); });
}

function handleIncoming(d) {
  switch (d.type) {
    case 'joined': myPlayerId = d.pid; gameState = d.state; enterGame(); updateUI(); break;
    case 'stateUpdate': gameState = d.state; waitingForRoll = false; updateUI(); break;
    case 'gameOver': gameState = d.state; updateUI(); showWin(gameState); break;
    case 'error': showErr(d.msg); break;
  }
}

// ---- 发送动作到房主 ----
function sendHost(action) {
  if (isHost) { handleAction(myPlayerId, { action }); }
  else { for (const pid in connections) { connections[pid].send({ type: 'action', action }); } }
}

btnRoll.addEventListener('click', () => { if (!waitingForRoll) { waitingForRoll = true; sendHost('rollDice'); } });
btnBuy.addEventListener('click', () => sendHost('buyProperty'));
btnSkip.addEventListener('click', () => sendHost('skipBuy'));
btnBail.addEventListener('click', () => sendHost('payBail'));
btnStart.addEventListener('click', () => sendHost('startGame'));

// ---- UI更新 ----
let canvasSize = 700;

function resizeCanvas() {
  const w = boardCanvas.parentElement; const ms = Math.min((w ? w.clientWidth - 20 : 700), window.innerHeight - 40, 700);
  canvasSize = ms; boardCanvas.width = ms; boardCanvas.height = ms;
  if (gameState) updateBoard();
}
window.addEventListener('resize', resizeCanvas);

function enterGame() {
  lobbyScreen.classList.remove('active'); gameScreen.classList.add('active');
  roomIdDisplay.textContent = gameState.id; playerCountDisplay.textContent = gameState.playerCount;
  btnCopyRoom.onclick = () => { navigator.clipboard.writeText(gameState.id).then(() => { btnCopyRoom.textContent = '✅'; setTimeout(() => btnCopyRoom.textContent = '📋', 1500); }); };
  roomPasswordHint.style.display = roomPassword ? 'block' : 'none';
  if (roomPassword) roomPasswordHint.textContent = '🔑 密码: ' + roomPassword;
}

function updateUI() {
  if (!gameState) return;
  const me = gameState.players?.find(p => p.id === myPlayerId);
  const isMyTurn = gameState.players?.[gameState.currentPlayerIndex]?.id === myPlayerId;
  const isWaiting = gameState.status === 'waiting';

  btnStart.style.display = (isHost && isWaiting) ? 'block' : 'none';
  btnRoll.style.display = isWaiting ? 'none' : 'block';
  btnRoll.disabled = !(isMyTurn && gameState.turnPhase === 'rolling');

  const canBuy = me?._canBuy && isMyTurn;
  buyActions.style.display = canBuy ? 'flex' : 'none';
  if (canBuy) { btnBuy.textContent = `🏠 购买 ${BOARD_DATA[me.position].name} (¥${BOARD_DATA[me.position].price})`; btnBuy.style.display = 'block'; btnSkip.style.display = 'block'; }

  btnBail.style.display = (me?.inJail && isMyTurn && gameState.turnPhase === 'rolling') ? 'block' : 'none';

  if (isWaiting) { turnIndicator.textContent = '⏳ 等待房主开始...'; turnIndicator.style.color = '#8899aa'; }
  else if (isMyTurn && gameState.turnPhase === 'rolling') { turnIndicator.textContent = me?.inJail ? '🔒 你在监狱中' : '🎲 轮到你了！掷骰子'; turnIndicator.style.color = '#f1c40f'; }
  else { const cp = gameState.players?.[gameState.currentPlayerIndex]; turnIndicator.textContent = `⏳ 等待 ${cp?.name || '...'}`; turnIndicator.style.color = '#8899aa'; }

  updateBoard(); updatePlayers(); updateLog(); updateProperty();
  playerCountDisplay.textContent = gameState.playerCount;
}

function updateBoard() {
  const S = canvasSize, m = S * 0.04, cw = (S - m * 2) / 7, ch = (S - m * 2) / 7;
  ctx.clearRect(0, 0, S, S);
  ctx.fillStyle = '#1a3a2a'; ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = '#0d2818'; ctx.fillRect(m + cw, m + ch, cw * 5, ch * 5);
  ctx.strokeStyle = '#2a5a3a'; ctx.lineWidth = 2; ctx.strokeRect(m + cw, m + ch, cw * 5, ch * 5);
  ctx.fillStyle = '#e2b04a'; ctx.font = `bold ${S * 0.028}px "Noto Sans SC"`; ctx.textAlign = 'center';
  ctx.fillText('🌍 大富翁', m + cw + cw * 2.5, m + ch + ch * 1.8);
  ctx.fillText('世界之旅', m + cw + cw * 2.5, m + ch + ch * 1.8 + S * 0.04);

  if (gameState.dice && gameState.dice[0] > 0) { drawDie(m + cw + cw * 1.2, m + ch + ch * 3.5, S * 0.06, gameState.dice[0]); drawDie(m + cw + cw * 3.8, m + ch + ch * 3.5, S * 0.06, gameState.dice[1]); }

  for (const sp of BOARD_DATA) {
    let x, y;
    if (sp.index <= 6) { x = m + (6 - sp.index) * cw; y = m + 6 * ch; }
    else if (sp.index <= 13) { x = m; y = m + (13 - sp.index) * ch; }
    else if (sp.index <= 20) { x = m + (sp.index - 14) * cw; y = m; }
    else { x = m + 6 * cw; y = m + (sp.index - 21) * ch; }
    drawSpace(x, y, cw, ch, sp);
  }

  if (gameState.players) {
    gameState.players.forEach((p, pi) => {
      if (p.bankrupt) return;
      let px, py;
      const si = p.position;
      if (si <= 6) { px = m + (6 - si) * cw + cw / 2; py = m + 6 * ch + ch / 2; }
      else if (si <= 13) { px = m + cw / 2; py = m + (13 - si) * ch + ch / 2; }
      else if (si <= 20) { px = m + (si - 14) * cw + cw / 2; py = m + ch / 2; }
      else { px = m + 6 * cw + cw / 2; py = m + (si - 21) * ch + ch / 2; }
      const ox = (pi % 2 === 0 ? -1 : 1) * S * 0.012, oy = (pi < 2 ? -1 : 1) * S * 0.012, r = S * 0.022;
      ctx.beginPath(); ctx.arc(px + ox + 2, py + oy + 2, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
      ctx.beginPath(); ctx.arc(px + ox, py + oy, r, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
      if (gameState.players[gameState.currentPlayerIndex]?.id === p.id) { ctx.beginPath(); ctx.arc(px + ox, py + oy, r + 3, 0, Math.PI * 2); ctx.strokeStyle = '#f1c40f'; ctx.lineWidth = 3; ctx.setLineDash([4, 2]); ctx.stroke(); ctx.setLineDash([]); }
    });
  }
}

function drawSpace(x, y, w, h, sp) {
  const oid = gameState.spaceOwners?.[sp.index];
  ctx.fillStyle = '#16213e';
  if (sp.type === 'property') { ctx.globalAlpha = 0.3; ctx.fillStyle = COLOR_MAP[sp.group] || '#16213e'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2); ctx.globalAlpha = 1; }
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  if (sp.type === 'property') { ctx.fillStyle = COLOR_MAP[sp.group] || '#555'; ctx.fillRect(x + 1, y + 1, w - 2, 5); }
  if (oid) { const o = gameState.players?.find(p => p.id === oid); if (o) { ctx.globalAlpha = 0.5; ctx.fillStyle = o.color; ctx.fillRect(x + 1, y + h - 5, w - 2, 5); ctx.globalAlpha = 1; } }
  ctx.fillStyle = ['corner','goto_jail'].includes(sp.type) ? '#f1c40f' : '#eee';
  const fs = ['corner','goto_jail'].includes(sp.type) ? w * 0.14 : w * 0.12;
  ctx.font = `bold ${fs}px "Noto Sans SC"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (['corner','goto_jail'].includes(sp.type)) { ctx.fillText(sp.icon, x + w / 2, y + h * 0.35); ctx.fillText(sp.name, x + w / 2, y + h * 0.65); }
  else { ctx.fillText(sp.icon, x + w / 2, y + h * 0.28); ctx.fillText(sp.name, x + w / 2, y + h * 0.58);
    if (sp.price) { ctx.fillStyle = '#e2b04a'; ctx.font = `${fs * 0.75}px "Noto Sans SC"`; ctx.fillText('¥' + sp.price, x + w / 2, y + h * 0.82); } }
}

function drawDie(x, y, s, v) {
  ctx.fillStyle = '#fff'; ctx.fillRect(x - s / 2, y - s / 2, s, s); ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.strokeRect(x - s / 2, y - s / 2, s, s);
  const dots = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [-1, 1], [1, -1], [1, 1]], 5: [[-1, -1], [-1, 1], [0, 0], [1, -1], [1, 1]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
  ctx.fillStyle = '#333';
  for (const [dx, dy] of (dots[v] || [])) { ctx.beginPath(); ctx.arc(x + dx * s * 0.25, y + dy * s * 0.25, s * 0.08, 0, Math.PI * 2); ctx.fill(); }
}

function updatePlayers() {
  playersList.innerHTML = gameState.players?.map((p, i) => {
    const cur = i === gameState.currentPlayerIndex;
    return `<div class="player-row${cur ? ' current-turn' : ''}${p.bankrupt ? ' player-disconnected' : ''}${p.connected ? '' : ' player-disconnected'}">
      <div class="player-dot" style="background:${p.color}"></div>
      <span class="player-name">${p.emoji} ${p.name}${p.bankrupt ? ' 💔' : ''}${p.connected ? '' : ' 📴'}</span>
      <span class="player-money">¥${p.money.toLocaleString()}</span></div>`;
  }).join('');
}

function updateLog() { gameLog.innerHTML = (gameState.log || []).slice(-20).reverse().map(l => `<div>${l}</div>`).join(''); gameLog.scrollTop = 0; }

function updateProperty() {
  const me = gameState.players?.find(p => p.id === myPlayerId);
  if (!me || me.properties.length === 0) { propertyPanel.style.display = 'none'; return; }
  propertyPanel.style.display = 'block';
  propertyInfo.innerHTML = me.properties.map(idx => BOARD_DATA[idx]).filter(Boolean).map(s => {
    const full = BOARD_DATA.filter(x => x.group === s.group).every(x => gameState.spaceOwners[x.index] === myPlayerId);
    return `<div class="property-info-text">${s.icon} ${s.name} — ¥${s.price} ${full ? '⭐全套' : ''}</div>`;
  }).join('');
}

function showWin(state) {
  const w = state.players?.find(p => !p.bankrupt);
  if (w) { winMessage.innerHTML = `${w.emoji} <strong>${w.name}</strong> 赢得比赛！<br>最终资产 ¥${w.money.toLocaleString()}`; }
  winOverlay.style.display = 'flex';
}

function showErr(msg) { lobbyError.textContent = msg; lobbyError.style.display = 'block'; }
btnBackToLobby.addEventListener('click', () => { if (peer) peer.destroy(); location.reload(); });

resizeCanvas();
