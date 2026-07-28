const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  pingTimeout: 60000,
  pingInterval: 25000
});

app.use(express.static(path.join(__dirname, 'public')));

// ==================== 棋盘定义 ====================
const SPACE_TYPES = { PROPERTY: 'property', CHANCE: 'chance', COMMUNITY: 'community', TAX: 'tax', CORNER: 'corner', GOTO_JAIL: 'goto_jail' };

const COLOR_GROUPS = {
  brown: { name: '亚洲棕', rentMultiplier: 0.15, fullSetMultiplier: 0.35, color: '#8B4513' },
  lightblue: { name: '亚洲蓝', rentMultiplier: 0.15, fullSetMultiplier: 0.35, color: '#87CEEB' },
  pink: { name: '中东粉', rentMultiplier: 0.15, fullSetMultiplier: 0.35, color: '#FF69B4' },
  orange: { name: '欧洲橙', rentMultiplier: 0.15, fullSetMultiplier: 0.35, color: '#FF8C00' },
  red: { name: '美洲红', rentMultiplier: 0.15, fullSetMultiplier: 0.35, color: '#DC143C' },
  yellow: { name: '大洋金', rentMultiplier: 0.15, fullSetMultiplier: 0.35, color: '#FFD700' }
};

// 28 格棋盘
const BOARD = [
  // 底行 (0-6), 左→右
  { index: 0, name: '起点', ename: 'GO', type: SPACE_TYPES.CORNER, icon: '🚩', desc: '经过或停留领取 ¥2000' },
  { index: 1, name: '北京', ename: 'Beijing', type: SPACE_TYPES.PROPERTY, price: 600, group: 'brown', icon: '🏮', region: '中国' },
  { index: 2, name: '社区福利', ename: 'Community Chest', type: SPACE_TYPES.COMMUNITY, icon: '📦' },
  { index: 3, name: '东京', ename: 'Tokyo', type: SPACE_TYPES.PROPERTY, price: 600, group: 'brown', icon: '🗼', region: '日本' },
  { index: 4, name: '所得税', ename: 'Income Tax', type: SPACE_TYPES.TAX, icon: '💰', amount: 1500 },
  { index: 5, name: '首尔', ename: 'Seoul', type: SPACE_TYPES.PROPERTY, price: 800, group: 'lightblue', icon: '🏯', region: '韩国' },
  { index: 6, name: '机会', ename: 'Chance', type: SPACE_TYPES.CHANCE, icon: '❓' },
  // 左列 (7-13), 下→上
  { index: 7, name: '监狱', ename: 'Jail', type: SPACE_TYPES.CORNER, icon: '🔒', desc: '坐牢或路过' },
  { index: 8, name: '曼谷', ename: 'Bangkok', type: SPACE_TYPES.PROPERTY, price: 800, group: 'lightblue', icon: '🛕', region: '泰国' },
  { index: 9, name: '新加坡', ename: 'Singapore', type: SPACE_TYPES.PROPERTY, price: 1000, group: 'lightblue', icon: '🏙️', region: '新加坡' },
  { index: 10, name: '社区福利', ename: 'Community Chest', type: SPACE_TYPES.COMMUNITY, icon: '📦' },
  { index: 11, name: '迪拜', ename: 'Dubai', type: SPACE_TYPES.PROPERTY, price: 1200, group: 'pink', icon: '🕌', region: '阿联酋' },
  { index: 12, name: '伊斯坦布尔', ename: 'Istanbul', type: SPACE_TYPES.PROPERTY, price: 1400, group: 'pink', icon: '🏛️', region: '土耳其' },
  { index: 13, name: '机会', ename: 'Chance', type: SPACE_TYPES.CHANCE, icon: '❓' },
  // 顶行 (14-20), 右→左
  { index: 14, name: '免费停车', ename: 'Free Parking', type: SPACE_TYPES.CORNER, icon: '🅿️', desc: '免费休息' },
  { index: 15, name: '莫斯科', ename: 'Moscow', type: SPACE_TYPES.PROPERTY, price: 1600, group: 'orange', icon: '⛪', region: '俄罗斯' },
  { index: 16, name: '伦敦', ename: 'London', type: SPACE_TYPES.PROPERTY, price: 1600, group: 'orange', icon: '🏰', region: '英国' },
  { index: 17, name: '社区福利', ename: 'Community Chest', type: SPACE_TYPES.COMMUNITY, icon: '📦' },
  { index: 18, name: '巴黎', ename: 'Paris', type: SPACE_TYPES.PROPERTY, price: 1800, group: 'orange', icon: '🗼', region: '法国' },
  { index: 19, name: '罗马', ename: 'Rome', type: SPACE_TYPES.PROPERTY, price: 1800, group: 'red', icon: '🏟️', region: '意大利' },
  { index: 20, name: '机会', ename: 'Chance', type: SPACE_TYPES.CHANCE, icon: '❓' },
  // 右列 (21-27), 上→下
  { index: 21, name: '进监狱', ename: 'Go To Jail', type: SPACE_TYPES.GOTO_JAIL, icon: '🚔', desc: '直接进监狱！' },
  { index: 22, name: '纽约', ename: 'New York', type: SPACE_TYPES.PROPERTY, price: 2000, group: 'red', icon: '🗽', region: '美国' },
  { index: 23, name: '洛杉矶', ename: 'Los Angeles', type: SPACE_TYPES.PROPERTY, price: 2200, group: 'red', icon: '🌴', region: '美国' },
  { index: 24, name: '社区福利', ename: 'Community Chest', type: SPACE_TYPES.COMMUNITY, icon: '📦' },
  { index: 25, name: '里约', ename: 'Rio de Janeiro', type: SPACE_TYPES.PROPERTY, price: 2200, group: 'yellow', icon: '🏖️', region: '巴西' },
  { index: 26, name: '超级税', ename: 'Luxury Tax', type: SPACE_TYPES.TAX, icon: '💎', amount: 2000 },
  { index: 27, name: '悉尼', ename: 'Sydney', type: SPACE_TYPES.PROPERTY, price: 2400, group: 'yellow', icon: '🎭', region: '澳大利亚' }
];

// ==================== 机会卡 / 社区福利卡 ====================
function createChanceDeck() {
  return shuffleArray([
    { text: '🚩 前进到起点，领取 ¥2000！', action: 'move_to', pos: 0, bonus: 2000 },
    { text: '🗽 前往纽约观光！', action: 'move_to', pos: 22 },
    { text: '🗼 前往东京开会！', action: 'move_to', pos: 3 },
    { text: '⬅️ 后退3步', action: 'move_back', steps: 3 },
    { text: '🎁 中了彩票！获得 ¥1000', action: 'money', amount: 1000 },
    { text: '💸 交通罚款 ¥500', action: 'money', amount: -500 },
    { text: '🚔 被举报偷税，进监狱！', action: 'go_to_jail' },
    { text: '✈️ 出国旅行奖金 ¥1500', action: 'money', amount: 1500 }
  ]);
}

function createCommunityDeck() {
  return shuffleArray([
    { text: '🎂 生日快乐！获得礼金 ¥1000', action: 'money', amount: 1000 },
    { text: '🏥 支付医疗费 ¥500', action: 'money', amount: -500 },
    { text: '🏦 银行利息 ¥500', action: 'money', amount: 500 },
    { text: '🎓 获得奖学金 ¥1500', action: 'money', amount: 1500 },
    { text: '📚 支付学费 ¥1000', action: 'money', amount: -1000 },
    { text: '📋 收到退税 ¥800', action: 'money', amount: 800 },
    { text: '🔧 房屋维修费 ¥1000', action: 'money', amount: -1000 },
    { text: '🏆 知识竞赛冠军 ¥2000', action: 'money', amount: 2000 }
  ]);
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ==================== 玩家颜色 ====================
const PLAYER_COLORS = ['#E74C3C', '#3498DB', '#2ECC71', '#F39C12'];
const PLAYER_EMOJIS = ['🔴', '🔵', '🟢', '🟡'];

// ==================== 房间存储 ====================
const rooms = new Map();

function createRoom(password) {
  const id = uuidv4().substring(0, 6).toUpperCase();
  const room = {
    id,
    password,
    status: 'waiting',
    players: [],
    hostId: null,
    currentPlayerIndex: 0,
    turnPhase: 'rolling',
    dice: [0, 0],
    doublesCount: 0,
    turnOrder: [],
    spaceOwners: {},
    chanceDeck: createChanceDeck(),
    communityDeck: createCommunityDeck(),
    log: [`🏠 房间 ${id} 已创建，等待玩家加入...`],
    createdAt: Date.now()
  };
  rooms.set(id, room);
  return room;
}

function getRoomSummary(room) {
  return {
    id: room.id,
    status: room.status,
    hostId: room.hostId,
    playerCount: room.players.length,
    players: room.players.map(p => ({
      id: p.id, name: p.name, money: p.money, position: p.position,
      inJail: p.inJail, jailTurns: p.jailTurns, color: p.color, emoji: p.emoji,
      bankrupt: p.bankrupt, connected: p.connected, properties: p.properties,
      canBuy: p.canBuy, canBuyPrice: p.canBuyPrice
    })),
    currentPlayerIndex: room.currentPlayerIndex,
    turnPhase: room.turnPhase,
    dice: room.dice,
    spaceOwners: room.spaceOwners,
    log: room.log.slice(-30)
  };
}

// ==================== 游戏逻辑 ====================

function getRent(space, owner, allOwners) {
  const group = COLOR_GROUPS[space.group];
  const groupSpaces = BOARD.filter(s => s.group === space.group);
  const ownedInGroup = groupSpaces.filter(s => allOwners[s.index] === owner.id).length;
  const hasFullSet = ownedInGroup === groupSpaces.length;
  const rate = hasFullSet ? group.fullSetMultiplier : group.rentMultiplier;
  return Math.floor(space.price * rate);
}

function getActivePlayers(room) {
  return room.players.filter(p => !p.bankrupt && p.connected);
}

function nextPlayerIndex(room) {
  const active = getActivePlayers(room);
  if (active.length <= 1) return -1;
  let next = room.currentPlayerIndex;
  const total = room.players.length;
  for (let i = 0; i < total; i++) {
    next = (next + 1) % total;
    if (!room.players[next].bankrupt && room.players[next].connected) {
      return next;
    }
  }
  return -1;
}

function handleSpace(room, player) {
  const space = BOARD[player.position];
  const log = room.log;

  switch (space.type) {
    case SPACE_TYPES.PROPERTY: {
      const ownerId = room.spaceOwners[space.index];
      if (!ownerId) {
        // 无人拥有 — 触发购买选项
        player.canBuy = true;
        player.canBuyPrice = space.price;
        log.push(`${player.emoji} ${player.name} 到达 ${space.icon} ${space.name}（¥${space.price}），可以购买！`);
      } else if (ownerId !== player.id) {
        // 别人拥有 — 付租金
        const owner = room.players.find(p => p.id === ownerId);
        if (owner && !owner.bankrupt) {
          const rent = getRent(space, owner, room.spaceOwners);
          player.money -= rent;
          owner.money += rent;
          log.push(`${player.emoji} ${player.name} 向 ${owner.name} 支付 ${space.name} 租金 ¥${rent}`);
          if (player.money < 0) {
            handleBankruptcy(room, player);
          }
        }
      }
      // 自己拥有 — 无事
      break;
    }
    case SPACE_TYPES.TAX:
      player.money -= space.amount;
      log.push(`${player.emoji} ${player.name} 缴纳 ${space.name} ¥${space.amount}`);
      if (player.money < 0) {
        handleBankruptcy(room, player);
      }
      break;
    case SPACE_TYPES.CHANCE:
      drawCard(room, player, 'chance');
      break;
    case SPACE_TYPES.COMMUNITY:
      drawCard(room, player, 'community');
      break;
    case SPACE_TYPES.GOTO_JAIL:
      player.position = 7;
      player.inJail = true;
      player.jailTurns = 0;
      log.push(`${player.emoji} ${player.name} 被送进监狱！`);
      break;
    case SPACE_TYPES.CORNER:
      if (space.index === 0) {
        // 精确落在起点也领取 ¥2000
        player.money += 2000;
        log.push(`${player.emoji} ${player.name} 到达起点，领取 ¥2000`);
      }
      break;
  }
}

function drawCard(room, player, deckType) {
  const deck = deckType === 'chance' ? room.chanceDeck : room.communityDeck;
  const card = deck.pop();
  deck.unshift(card); // 循环使用
  const cardLabel = deckType === 'chance' ? '❓ 机会' : '📦 社区福利';
  room.log.push(`${player.emoji} ${player.name} 抽到${cardLabel}：${card.text}`);
  room.lastCard = { playerId: player.id, card, deckType };

  switch (card.action) {
    case 'money':
      player.money += card.amount;
      if (player.money < 0) handleBankruptcy(room, player);
      break;
    case 'move_to': {
      const oldPos = player.position;
      player.position = card.pos;
      if (card.pos < oldPos && card.bonus) {
        player.money += card.bonus;
        room.log.push(`${player.emoji} ${player.name} 经过起点，领取 ¥${card.bonus}`);
      }
      handleSpace(room, player);
      break;
    }
    case 'move_back': {
      player.position = Math.max(0, player.position - card.steps);
      handleSpace(room, player);
      break;
    }
    case 'go_to_jail':
      player.position = 7;
      player.inJail = true;
      player.jailTurns = 0;
      break;
  }
}

function handleBankruptcy(room, player) {
  player.bankrupt = true;
  player.money = 0;
  // 归还所有地产
  Object.keys(room.spaceOwners).forEach(idx => {
    if (room.spaceOwners[idx] === player.id) {
      delete room.spaceOwners[idx];
    }
  });
  room.log.push(`💔 ${player.emoji} ${player.name} 破产了！`);
}

function movePlayer(room, player, steps) {
  const oldPos = player.position;
  let newPos = (oldPos + steps) % BOARD.length;
  // 经过起点
  if (newPos < oldPos && steps > 0) {
    player.money += 2000;
    room.log.push(`${player.emoji} ${player.name} 经过起点，领取 ¥2000`);
  }
  player.position = newPos;
}

function checkWin(room) {
  const active = getActivePlayers(room);
  if (active.length <= 1) {
    room.status = 'finished';
    const winner = active[0];
    if (winner) {
      room.log.push(`🎉🎉🎉 ${winner.emoji} ${winner.name} 赢得比赛！总资产：¥${winner.money}`);
    }
    return true;
  }
  return false;
}

// ==================== Socket.IO 事件 ====================
io.on('connection', (socket) => {
  console.log(`[连接] ${socket.id}`);

  // 创建房间
  socket.on('createRoom', ({ playerName, password }, callback) => {
    try {
      const room = createRoom(password || '');
      const player = {
        id: socket.id,
        name: playerName || 'Player',
        money: 15000,
        position: 0,
        properties: [],
        inJail: false,
        jailTurns: 0,
        color: PLAYER_COLORS[0],
        emoji: PLAYER_EMOJIS[0],
        bankrupt: false,
        connected: true,
        canBuy: false,
        canBuyPrice: 0
      };
      room.players.push(player);
      room.hostId = socket.id;
      room.turnOrder = [socket.id];
      socket.join(room.id);
      socket.data = { roomId: room.id, playerId: socket.id };
      room.log.push(`${player.emoji} ${player.name} 加入了房间`);
      callback({ success: true, room: getRoomSummary(room), playerId: socket.id });
      io.to(room.id).emit('roomUpdate', getRoomSummary(room));
    } catch (e) {
      callback({ success: false, error: e.message });
    }
  });

  // 加入房间
  socket.on('joinRoom', ({ roomId, playerName, password }, callback) => {
    try {
      const room = rooms.get(roomId.toUpperCase());
      if (!room) return callback({ success: false, error: '房间不存在' });
      if (room.password && room.password !== password) return callback({ success: false, error: '密码错误' });
      if (room.status === 'playing') return callback({ success: false, error: '游戏已开始' });
      if (room.players.length >= 4) return callback({ success: false, error: '房间已满（最多4人）' });

      const idx = room.players.length;
      const player = {
        id: socket.id,
        name: playerName || 'Player',
        money: 15000,
        position: 0,
        properties: [],
        inJail: false,
        jailTurns: 0,
        color: PLAYER_COLORS[idx],
        emoji: PLAYER_EMOJIS[idx],
        bankrupt: false,
        connected: true,
        canBuy: false,
        canBuyPrice: 0
      };
      room.players.push(player);
      room.turnOrder.push(socket.id);
      socket.join(room.id);
      socket.data = { roomId: room.id, playerId: socket.id };
      room.log.push(`${player.emoji} ${player.name} 加入了房间`);
      callback({ success: true, room: getRoomSummary(room), playerId: socket.id });
      io.to(room.id).emit('roomUpdate', getRoomSummary(room));
    } catch (e) {
      callback({ success: false, error: e.message });
    }
  });

  // 开始游戏
  socket.on('startGame', (_, callback) => {
    const room = rooms.get(socket.data?.roomId);
    if (!room) return callback?.({ success: false, error: '房间不存在' });
    if (room.hostId !== socket.id) return callback?.({ success: false, error: '只有房主可以开始游戏' });
    if (room.players.length < 2) return callback?.({ success: false, error: '至少需要2名玩家' });

    room.status = 'playing';
    room.currentPlayerIndex = Math.floor(Math.random() * room.players.length);
    room.turnPhase = 'rolling';
    room.log.push('🎲 游戏开始！');
    room.log.push(`轮到 ${room.players[room.currentPlayerIndex].emoji} ${room.players[room.currentPlayerIndex].name} 掷骰子`);
    callback?.({ success: true });
    io.to(room.id).emit('gameStarted', getRoomSummary(room));
  });

  // 掷骰子
  socket.on('rollDice', (_, callback) => {
    const room = rooms.get(socket.data?.roomId);
    if (!room) return callback?.({ success: false, error: '房间不存在' });
    const player = room.players.find(p => p.id === socket.id);
    if (!player || player.id !== room.players[room.currentPlayerIndex]?.id)
      return callback?.({ success: false, error: '还没轮到你' });
    if (room.turnPhase !== 'rolling') return callback?.({ success: false, error: '当前不能掷骰子' });

    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    room.dice = [d1, d2];
    const isDoubles = d1 === d2;

    room.log.push(`🎲 ${player.emoji} ${player.name} 掷出 ${d1} + ${d2} = ${d1 + d2}${isDoubles ? ' (双数！)' : ''}`);

    if (player.inJail) {
      if (isDoubles) {
        player.inJail = false;
        player.jailTurns = 0;
        room.log.push(`🔓 ${player.emoji} ${player.name} 摇出双数，越狱成功！`);
        movePlayer(room, player, d1 + d2);
        handleSpace(room, player);
      } else {
        player.jailTurns++;
        if (player.jailTurns >= 3) {
          player.inJail = false;
          player.jailTurns = 0;
          player.money -= 500;
          room.log.push(`💸 ${player.emoji} ${player.name} 坐满3轮，缴纳 ¥500 保释金出狱`);
          movePlayer(room, player, d1 + d2);
          handleSpace(room, player);
        } else {
          room.log.push(`🔒 ${player.emoji} ${player.name} 第 ${player.jailTurns} 轮未摇出双数，继续坐牢`);
        }
      }
    } else {
      movePlayer(room, player, d1 + d2);
      handleSpace(room, player);
    }

    // 发送状态
    const canBuy = player.canBuy;
    room.turnPhase = 'post_roll';
    io.to(room.id).emit('gameStateUpdate', getRoomSummary(room));

    // 如果不需要购买决策，自动进入下一轮
    if (!canBuy && !checkWin(room)) {
      setTimeout(() => advanceTurn(room), 1500);
    }

    callback?.({ success: true, dice: [d1, d2] });
  });

  // 购买地产
  socket.on('buyProperty', (_, callback) => {
    const room = rooms.get(socket.data?.roomId);
    if (!room) return callback?.({ success: false });
    const player = room.players.find(p => p.id === socket.id);
    if (!player || !player.canBuy) return callback?.({ success: false });

    const space = BOARD[player.position];
    if (player.money < space.price) return callback?.({ success: false, error: '钱不够' });

    player.money -= space.price;
    player.properties.push(space.index);
    room.spaceOwners[space.index] = player.id;
    player.canBuy = false;
    room.log.push(`🏠 ${player.emoji} ${player.name} 购买了 ${space.icon} ${space.name} ¥${space.price}`);

    io.to(room.id).emit('gameStateUpdate', getRoomSummary(room));
    callback?.({ success: true });

    setTimeout(() => advanceTurn(room), 1000);
  });

  // 拒绝购买
  socket.on('skipBuy', () => {
    const room = rooms.get(socket.data?.roomId);
    if (!room) return;
    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;
    player.canBuy = false;
    io.to(room.id).emit('gameStateUpdate', getRoomSummary(room));
    setTimeout(() => advanceTurn(room), 500);
  });

  // 支付保释金
  socket.on('payBail', (_, callback) => {
    const room = rooms.get(socket.data?.roomId);
    if (!room) return callback?.({ success: false });
    const player = room.players.find(p => p.id === socket.id);
    if (!player || !player.inJail) return callback?.({ success: false });
    if (player.money < 500) return callback?.({ success: false, error: '钱不够' });

    player.money -= 500;
    player.inJail = false;
    player.jailTurns = 0;
    room.log.push(`💸 ${player.emoji} ${player.name} 缴纳 ¥500 保释金出狱`);

    io.to(room.id).emit('gameStateUpdate', getRoomSummary(room));
    callback?.({ success: true });
  });

  // 断开连接
  socket.on('disconnect', () => {
    const d = socket.data;
    if (!d || !d.roomId) return;

    const room = rooms.get(d.roomId);
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (player) {
      player.connected = false;
      room.log.push(`📴 ${player.emoji} ${player.name} 断开连接`);
      io.to(room.id).emit('roomUpdate', getRoomSummary(room));
      io.to(room.id).emit('gameStateUpdate', getRoomSummary(room));

      if (room.status === 'playing') {
        checkWin(room);
        if (room.status === 'finished') {
          io.to(room.id).emit('gameOver', getRoomSummary(room));
        } else if (room.players[room.currentPlayerIndex]?.id === socket.id) {
          advanceTurn(room);
        }
      }
    }
  });

  // 重新连接
  socket.on('reconnectPlayer', ({ roomId, playerName }, callback) => {
    const room = rooms.get(roomId.toUpperCase());
    if (!room) return callback?.({ success: false, error: '房间不存在' });

    const player = room.players.find(p => p.name === playerName && !p.connected);
    if (player) {
      player.id = socket.id;
      player.connected = true;
      socket.join(room.id);
      socket.data = { roomId: room.id, playerId: socket.id };
      room.log.push(`📶 ${player.emoji} ${player.name} 重新连接`);
      callback?.({ success: true, room: getRoomSummary(room), playerId: socket.id });
      io.to(room.id).emit('roomUpdate', getRoomSummary(room));
    } else {
      callback?.({ success: false, error: '找不到断开连接的玩家' });
    }
  });
});

// ==================== 回合推进 ====================
function advanceTurn(room) {
  if (room.status !== 'playing') return;

  if (checkWin(room)) {
    io.to(room.id).emit('gameOver', getRoomSummary(room));
    return;
  }

  room.currentPlayerIndex = nextPlayerIndex(room);
  if (room.currentPlayerIndex === -1) {
    room.status = 'finished';
    io.to(room.id).emit('gameOver', getRoomSummary(room));
    return;
  }

  room.turnPhase = 'rolling';
  room.dice = [0, 0];
  room.doublesCount = 0;
  const player = room.players[room.currentPlayerIndex];
  player.canBuy = false;

  room.log.push(`🎯 轮到 ${player.emoji} ${player.name} 掷骰子`);
  io.to(room.id).emit('gameStateUpdate', getRoomSummary(room));
}

// ==================== 启动服务器 ====================
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🎲 大富翁世界之旅 服务器已启动 → http://localhost:${PORT}`);
});

// 定期清理超过2小时的空房间
setInterval(() => {
  const now = Date.now();
  for (const [id, room] of rooms) {
    if (room.players.every(p => !p.connected) && now - room.createdAt > 7200000) {
      rooms.delete(id);
    }
  }
}, 600000);
