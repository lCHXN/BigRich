# 🌍 大富翁世界之旅

多人联机大富翁网页游戏，最多4人同时对战，世界城市主题。

## 🎮 游戏特色

- **28格世界棋盘**：北京、东京、纽约、巴黎等12座世界名城
- **最多4人联机**：房主创建房间，其他人输入密码加入
- **经典大富翁机制**：掷骰子、买地产、付租金、机会卡、社区福利、监狱
- **颜色组策略**：集齐同色地产，租金翻倍！

## 🚀 快速部署

### 📦 Netlify 一键部署（推荐 · 完全免费）

游戏已改造为 **P2P 架构**（PeerJS WebRTC），纯静态文件，无需任何后端服务器。

**三步上线：**

1. 打开 [netlify.com](https://app.netlify.com)，用 **GitHub 登录**
2. 点击 **"Add new site"** → **"Import an existing project"** → 选择 GitHub
3. 授权并选择 `lCHXN/BigRich` 仓库，设置：
   - **Publish directory**: `public`
   - **Build command**: 留空（纯静态，不需要构建）
4. 点 **Deploy site**，几秒后即可访问！

> 🎉 零成本 · 零服务器 · WebRTC P2P 直连，房主浏览器就是服务器。

或者直接在 Netlify 拖拽 `public/` 文件夹上传也行！

### 🛠 本地运行

```bash
npm install
node server.js
# 打开 http://localhost:3000（Express 提供静态文件服务）
```

也可以直接用任意静态服务器打开 `public/` 目录，比如 VS Code 的 Live Server 插件。

## 🎲 玩法说明

1. 打开网站，点击「创建房间」，输入昵称和密码
2. 将房间号和密码发给朋友，他们点击「加入房间」
3. 房主点击「开始游戏」
4. 轮流掷骰子，走到地产可选购买
5. 别人走到你的地产需要付租金
6. 集齐同一颜色组的所有地产，租金大幅提升
7. 最终资产最多的玩家获胜！

## 🃏 特殊格子

- 🚩 **起点**：经过/停留领取 ¥2000
- 📦 **社区福利**：抽取随机事件卡
- ❓ **机会**：抽取随机事件卡
- 💰 **所得税**：缴纳 ¥1500
- 💎 **超级税**：缴纳 ¥2000
- 🔒 **监狱**：掷双数或支付 ¥500 保释金出狱
- 🅿️ **免费停车**：休息一下
- 🚔 **进监狱**：直接被送去坐牢

## 🛠 本地运行

```bash
npm install
node server.js
# 打开 http://localhost:3000
```

## 📁 项目结构

```
big-rich/
├── server.js        # Express 本地服务器（可选，用于本地开发）
├── package.json
├── public/          # → 部署到 Netlify 的目录
│   ├── index.html   # 游戏页面（加载 PeerJS CDN）
│   ├── style.css    # 深色主题样式
│   └── game.js      # P2P 游戏逻辑 + Canvas 棋盘绘制
├── .gitignore
└── README.md
```

## 🔗 技术架构

- **P2P 通信**: [PeerJS](https://peerjs.com) (WebRTC Data Channels)
- **游戏逻辑**: 房主浏览器运行（无需后端服务器）
- **棋盘渲染**: HTML5 Canvas
- **部署**: Netlify 纯静态托管
- **玩家数**: 1-4 人
