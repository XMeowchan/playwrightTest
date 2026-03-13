const canvas = document.querySelector("#game-canvas");
const ctx = canvas.getContext("2d");
const startButton = document.querySelector("#start-btn");
const restartButton = document.querySelector("#restart-btn");

const DESIGN_WIDTH = 1280;
const DESIGN_HEIGHT = 720;
const FIXED_STEP = 1 / 60;
const BASE_SEED = 20260312;

const CARD_LIBRARY = {
  strike: {
    id: "strike",
    name: "Strike",
    type: "Attack",
    cost: 1,
    accent: "#d3644f",
    text: ["造成 6 点伤害。"],
    actions: [{ type: "attack", amount: 6 }],
  },
  defend: {
    id: "defend",
    name: "Defend",
    type: "Skill",
    cost: 1,
    accent: "#5c82dd",
    text: ["获得 5 点格挡。"],
    actions: [{ type: "block", amount: 5 }],
  },
  bash: {
    id: "bash",
    name: "Bash",
    type: "Attack",
    cost: 2,
    accent: "#df824a",
    text: ["造成 8 点伤害。", "施加 2 层易伤。"],
    actions: [
      { type: "attack", amount: 8 },
      { type: "status", target: "enemy", status: "vulnerable", amount: 2 },
    ],
  },
  ironWave: {
    id: "ironWave",
    name: "Iron Wave",
    type: "Attack",
    cost: 1,
    accent: "#baa14a",
    text: ["造成 5 点伤害。", "获得 5 点格挡。"],
    actions: [
      { type: "attack", amount: 5 },
      { type: "block", amount: 5 },
    ],
  },
  pommel: {
    id: "pommel",
    name: "Pommel",
    type: "Attack",
    cost: 1,
    accent: "#d9a84c",
    text: ["造成 7 点伤害。", "抽 1 张牌。"],
    actions: [
      { type: "attack", amount: 7 },
      { type: "draw", amount: 1 },
    ],
  },
  quickstep: {
    id: "quickstep",
    name: "Quickstep",
    type: "Skill",
    cost: 0,
    accent: "#4fbeac",
    text: ["获得 4 点格挡。", "抽 1 张牌。"],
    actions: [
      { type: "block", amount: 4 },
      { type: "draw", amount: 1 },
    ],
  },
  twinSlash: {
    id: "twinSlash",
    name: "Twin Slash",
    type: "Attack",
    cost: 1,
    accent: "#cc5953",
    text: ["造成 4 点伤害两次。"],
    actions: [{ type: "attack", amount: 4, hits: 2 }],
  },
  shrugOff: {
    id: "shrugOff",
    name: "Shrug Off",
    type: "Skill",
    cost: 1,
    accent: "#6e92d7",
    text: ["获得 8 点格挡。", "抽 1 张牌。"],
    actions: [
      { type: "block", amount: 8 },
      { type: "draw", amount: 1 },
    ],
  },
  battleRhythm: {
    id: "battleRhythm",
    name: "Battle Rhythm",
    type: "Skill",
    cost: 1,
    accent: "#89c264",
    text: ["获得 1 点力量。", "抽 1 张牌。"],
    actions: [
      { type: "strength", target: "player", amount: 1 },
      { type: "draw", amount: 1 },
    ],
  },
  sear: {
    id: "sear",
    name: "Sear",
    type: "Attack",
    cost: 1,
    accent: "#c96b31",
    text: ["造成 4 点伤害。", "施加 2 层易伤。"],
    actions: [
      { type: "attack", amount: 4 },
      { type: "status", target: "enemy", status: "vulnerable", amount: 2 },
    ],
  },
  heavyBlade: {
    id: "heavyBlade",
    name: "Heavy Blade",
    type: "Attack",
    cost: 2,
    accent: "#ba4d42",
    text: ["造成 15 点伤害。"],
    actions: [{ type: "attack", amount: 15 }],
  },
};

const STARTER_DECK = [
  "strike",
  "strike",
  "strike",
  "strike",
  "defend",
  "defend",
  "defend",
  "bash",
  "ironWave",
  "pommel",
  "quickstep",
];

const REWARD_POOL = ["twinSlash", "shrugOff", "battleRhythm", "sear", "heavyBlade", "ironWave", "pommel"];

const ART_SOURCES = {
  bgVerdant: "./assets/art/bg-verdant.png",
  bgUnderground: "./assets/art/bg-underground.png",
  bgVolcano: "./assets/art/bg-volcano.png",
  hero: "./assets/art/hero-darkman.png",
  enemyBeast: "./assets/art/enemy-beast.png",
  enemyDarkTroll: "./assets/art/enemy-darktroll.png",
  enemyDragon: "./assets/art/enemy-dragon.png",
  iconAttack: "./assets/art/icon-attack.png",
  iconDefend: "./assets/art/icon-defend.png",
  iconMagic: "./assets/art/icon-magic.png",
  cardBackground: "./assets/art/card-background.png",
};

const BATTLES = [
  {
    id: "nightfang-alpha",
    name: "Nightfang Alpha",
    kind: "beast",
    hp: 42,
    backdrop: "bgVerdant",
    aura: "rgba(92, 201, 151, 0.32)",
    enemySprite: { key: "enemyBeast", x: 0, y: 0, w: 65, h: 94 },
    intents: [
      { type: "attack", amount: 7, label: "Rend 7" },
      { type: "blockStrength", block: 6, strength: 1, label: "Stalk 6 / +1" },
      { type: "attack", amount: 5, hits: 2, label: "Pounce 5x2" },
    ],
  },
  {
    id: "gloom-troll",
    name: "Gloom Troll",
    kind: "darkTroll",
    hp: 58,
    backdrop: "bgUnderground",
    aura: "rgba(171, 88, 225, 0.28)",
    enemySprite: { key: "enemyDarkTroll", x: 0, y: 0, w: 79, h: 95 },
    intents: [
      { type: "attackStatus", amount: 10, status: "weak", stacks: 1, label: "Crush 10 + 1 Weak" },
      { type: "blockStrength", block: 5, strength: 2, label: "Hide 5 / +2" },
      { type: "attack", amount: 7, hits: 2, label: "Club Rain 7x2" },
    ],
  },
  {
    id: "ember-wyrm",
    name: "Ember Wyrm",
    kind: "dragon",
    hp: 86,
    backdrop: "bgVolcano",
    aura: "rgba(255, 108, 61, 0.34)",
    enemySprite: { key: "enemyDragon", x: 0, y: 0, w: 116, h: 109, frames: 4 },
    intents: [
      { type: "attack", amount: 16, label: "Inferno 16" },
      { type: "attack", amount: 6, hits: 3, label: "Clawstorm 6x3" },
      { type: "blockStrength", block: 10, strength: 2, label: "Scale Ward 10 / +2" },
    ],
  },
];

const art = loadImages(ART_SOURCES);

const runtime = {
  cardUid: 1,
  lastTimestamp: 0,
  manualStepUntil: 0,
  shake: 0,
  floaters: [],
  sparks: [],
  pointerWorld: { x: -9999, y: -9999 },
  hover: null,
  drag: {
    active: false,
    pointerId: null,
    cardUid: null,
    index: -1,
    moved: false,
    offsetX: 0,
    offsetY: 0,
    x: 0,
    y: 0,
  },
  ui: {
    cards: [],
    buttons: {},
    rewards: [],
    playZone: null,
    enemyRect: null,
  },
};

const state = {
  mode: "title",
  message: "塔顶在呼吸，准备开战。",
  battleIndex: 0,
  turn: 1,
  battleSeed: BASE_SEED,
  deckIds: [...STARTER_DECK],
  rewardChoices: [],
  rewardHeal: 0,
  player: createPlayer(),
  enemy: null,
  hand: [],
  drawPile: [],
  discardPile: [],
  exhaustPile: [],
  turnOwner: null,
  pendingEnemyAction: null,
  pendingPlayerTurn: null,
};

function loadImages(sourceMap) {
  const images = {};
  Object.entries(sourceMap).forEach(([key, src]) => {
    const image = new Image();
    image.decoding = "async";
    image.src = src;
    image.addEventListener("load", render);
    images[key] = image;
  });
  return images;
}

function getImage(key) {
  const image = art[key];
  return image && image.complete ? image : null;
}

function createPlayer() {
  return {
    hp: 72,
    maxHp: 72,
    block: 0,
    energy: 3,
    maxEnergy: 3,
    strength: 0,
    dexterity: 0,
    weak: 0,
    vulnerable: 0,
  };
}

function createRng(seed) {
  let value = seed >>> 0;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let result = Math.imul(value ^ (value >>> 15), 1 | value);
    result ^= result + Math.imul(result ^ (result >>> 7), 61 | result);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function cloneCard(cardId) {
  return {
    ...CARD_LIBRARY[cardId],
    uid: runtime.cardUid++,
  };
}

function shuffle(items) {
  const rng = createRng(state.battleSeed++);
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

function createBattleDeck() {
  return shuffle(state.deckIds.map((cardId) => cloneCard(cardId)));
}

function pickUniqueCards(pool, amount) {
  const rng = createRng(state.battleSeed++);
  const copy = [...pool];
  const picks = [];
  while (copy.length && picks.length < amount) {
    const index = Math.floor(rng() * copy.length);
    picks.push(copy.splice(index, 1)[0]);
  }
  return picks;
}

function createEnemy(battleConfig) {
  return {
    id: battleConfig.id,
    name: battleConfig.name,
    kind: battleConfig.kind,
    palette: battleConfig.palette,
    hp: battleConfig.hp,
    maxHp: battleConfig.hp,
    block: 0,
    strength: 0,
    weak: 0,
    vulnerable: 0,
    intentIndex: 0,
    intents: battleConfig.intents,
    hurtFlash: 0,
  };
}

function currentIntent() {
  if (!state.enemy) {
    return null;
  }
  return state.enemy.intents[state.enemy.intentIndex % state.enemy.intents.length];
}

function currentBattleConfig() {
  return BATTLES[state.battleIndex] || BATTLES[0];
}

function cardPlayable(card) {
  return Boolean(card && card.cost <= state.player.energy && state.turnOwner === "player" && !state.pendingEnemyAction && !state.pendingPlayerTurn);
}

function labelForStatus(status) {
  if (status === "weak") {
    return "虚弱";
  }
  if (status === "vulnerable") {
    return "易伤";
  }
  return status;
}

function syncButtons() {
  startButton.hidden = state.mode !== "title";
  restartButton.hidden = state.mode !== "gameover" && state.mode !== "victory";
}

function startRun() {
  state.mode = "combat";
  state.message = "试炼开启。";
  state.battleIndex = 0;
  state.turn = 1;
  state.battleSeed = BASE_SEED;
  state.deckIds = [...STARTER_DECK];
  state.rewardChoices = [];
  state.rewardHeal = 0;
  state.player = createPlayer();
  beginBattle(0);
}

function beginBattle(index) {
  const battleConfig = BATTLES[index];
  state.mode = "combat";
  state.battleIndex = index;
  state.turn = 1;
  state.hand = [];
  state.discardPile = [];
  state.exhaustPile = [];
  state.drawPile = createBattleDeck();
  state.enemy = createEnemy(battleConfig);
  state.turnOwner = null;
  state.pendingEnemyAction = null;
  state.pendingPlayerTurn = null;
  state.player.block = 0;
  state.player.energy = state.player.maxEnergy;
  state.player.strength = 0;
  state.player.dexterity = 0;
  state.player.weak = 0;
  state.player.vulnerable = 0;
  state.message = `${battleConfig.name} 挡在你面前。`;
  runtime.floaters = [];
  runtime.sparks = [];
  syncButtons();
  startPlayerTurn(true);
}

function startPlayerTurn(isFreshBattle = false) {
  if (!state.enemy || state.enemy.hp <= 0 || state.mode !== "combat") {
    return;
  }
  state.turnOwner = "player";
  state.pendingEnemyAction = null;
  state.pendingPlayerTurn = null;
  state.player.block = 0;
  state.player.energy = state.player.maxEnergy;
  state.message = isFreshBattle ? `${state.enemy.name} 的意图已显现。` : `第 ${state.turn} 回合。你的行动。`;
  drawCards(5);
}

function drawCards(amount) {
  for (let count = 0; count < amount; count += 1) {
    if (!state.drawPile.length && state.discardPile.length) {
      state.drawPile = shuffle(state.discardPile);
      state.discardPile = [];
    }
    if (!state.drawPile.length || state.hand.length >= 9) {
      return;
    }
    state.hand.push(state.drawPile.pop());
  }
}

function discardHand() {
  while (state.hand.length) {
    state.discardPile.push(state.hand.shift());
  }
}

function applyStatus(target, status, amount) {
  target[status] = Math.max(0, (target[status] || 0) + amount);
}

function changeStrength(target, amount) {
  target.strength = Math.max(-3, target.strength + amount);
}

function gainBlock(target, amount) {
  const total = Math.max(0, amount + (target.dexterity || 0));
  target.block += total;
  return total;
}

function spawnFloater(text, x, y, color = "#fff2d3", size = 24) {
  runtime.floaters.push({
    text,
    x,
    y,
    color,
    size,
    life: 1.1,
    maxLife: 1.1,
  });
}

function spawnSparks(x, y, color) {
  const rng = createRng((state.battleSeed += 13));
  for (let index = 0; index < 14; index += 1) {
    runtime.sparks.push({
      x,
      y,
      vx: (rng() - 0.5) * 220,
      vy: -40 - rng() * 130,
      life: 0.55 + rng() * 0.3,
      maxLife: 0.85,
      size: 1.5 + rng() * 5,
      color,
    });
  }
}

function computeAttackDamage(baseAmount, attacker, defender) {
  let damage = Math.max(0, baseAmount + (attacker.strength || 0));
  if (attacker.weak > 0) {
    damage = Math.floor(damage * 0.75);
  }
  if (defender.vulnerable > 0) {
    damage = Math.floor(damage * 1.5);
  }
  return Math.max(0, damage);
}

function takeDamage(target, rawDamage, source) {
  const blocked = Math.min(target.block, rawDamage);
  const damage = Math.max(0, rawDamage - blocked);
  target.block -= blocked;
  target.hp = Math.max(0, target.hp - damage);
  if (source === "player") {
    state.enemy.hurtFlash = 0.25;
    runtime.shake = Math.max(runtime.shake, 10);
    spawnFloater(`-${damage}`, 968, 202, damage > 0 ? "#ffd8af" : "#d2e2ff", 28);
    spawnSparks(952, 252, damage > 0 ? "#f7a250" : "#89a8ff");
  } else {
    runtime.shake = Math.max(runtime.shake, 8);
    spawnFloater(`-${damage}`, 276, 244, damage > 0 ? "#ffb7b7" : "#d2e2ff", 28);
    spawnSparks(332, 286, damage > 0 ? "#d86a57" : "#89a8ff");
  }
  return { blocked, damage };
}

function resolveCard(card) {
  for (const action of card.actions) {
    if (action.type === "attack") {
      const hits = action.hits || 1;
      for (let hit = 0; hit < hits; hit += 1) {
        const damage = computeAttackDamage(action.amount, state.player, state.enemy);
        takeDamage(state.enemy, damage, "player");
        if (state.enemy.hp <= 0) {
          break;
        }
      }
    }

    if (action.type === "block") {
      const block = gainBlock(state.player, action.amount);
      spawnFloater(`+${block} 格挡`, 250, 336, "#bed9ff", 20);
    }

    if (action.type === "draw") {
      drawCards(action.amount);
      spawnFloater(`抽 ${action.amount}`, 520, 520, "#d8ffca", 18);
    }

    if (action.type === "status") {
      const target = action.target === "enemy" ? state.enemy : state.player;
      applyStatus(target, action.status, action.amount);
      spawnFloater(`${labelForStatus(action.status)} +${action.amount}`, 898, 150, "#ffdd92", 18);
    }

    if (action.type === "strength") {
      const target = action.target === "enemy" ? state.enemy : state.player;
      changeStrength(target, action.amount);
      spawnFloater(`力量 +${action.amount}`, 236, 154, "#ffd88a", 18);
    }
  }
}

function playCard(index) {
  if (state.mode !== "combat" || state.turnOwner !== "player" || state.pendingEnemyAction || state.pendingPlayerTurn) {
    return;
  }

  const card = state.hand[index];
  if (!card || card.cost > state.player.energy) {
    return;
  }

  state.player.energy -= card.cost;
  state.hand.splice(index, 1);
  state.discardPile.push(card);
  state.message = `${card.name} 已打出。`;
  resolveCard(card);

  if (state.enemy.hp <= 0) {
    handleBattleWin();
  }
}

function tickDownStatuses(entity) {
  entity.weak = Math.max(0, entity.weak - 1);
  entity.vulnerable = Math.max(0, entity.vulnerable - 1);
}

function endPlayerTurn() {
  if (state.mode !== "combat" || state.turnOwner !== "player" || state.pendingEnemyAction) {
    return;
  }

  discardHand();
  tickDownStatuses(state.player);
  state.turnOwner = "enemy";
  state.enemy.block = 0;
  state.pendingEnemyAction = { timer: 0.85 };
  state.message = `${state.enemy.name} 正在发动 ${currentIntent().label}。`;
}

function resolveEnemyIntent() {
  const intent = currentIntent();
  if (!intent) {
    return;
  }

  if (intent.type === "attack") {
    const hits = intent.hits || 1;
    for (let hit = 0; hit < hits; hit += 1) {
      const damage = computeAttackDamage(intent.amount, state.enemy, state.player);
      takeDamage(state.player, damage, "enemy");
    }
    state.message = `${state.enemy.name} 发动了 ${intent.label}。`;
  }

  if (intent.type === "blockStrength") {
    const block = gainBlock(state.enemy, intent.block);
    changeStrength(state.enemy, intent.strength);
    spawnFloater(`+${block} 格挡`, 968, 274, "#c6d7ff", 20);
    spawnFloater(`力量 +${intent.strength}`, 952, 146, "#ffd699", 18);
    state.message = `${state.enemy.name} 提升了姿态。`;
  }

  if (intent.type === "attackStatus") {
    const damage = computeAttackDamage(intent.amount, state.enemy, state.player);
    takeDamage(state.player, damage, "enemy");
    applyStatus(state.player, intent.status, intent.stacks);
    spawnFloater(`${labelForStatus(intent.status)} +${intent.stacks}`, 248, 178, "#ffcf92", 18);
    state.message = `${state.enemy.name} 留下了额外负面状态。`;
  }

  if (state.player.hp <= 0) {
    handleDefeat();
    return;
  }

  state.enemy.intentIndex = (state.enemy.intentIndex + 1) % state.enemy.intents.length;
  tickDownStatuses(state.enemy);
  state.turn += 1;
  state.pendingEnemyAction = null;
  state.pendingPlayerTurn = { timer: 0.7 };
}

function handleBattleWin() {
  runtime.shake = 0;
  if (state.battleIndex >= BATTLES.length - 1) {
    state.mode = "victory";
    state.rewardChoices = [];
    state.hand = [];
    state.drawPile = [];
    state.discardPile = [];
    state.turnOwner = null;
    state.pendingEnemyAction = null;
    state.pendingPlayerTurn = null;
    state.message = "塔顶守卫倒下，试炼完成。";
    syncButtons();
    return;
  }

  state.mode = "reward";
  state.rewardHeal = 6;
  state.rewardChoices = pickUniqueCards(REWARD_POOL, 3);
  state.hand = [];
  state.drawPile = [];
  state.discardPile = [];
  state.turnOwner = null;
  state.pendingEnemyAction = null;
  state.pendingPlayerTurn = null;
  state.message = "战利品浮现。挑一张牌并回复 6 点生命。";
  syncButtons();
}

function chooseReward(index) {
  if (state.mode !== "reward") {
    return;
  }
  const cardId = state.rewardChoices[index];
  if (!cardId) {
    return;
  }
  state.deckIds.push(cardId);
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + state.rewardHeal);
  state.rewardChoices = [];
  state.rewardHeal = 0;
  beginBattle(state.battleIndex + 1);
}

function handleDefeat() {
  state.mode = "gameover";
  state.turnOwner = null;
  state.pendingEnemyAction = null;
  state.pendingPlayerTurn = null;
  state.hand = [];
  state.message = "试炼熄灭了。再试一次。";
  syncButtons();
}

function resetToTitle() {
  state.mode = "title";
  state.message = "塔顶在呼吸，准备开战。";
  state.battleIndex = 0;
  state.turn = 1;
  state.deckIds = [...STARTER_DECK];
  state.rewardChoices = [];
  state.rewardHeal = 0;
  state.enemy = null;
  state.player = createPlayer();
  state.hand = [];
  state.drawPile = [];
  state.discardPile = [];
  state.exhaustPile = [];
  state.turnOwner = null;
  state.pendingEnemyAction = null;
  state.pendingPlayerTurn = null;
  runtime.floaters = [];
  runtime.sparks = [];
  syncButtons();
}

function update(dt) {
  runtime.shake = Math.max(0, runtime.shake - dt * 20);

  for (let index = runtime.floaters.length - 1; index >= 0; index -= 1) {
    const floater = runtime.floaters[index];
    floater.life -= dt;
    floater.y -= dt * 26;
    if (floater.life <= 0) {
      runtime.floaters.splice(index, 1);
    }
  }

  for (let index = runtime.sparks.length - 1; index >= 0; index -= 1) {
    const spark = runtime.sparks[index];
    spark.life -= dt;
    spark.vy += dt * 260;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    if (spark.life <= 0) {
      runtime.sparks.splice(index, 1);
    }
  }

  if (state.enemy) {
    state.enemy.hurtFlash = Math.max(0, state.enemy.hurtFlash - dt);
  }

  if (state.pendingEnemyAction) {
    state.pendingEnemyAction.timer -= dt;
    if (state.pendingEnemyAction.timer <= 0) {
      resolveEnemyIntent();
    }
  }

  if (state.pendingPlayerTurn) {
    state.pendingPlayerTurn.timer -= dt;
    if (state.pendingPlayerTurn.timer <= 0) {
      startPlayerTurn();
    }
  }
}

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  const displayWidth = Math.max(320, canvas.clientWidth || DESIGN_WIDTH);
  const displayHeight = Math.max(180, canvas.clientHeight || DESIGN_HEIGHT);
  canvas.width = Math.round(displayWidth * ratio);
  canvas.height = Math.round(displayHeight * ratio);
}

function getLayout() {
  const width = canvas.width / (window.devicePixelRatio || 1);
  const height = canvas.height / (window.devicePixelRatio || 1);
  const scale = Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT);
  const offsetX = (width - DESIGN_WIDTH * scale) * 0.5;
  const offsetY = (height - DESIGN_HEIGHT * scale) * 0.5;
  return { scale, offsetX, offsetY };
}

function screenToWorld(x, y) {
  const rect = canvas.getBoundingClientRect();
  const layout = getLayout();
  return {
    x: (x - rect.left - layout.offsetX) / layout.scale,
    y: (y - rect.top - layout.offsetY) / layout.scale,
  };
}

function pointInRect(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function setHover() {
  if (runtime.drag.active) {
    runtime.hover = null;
    return;
  }
  runtime.hover = null;
  for (const card of runtime.ui.cards) {
    if (pointInRect(runtime.pointerWorld, card.rect)) {
      runtime.hover = { type: "card", index: card.index };
      return;
    }
  }

  for (const reward of runtime.ui.rewards) {
    if (pointInRect(runtime.pointerWorld, reward.rect)) {
      runtime.hover = { type: "reward", index: reward.index };
      return;
    }
  }

  for (const [key, rect] of Object.entries(runtime.ui.buttons)) {
    if (pointInRect(runtime.pointerWorld, rect)) {
      runtime.hover = { type: "button", key };
      return;
    }
  }
}

function wrapText(text, maxWidth, font) {
  ctx.save();
  ctx.font = font;
  const lines = [];
  let current = "";
  for (const char of text) {
    const test = current + char;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = char;
    } else {
      current = test;
    }
  }
  if (current) {
    lines.push(current);
  }
  ctx.restore();
  return lines;
}

function roundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawRoundedRect(x, y, w, h, r, fillStyle, strokeStyle = null, lineWidth = 1) {
  roundedRect(x, y, w, h, r);
  ctx.fillStyle = fillStyle;
  ctx.fill();
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawImageCover(image, x, y, w, h, pixelated = false) {
  if (!image) {
    return;
  }
  const sourceRatio = image.width / image.height;
  const targetRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = image.width;
  let sh = image.height;

  if (sourceRatio > targetRatio) {
    sw = image.height * targetRatio;
    sx = (image.width - sw) * 0.5;
  } else {
    sh = image.width / targetRatio;
    sy = (image.height - sh) * 0.5;
  }

  ctx.save();
  ctx.imageSmoothingEnabled = !pixelated;
  ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

function drawSprite(image, source, x, y, w, h, options = {}) {
  if (!image) {
    return;
  }
  const { alpha = 1, pixelated = true, flipX = false } = options;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = !pixelated;
  if (flipX) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    ctx.drawImage(image, source.x, source.y, source.w, source.h, 0, 0, w, h);
  } else {
    ctx.drawImage(image, source.x, source.y, source.w, source.h, x, y, w, h);
  }
  ctx.restore();
}

function drawBackground() {
  const battle = currentBattleConfig();
  const background = getImage(battle.backdrop);
  drawImageCover(background, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT, true);

  const topShade = ctx.createLinearGradient(0, 0, 0, DESIGN_HEIGHT);
  topShade.addColorStop(0, "rgba(8, 10, 16, 0.35)");
  topShade.addColorStop(0.52, "rgba(8, 8, 12, 0.18)");
  topShade.addColorStop(1, "rgba(6, 4, 6, 0.62)");
  ctx.fillStyle = topShade;
  ctx.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

  ctx.fillStyle = battle.aura;
  for (let index = 0; index < 4; index += 1) {
    ctx.beginPath();
    ctx.ellipse(160 + index * 280, 186 + index * 18, 160, 62, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const vignette = ctx.createRadialGradient(640, 300, 150, 640, 340, 860);
  vignette.addColorStop(0, "rgba(255,255,255,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT);

  ctx.fillStyle = "rgba(0, 0, 0, 0.46)";
  ctx.beginPath();
  ctx.ellipse(300, 448, 154, 38, 0, 0, Math.PI * 2);
  ctx.ellipse(942, 434, 166, 40, 0, 0, Math.PI * 2);
  ctx.fill();

  drawPlayer();
  if (state.enemy) {
    drawEnemy(state.enemy);
  }

  for (const spark of runtime.sparks) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, spark.life / spark.maxLife);
    ctx.fillStyle = spark.color;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPlayer() {
  const hero = getImage("hero");
  const aura = ctx.createRadialGradient(272, 326, 10, 272, 326, 170);
  aura.addColorStop(0, "rgba(255, 222, 122, 0.42)");
  aura.addColorStop(1, "rgba(255, 222, 122, 0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(272, 326, 170, 0, Math.PI * 2);
  ctx.fill();

  drawSprite(hero, { x: 0, y: 0, w: 60, h: 80 }, 170, 228, 214, 286, { flipX: false });

  ctx.save();
  ctx.strokeStyle = "rgba(255, 218, 130, 0.4)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(322, 246);
  ctx.lineTo(396, 286);
  ctx.lineTo(320, 324);
  ctx.stroke();
  ctx.restore();
}

function drawEnemy(enemy) {
  const battle = currentBattleConfig();
  const sprite = getImage(battle.enemySprite.key);
  const dropHot = runtime.drag.active && runtime.ui.enemyRect && pointInRect(runtime.pointerWorld, runtime.ui.enemyRect);
  const pulse = 0.85 + Math.sin(performance.now() / 220) * 0.08;
  const frameIndex = enemy.kind === "dragon" ? Math.floor(performance.now() / 180) % (battle.enemySprite.frames || 1) : 0;
  const source = {
    x: battle.enemySprite.x + battle.enemySprite.w * frameIndex,
    y: battle.enemySprite.y,
    w: battle.enemySprite.w,
    h: battle.enemySprite.h,
  };

  runtime.ui.enemyRect = { x: 792, y: 146, w: 288, h: 280 };

  const glow = ctx.createRadialGradient(944, 264, 18, 944, 264, 170);
  glow.addColorStop(0, battle.aura.replace("0.32", "0.65").replace("0.28", "0.58").replace("0.34", "0.68"));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(944, 264, 170, 0, Math.PI * 2);
  ctx.fill();

  if (dropHot) {
    drawRoundedRect(782, 136, 308, 300, 36, "rgba(255, 229, 163, 0.14)", "rgba(255, 229, 163, 0.52)", 4);
  }

  drawSprite(sprite, source, 808, 164, 250, 250, { alpha: enemy.hurtFlash > 0 ? 0.72 : pulse });
}

function drawMessageBar() {
  drawRoundedRect(346, 26, 588, 54, 20, "rgba(18, 11, 8, 0.52)", "rgba(255, 226, 194, 0.13)");
  ctx.fillStyle = "#f2e2c5";
  ctx.font = '500 22px "Palatino Linotype", Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillText(state.message, 640, 60);
  ctx.textAlign = "left";
}

function drawStatusStrip(x, y, entity, alignRight) {
  const statuses = [];
  if (entity.strength) {
    statuses.push(`力量 ${entity.strength}`);
  }
  if (entity.weak) {
    statuses.push(`虚弱 ${entity.weak}`);
  }
  if (entity.vulnerable) {
    statuses.push(`易伤 ${entity.vulnerable}`);
  }
  if (!statuses.length) {
    return;
  }

  ctx.font = '500 16px "Palatino Linotype", Georgia, serif';
  const widths = statuses.map((status) => ctx.measureText(status).width);
  const width = Math.max(...widths) + 26;
  const originX = alignRight ? x + 234 - width : x;
  drawRoundedRect(originX, y, width, 26 + statuses.length * 24, 14, "rgba(14, 8, 6, 0.56)", "rgba(255, 225, 196, 0.1)");
  ctx.fillStyle = "#f2e4c8";
  statuses.forEach((status, index) => {
    ctx.fillText(status, originX + 14, y + 22 + index * 22);
  });
}

function iconForCard(card) {
  if (card.type === "Attack") {
    return "iconAttack";
  }
  if (card.type === "Skill") {
    return "iconDefend";
  }
  return "iconMagic";
}

function iconForIntent(intent) {
  if (intent.type === "blockStrength") {
    return "iconDefend";
  }
  if (intent.type === "attackStatus") {
    return "iconMagic";
  }
  return "iconAttack";
}

function primaryActionValue(card) {
  const attack = card.actions.find((action) => action.type === "attack");
  if (attack) {
    return attack.hits ? `${attack.amount}x${attack.hits}` : String(attack.amount);
  }
  const block = card.actions.find((action) => action.type === "block");
  if (block) {
    return `+${block.amount}`;
  }
  return card.cost === 0 ? "0" : String(card.cost);
}

function drawEnergy() {
  for (let index = 0; index < state.player.maxEnergy; index += 1) {
    const filled = index < state.player.energy;
    const x = 84 + index * 44;
    const y = 560;
    const gradient = ctx.createRadialGradient(x, y, 6, x, y, 20);
    gradient.addColorStop(0, filled ? "#fff5cb" : "#5b5a58");
    gradient.addColorStop(1, filled ? "#f0a13f" : "#34302c");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = filled ? "rgba(255, 229, 181, 0.45)" : "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.fillStyle = "#ebdec7";
  ctx.font = '500 18px "Palatino Linotype", Georgia, serif';
  ctx.fillText("Energy", 64, 595);
}

function drawDeckCounters() {
  const items = [
    { label: "抽牌堆", count: state.drawPile.length, x: 582 },
    { label: "弃牌堆", count: state.discardPile.length, x: 698 },
  ];
  for (const item of items) {
    drawRoundedRect(item.x, 548, 98, 118, 22, "rgba(13, 8, 7, 0.48)", "rgba(255, 228, 194, 0.12)");
    ctx.fillStyle = "#ebddc5";
    ctx.font = '500 18px "Palatino Linotype", Georgia, serif';
    ctx.fillText(item.label, item.x + 16, 584);
    ctx.font = '700 34px "Palatino Linotype", Georgia, serif';
    ctx.fillText(String(item.count), item.x + 34, 632);
  }
}

function drawIntents() {
  if (!state.enemy || state.mode !== "combat") {
    return;
  }
  const intent = currentIntent();
  const box = { x: 972, y: 190, w: 214, h: 82 };
  drawRoundedRect(box.x, box.y, box.w, box.h, 24, "rgba(12, 12, 18, 0.72)", "rgba(255, 231, 183, 0.22)");
  const icon = getImage(iconForIntent(intent));
  if (icon) {
    drawRoundedRect(box.x + 18, box.y + 18, 42, 42, 14, "rgba(255,255,255,0.08)");
    drawSprite(icon, { x: 0, y: 0, w: icon.width, h: icon.height }, box.x + 25, box.y + 24, 28, 28, { pixelated: true });
  }
  ctx.fillStyle = "#f5ecd8";
  ctx.font = '600 20px "Palatino Linotype", Georgia, serif';
  ctx.fillText("Intent", box.x + 74, box.y + 30);
  ctx.font = '500 18px "Palatino Linotype", Georgia, serif';
  ctx.fillStyle = "#f6e5bf";
  ctx.fillText(intent.label, box.x + 74, box.y + 56);
}

function drawHud() {
  drawRoundedRect(44, 28, 318, 124, 28, "rgba(11, 10, 14, 0.68)", "rgba(255, 230, 189, 0.16)");
  drawRoundedRect(914, 28, 318, 124, 28, "rgba(11, 10, 14, 0.68)", "rgba(255, 230, 189, 0.16)");

  const playerRatio = state.player.hp / state.player.maxHp;
  const enemyRatio = state.enemy ? state.enemy.hp / state.enemy.maxHp : 0;

  ctx.fillStyle = "#f8ebcb";
  ctx.font = '700 30px "Palatino Linotype", Georgia, serif';
  ctx.fillText("Ashen Duelist", 76, 72);
  if (state.enemy) {
    ctx.fillText(state.enemy.name, 946, 72);
  }

  drawRoundedRect(74, 88, 258, 20, 10, "rgba(255,255,255,0.08)");
  drawRoundedRect(74, 88, 258 * playerRatio, 20, 10, "#ca4b42");
  drawRoundedRect(944, 88, 258, 20, 10, "rgba(255,255,255,0.08)");
  drawRoundedRect(944, 88, 258 * enemyRatio, 20, 10, "#de6a48");

  ctx.fillStyle = "#f7ebcf";
  ctx.font = '500 18px "Palatino Linotype", Georgia, serif';
  ctx.fillText(`${state.player.hp}/${state.player.maxHp} HP`, 74, 136);
  ctx.fillText(`格挡 ${state.player.block}`, 214, 136);
  if (state.enemy) {
    ctx.fillText(`${state.enemy.hp}/${state.enemy.maxHp} HP`, 944, 136);
    ctx.fillText(`格挡 ${state.enemy.block}`, 1088, 136);
  }

  drawEnergy();
  drawDeckCounters();
  drawIntents();
  drawStatusStrip(74, 152, state.player, false);
  if (state.enemy) {
    drawStatusStrip(950, 152, state.enemy, true);
  }
}

function drawCombatPlayZone() {
  runtime.ui.playZone = { x: 238, y: 116, w: 760, h: 214 };
  const dragging = runtime.drag.active;
  const draggedCard = state.hand.find((card) => card.uid === runtime.drag.cardUid);
  const affordable = dragging && cardPlayable(draggedCard);
  const hot = dragging && (pointInRect(runtime.pointerWorld, runtime.ui.playZone) || pointInRect(runtime.pointerWorld, runtime.ui.enemyRect || runtime.ui.playZone));

  ctx.save();
  ctx.setLineDash([14, 10]);
  drawRoundedRect(
    runtime.ui.playZone.x,
    runtime.ui.playZone.y,
    runtime.ui.playZone.w,
    runtime.ui.playZone.h,
    34,
    hot && affordable ? "rgba(255, 196, 104, 0.12)" : "rgba(8, 10, 16, 0.08)",
    hot && affordable ? "rgba(255, 218, 132, 0.78)" : "rgba(255, 230, 191, 0.2)",
    3,
  );
  ctx.restore();

  ctx.fillStyle = hot && affordable ? "#ffe4a7" : "rgba(255, 236, 208, 0.74)";
  ctx.font = '600 22px "Palatino Linotype", Georgia, serif';
  ctx.textAlign = "center";
  ctx.fillText(dragging ? (hot && affordable ? "松手打出卡牌" : "拖到战场上出牌") : "拖动卡牌到这里出牌", 618, 164);
  ctx.textAlign = "left";
}

function drawCardFace(card, x, y, angle, options = {}) {
  const { hovered = false, dragged = false, playable = false } = options;
  const cardWidth = 170;
  const cardHeight = 228;
  const icon = getImage(iconForCard(card));
  const cosmic = getImage("cardBackground");

  ctx.save();
  ctx.translate(x + cardWidth / 2, y + cardHeight / 2);
  ctx.rotate(angle);
  ctx.translate(-cardWidth / 2, -cardHeight / 2);
  ctx.shadowColor = dragged ? "rgba(255, 191, 102, 0.38)" : "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = dragged ? 28 : hovered ? 18 : 12;
  ctx.shadowOffsetY = dragged ? 20 : 10;
  if (!playable) {
    ctx.globalAlpha = 0.56;
  }

  drawRoundedRect(0, 0, cardWidth, cardHeight, 26, "rgba(24, 18, 22, 0.95)", "rgba(255, 230, 194, 0.18)", 2);
  ctx.save();
  roundedRect(8, 8, cardWidth - 16, cardHeight - 16, 20);
  ctx.clip();
  const artBackground = ctx.createLinearGradient(0, 0, cardWidth, cardHeight);
  artBackground.addColorStop(0, "rgba(255,255,255,0.06)");
  artBackground.addColorStop(1, "rgba(255,255,255,0.01)");
  ctx.fillStyle = artBackground;
  ctx.fillRect(8, 8, cardWidth - 16, cardHeight - 16);
  if (cosmic) {
    drawImageCover(cosmic, 8, 8, cardWidth - 16, cardHeight - 16, false);
    ctx.fillStyle = "rgba(9, 7, 14, 0.54)";
    ctx.fillRect(8, 8, cardWidth - 16, cardHeight - 16);
  }
  ctx.restore();

  drawRoundedRect(14, 14, cardWidth - 28, 42, 16, card.accent);
  drawRoundedRect(18, 66, cardWidth - 36, 78, 18, "rgba(255, 255, 255, 0.08)", "rgba(255, 235, 204, 0.09)");
  if (icon) {
    drawSprite(icon, { x: 0, y: 0, w: icon.width, h: icon.height }, 30, 82, 46, 46, { pixelated: true });
  }

  ctx.fillStyle = "#fff7eb";
  ctx.font = '700 22px "Palatino Linotype", Georgia, serif';
  ctx.fillText(card.name, 24, 41);
  ctx.font = '700 32px "Palatino Linotype", Georgia, serif';
  ctx.fillText(String(card.cost), 126, 42);

  ctx.fillStyle = "rgba(255, 241, 218, 0.92)";
  ctx.font = '700 34px "Palatino Linotype", Georgia, serif';
  ctx.fillText(primaryActionValue(card), 98, 108);
  ctx.font = '600 15px "Palatino Linotype", Georgia, serif';
  ctx.fillText(card.type.toUpperCase(), 98, 130);

  ctx.fillStyle = "#f1e7d3";
  ctx.font = '500 17px "Palatino Linotype", Georgia, serif';
  let textY = 171;
  card.text.forEach((line) => {
    wrapText(line, cardWidth - 34, ctx.font).forEach((wrappedLine) => {
      ctx.fillText(wrappedLine, 18, textY);
      textY += 22;
    });
  });
  ctx.restore();
}

function drawHandCardsV2() {
  runtime.ui.cards = [];
  if (state.mode !== "combat" || !state.hand.length) {
    return;
  }

  drawCombatPlayZone();

  const cardWidth = 170;
  const cardHeight = 228;
  const fanStep = 104;
  const totalWidth = fanStep * (state.hand.length - 1);
  const startX = 640 - totalWidth / 2 - cardWidth / 2;
  const baseY = 458;
  const draggedUid = runtime.drag.active ? runtime.drag.cardUid : null;
  const entries = state.hand.map((card, index) => {
    const hovered = runtime.hover?.type === "card" && runtime.hover.index === index;
    const x = startX + index * fanStep;
    const y = baseY - (hovered ? 18 : 0);
    const angle = (-0.11 * (state.hand.length - 1)) / 2 + index * 0.055;
    return { card, index, hovered, x, y, angle };
  });

  entries
    .filter((entry) => entry.card.uid !== draggedUid)
    .forEach((entry) => {
      const rect = { x: entry.x, y: entry.y, w: cardWidth, h: cardHeight };
      runtime.ui.cards.push({ rect, index: entry.index, uid: entry.card.uid });
      drawCardFace(entry.card, entry.x, entry.y, entry.angle, {
        hovered: entry.hovered,
        playable: cardPlayable(entry.card),
      });
    });

  if (runtime.drag.active) {
    const draggedCard = state.hand.find((card) => card.uid === runtime.drag.cardUid);
    const draggedIndex = state.hand.findIndex((card) => card.uid === runtime.drag.cardUid);
    if (draggedCard && draggedIndex !== -1) {
      runtime.ui.cards.push({
        rect: { x: runtime.drag.x, y: runtime.drag.y, w: cardWidth, h: cardHeight },
        index: draggedIndex,
        uid: draggedCard.uid,
      });
      ctx.save();
      ctx.strokeStyle = "rgba(255, 224, 169, 0.5)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(runtime.drag.x + cardWidth / 2, runtime.drag.y + cardHeight / 2);
      ctx.quadraticCurveTo(runtime.pointerWorld.x, runtime.drag.y - 40, 936, 252);
      ctx.stroke();
      ctx.restore();
      drawCardFace(draggedCard, runtime.drag.x, runtime.drag.y, 0.035, {
        dragged: true,
        playable: cardPlayable(draggedCard),
      });
    }
  }

  const endTurnRect = { x: 1088, y: 546, w: 138, h: 96 };
  runtime.ui.buttons.endTurn = endTurnRect;
  const endTurnEnabled = state.turnOwner === "player" && !state.pendingEnemyAction && !state.pendingPlayerTurn;
  drawRoundedRect(
    endTurnRect.x,
    endTurnRect.y,
    endTurnRect.w,
    endTurnRect.h,
    26,
    endTurnEnabled ? "rgba(247, 161, 72, 0.96)" : "rgba(79, 61, 51, 0.68)",
    endTurnEnabled ? "rgba(255, 228, 192, 0.38)" : "rgba(255,255,255,0.08)",
    2,
  );
  ctx.fillStyle = endTurnEnabled ? "#2d170f" : "#d3c2ad";
  ctx.font = '700 24px "Palatino Linotype", Georgia, serif';
  ctx.fillText("结束回合", 1112, 600);
}

function drawHandCards() {
  runtime.ui.cards = [];
  if (state.mode !== "combat" || !state.hand.length) {
    return;
  }

  const cardWidth = 148;
  const cardHeight = 206;
  const spacing = 126;
  const startX = 190 + Math.max(0, (6 - state.hand.length) * 30);
  const baseY = 474;

  state.hand.forEach((card, index) => {
    const hovered = runtime.hover?.type === "card" && runtime.hover.index === index;
    const playable = card.cost <= state.player.energy && state.turnOwner === "player" && !state.pendingEnemyAction;
    const x = startX + index * spacing;
    const y = baseY - (hovered ? 22 : 0);
    const rect = { x, y, w: cardWidth, h: cardHeight };
    runtime.ui.cards.push({ rect, index });

    ctx.save();
    if (!playable) {
      ctx.globalAlpha = 0.55;
    }
    drawRoundedRect(x, y, cardWidth, cardHeight, 24, "rgba(243, 231, 205, 0.96)", "rgba(90, 60, 42, 0.45)", 2);
    drawRoundedRect(x + 12, y + 12, cardWidth - 24, cardHeight - 24, 20, "#f7f0df");
    drawRoundedRect(x + 14, y + 16, cardWidth - 28, 46, 16, card.accent);
    ctx.fillStyle = "#201713";
    ctx.font = '700 22px "Palatino Linotype", Georgia, serif';
    ctx.fillText(card.name, x + 22, y + 44);
    ctx.fillStyle = "#f7f0df";
    ctx.font = '700 28px "Palatino Linotype", Georgia, serif';
    ctx.fillText(String(card.cost), x + 112, y + 46);
    ctx.fillStyle = "#312722";
    ctx.font = '500 15px "Palatino Linotype", Georgia, serif';
    ctx.fillText(card.type, x + 22, y + 84);
    ctx.fillStyle = "#2d2520";
    ctx.font = '500 18px "Palatino Linotype", Georgia, serif';
    let textY = y + 118;
    card.text.forEach((line) => {
      wrapText(line, cardWidth - 38, ctx.font).forEach((wrappedLine) => {
        ctx.fillText(wrappedLine, x + 20, textY);
        textY += 24;
      });
    });
    ctx.restore();
  });

  const endTurnRect = { x: 1092, y: 548, w: 132, h: 92 };
  runtime.ui.buttons.endTurn = endTurnRect;
  const endTurnEnabled = state.turnOwner === "player" && !state.pendingEnemyAction && !state.pendingPlayerTurn;
  drawRoundedRect(
    endTurnRect.x,
    endTurnRect.y,
    endTurnRect.w,
    endTurnRect.h,
    24,
    endTurnEnabled ? "rgba(228, 143, 78, 0.92)" : "rgba(79, 61, 51, 0.68)",
    endTurnEnabled ? "rgba(255, 228, 192, 0.32)" : "rgba(255,255,255,0.08)",
    2,
  );
  ctx.fillStyle = endTurnEnabled ? "#2d170f" : "#d3c2ad";
  ctx.font = '700 24px "Palatino Linotype", Georgia, serif';
  ctx.fillText("结束回合", 1116, 600);
}

function drawTitleScreenV2() {
  drawRoundedRect(74, 88, 512, 286, 34, "rgba(8, 9, 13, 0.7)", "rgba(255, 230, 194, 0.16)");
  ctx.fillStyle = "#f7ecd4";
  ctx.font = '700 62px "Palatino Linotype", Georgia, serif';
  ctx.fillText("Spirefall", 116, 172);
  ctx.font = '500 24px "Palatino Linotype", Georgia, serif';
  ctx.fillStyle = "#dcccc0";
  ctx.fillText("把卡牌拖向战场，做一版更有手感的尖塔式战斗。", 116, 214);
  ctx.fillStyle = "#f1e3c5";
  ctx.font = '700 24px "Palatino Linotype", Georgia, serif';
  ctx.fillText("如何操作", 116, 262);
  ctx.font = '500 21px "Palatino Linotype", Georgia, serif';
  ctx.fillStyle = "#dbc5a3";
  ctx.fillText("拖拽卡牌到战场上出牌，或直接点按快速打出。", 116, 298);
  ctx.fillText("按空格结束回合，按 F 切换全屏。", 116, 330);

  drawRoundedRect(770, 86, 398, 292, 34, "rgba(8, 9, 13, 0.68)", "rgba(255, 230, 194, 0.16)");
  ctx.fillStyle = "#f7ecd4";
  ctx.font = '700 32px "Palatino Linotype", Georgia, serif';
  ctx.fillText("三层试炼", 812, 136);
  ctx.font = '500 22px "Palatino Linotype", Georgia, serif';
  ctx.fillStyle = "#e8d7b4";
  ctx.fillText("1. Nightfang Alpha", 812, 190);
  ctx.fillText("2. Gloom Troll", 812, 228);
  ctx.fillText("3. Ember Wyrm", 812, 266);
  ctx.fillStyle = "#d7c6a9";
  ctx.fillText("每场战斗后获得 1 张新卡，并回复 6 点生命。", 812, 326);
}

function drawTitleScreen() {
  drawRoundedRect(116, 120, 458, 308, 32, "rgba(14, 9, 8, 0.48)", "rgba(255, 226, 194, 0.14)");
  ctx.fillStyle = "#f5e7cb";
  ctx.font = '700 54px "Palatino Linotype", Georgia, serif';
  ctx.fillText("Spirefall", 156, 192);
  ctx.font = '500 24px "Palatino Linotype", Georgia, serif';
  ctx.fillStyle = "#e5cfaa";
  ctx.fillText("一场灵感来自杀戮尖塔 2 的网页战斗样机。", 158, 236);
  ctx.font = '500 22px "Palatino Linotype", Georgia, serif';
  ctx.fillStyle = "#f0debf";
  ctx.fillText("玩法", 158, 286);
  ctx.fillStyle = "#dec6a0";
  ctx.fillText("点击卡牌出牌，观察敌人意图，再点结束回合。", 158, 322);
  ctx.fillText("连赢三场后登顶。按 F 键切换全屏。", 158, 356);

  drawRoundedRect(790, 118, 320, 250, 30, "rgba(20, 12, 16, 0.46)", "rgba(212, 196, 255, 0.13)");
  ctx.fillStyle = "#efe7ff";
  ctx.font = '700 30px "Palatino Linotype", Georgia, serif';
  ctx.fillText("本次试炼", 818, 166);
  ctx.font = '500 20px "Palatino Linotype", Georgia, serif';
  ctx.fillStyle = "#d8ccf3";
  ctx.fillText("1. Ivory Sentry", 818, 214);
  ctx.fillText("2. Ash Basilisk", 818, 248);
  ctx.fillText("3. Spire Warden", 818, 282);
  ctx.fillText("每战后可补进新卡并回复 6 点生命。", 818, 330);
}

function drawRewardScreen() {
  runtime.ui.rewards = [];
  drawRoundedRect(178, 84, 924, 96, 32, "rgba(17, 10, 9, 0.52)", "rgba(255, 224, 196, 0.14)");
  ctx.fillStyle = "#f5e7cc";
  ctx.font = '700 42px "Palatino Linotype", Georgia, serif';
  ctx.fillText("战利品出现", 218, 142);
  ctx.font = '500 21px "Palatino Linotype", Georgia, serif';
  ctx.fillStyle = "#e1d0b4";
  ctx.fillText("选 1 张牌加入牌组，并回复 6 点生命。", 218, 172);

  const cardWidth = 220;
  const cardHeight = 288;
  const gap = 36;
  const startX = 170;
  state.rewardChoices.forEach((cardId, index) => {
    const card = CARD_LIBRARY[cardId];
    const hovered = runtime.hover?.type === "reward" && runtime.hover.index === index;
    const x = startX + index * (cardWidth + gap);
    const y = hovered ? 238 : 252;
    const rect = { x, y, w: cardWidth, h: cardHeight };
    runtime.ui.rewards.push({ rect, index, cardId });
    drawRoundedRect(x, y, cardWidth, cardHeight, 26, "rgba(244, 232, 205, 0.96)", "rgba(90, 60, 42, 0.4)", 2);
    drawRoundedRect(x + 16, y + 18, cardWidth - 32, 58, 18, card.accent);
    ctx.fillStyle = "#fff6e7";
    ctx.font = '700 32px "Palatino Linotype", Georgia, serif';
    ctx.fillText(card.name, x + 24, y + 56);
    ctx.fillStyle = "#1d1714";
    ctx.font = '700 40px "Palatino Linotype", Georgia, serif';
    ctx.fillText(String(card.cost), x + cardWidth - 48, y + 56);
    ctx.fillStyle = "#2b221e";
    ctx.font = '500 18px "Palatino Linotype", Georgia, serif';
    ctx.fillText(card.type, x + 26, y + 100);
    ctx.font = '500 21px "Palatino Linotype", Georgia, serif';
    let textY = y + 142;
    card.text.forEach((line) => {
      wrapText(line, cardWidth - 42, ctx.font).forEach((wrapped) => {
        ctx.fillText(wrapped, x + 22, textY);
        textY += 28;
      });
    });
  });
}

function drawEndScreen(mode) {
  runtime.ui.buttons.restartCanvas = { x: 498, y: 514, w: 284, h: 78 };
  drawRoundedRect(224, 118, 832, 332, 34, "rgba(14, 10, 8, 0.58)", "rgba(255, 225, 196, 0.14)");
  ctx.fillStyle = "#f6ead0";
  ctx.font = '700 54px "Palatino Linotype", Georgia, serif';
  ctx.fillText(mode === "victory" ? "塔顶已破" : "试炼熄灭", 304, 208);
  ctx.font = '500 24px "Palatino Linotype", Georgia, serif';
  ctx.fillStyle = "#dcc6a1";
  if (mode === "victory") {
    ctx.fillText(`你带着 ${state.player.hp} 点生命完成了三战。`, 304, 266);
    ctx.fillText(`最终牌组共 ${state.deckIds.length} 张。`, 304, 302);
  } else {
    ctx.fillText("这次没能登顶，但牌组节奏已经成形。", 304, 266);
    ctx.fillText("重新开始会重置牌组与奖励序列。", 304, 302);
  }
  drawRoundedRect(498, 514, 284, 78, 24, "rgba(242, 157, 74, 0.92)", "rgba(255, 229, 192, 0.3)", 2);
  ctx.fillStyle = "#27160e";
  ctx.font = '700 28px "Palatino Linotype", Georgia, serif';
  ctx.fillText("回到起点", 580, 560);
}

function render() {
  resizeCanvas();
  const layout = getLayout();
  const ratio = window.devicePixelRatio || 1;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(ratio, ratio);
  ctx.translate(layout.offsetX, layout.offsetY);
  ctx.scale(layout.scale, layout.scale);

  const shakeX = runtime.shake ? (Math.random() - 0.5) * runtime.shake : 0;
  const shakeY = runtime.shake ? (Math.random() - 0.5) * runtime.shake * 0.7 : 0;
  ctx.translate(shakeX, shakeY);

  runtime.ui.buttons = {};
  runtime.ui.rewards = [];
  runtime.ui.cards = [];
  runtime.ui.playZone = null;
  runtime.ui.enemyRect = null;

  drawBackground();
  drawMessageBar();

  if (state.mode === "title") {
    drawTitleScreenV2();
  }

  if (state.mode === "combat") {
    drawRoundedRect(72, 444, 1136, 232, 36, "rgba(8, 6, 6, 0.34)", "rgba(255, 223, 194, 0.08)");
    drawHud();
    drawHandCardsV2();
  }

  if (state.mode === "reward") {
    drawHud();
    drawRewardScreen();
  }

  if (state.mode === "gameover" || state.mode === "victory") {
    drawHud();
    drawEndScreen(state.mode);
  }

  for (const floater of runtime.floaters) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, floater.life / floater.maxLife);
    ctx.fillStyle = floater.color;
    ctx.font = `700 ${floater.size}px "Palatino Linotype", Georgia, serif`;
    ctx.fillText(floater.text, floater.x, floater.y);
    ctx.restore();
  }

  ctx.restore();
  setHover();
}

function updatePointerPosition(event) {
  runtime.pointerWorld = screenToWorld(event.clientX, event.clientY);
}

function beginCardDrag(event) {
  if (state.mode !== "combat" || runtime.hover?.type !== "card") {
    return false;
  }
  const cardIndex = runtime.hover.index;
  const card = state.hand[cardIndex];
  const cardRect = runtime.ui.cards.find((entry) => entry.index === cardIndex)?.rect;
  if (!card || !cardRect || !cardPlayable(card)) {
    return false;
  }

  runtime.drag.active = true;
  runtime.drag.pointerId = event.pointerId;
  runtime.drag.cardUid = card.uid;
  runtime.drag.index = cardIndex;
  runtime.drag.moved = false;
  runtime.drag.offsetX = runtime.pointerWorld.x - cardRect.x;
  runtime.drag.offsetY = runtime.pointerWorld.y - cardRect.y;
  runtime.drag.x = cardRect.x;
  runtime.drag.y = cardRect.y;
  canvas.setPointerCapture?.(event.pointerId);
  runtime.hover = null;
  return true;
}

function updateDragPosition() {
  if (!runtime.drag.active) {
    return;
  }
  const nextX = runtime.pointerWorld.x - runtime.drag.offsetX;
  const nextY = runtime.pointerWorld.y - runtime.drag.offsetY;
  if (Math.abs(nextX - runtime.drag.x) > 6 || Math.abs(nextY - runtime.drag.y) > 6) {
    runtime.drag.moved = true;
  }
  runtime.drag.x = nextX;
  runtime.drag.y = nextY;
}

function clearDragState() {
  runtime.drag.active = false;
  runtime.drag.pointerId = null;
  runtime.drag.cardUid = null;
  runtime.drag.index = -1;
  runtime.drag.moved = false;
}

function releasePointerAction() {
  if (runtime.drag.active) {
    const cardIndex = state.hand.findIndex((card) => card.uid === runtime.drag.cardUid);
    const dropHot = pointInRect(runtime.pointerWorld, runtime.ui.playZone || { x: -1, y: -1, w: 0, h: 0 })
      || pointInRect(runtime.pointerWorld, runtime.ui.enemyRect || { x: -1, y: -1, w: 0, h: 0 });
    const shouldPlay = cardIndex !== -1 && cardPlayable(state.hand[cardIndex]) && (dropHot || !runtime.drag.moved);
    clearDragState();
    if (shouldPlay) {
      playCard(cardIndex);
    }
    return;
  }

  handleCanvasClick();
}

function handleCanvasClick() {
  if (state.mode === "combat") {
    if (runtime.hover?.type === "card") {
      playCard(runtime.hover.index);
      return;
    }
    if (runtime.hover?.type === "button" && runtime.hover.key === "endTurn") {
      endPlayerTurn();
    }
  }

  if (state.mode === "reward" && runtime.hover?.type === "reward") {
    chooseReward(runtime.hover.index);
  }

  if ((state.mode === "victory" || state.mode === "gameover") && runtime.hover?.type === "button") {
    resetToTitle();
  }
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    return document.exitFullscreen();
  }
  return canvas.requestFullscreen();
}

function handleKeyDown(event) {
  if (event.code === "KeyF") {
    toggleFullscreen();
  }

  if ((state.mode === "title" || state.mode === "victory" || state.mode === "gameover") && (event.code === "Enter" || event.code === "Space")) {
    event.preventDefault();
    if (state.mode === "title") {
      startRun();
    } else {
      resetToTitle();
    }
  }

  if (state.mode === "combat" && event.code === "Space") {
    event.preventDefault();
    endPlayerTurn();
  }
}

canvas.addEventListener("pointermove", (event) => {
  updatePointerPosition(event);
  if (runtime.drag.active) {
    updateDragPosition();
  } else {
    setHover();
  }
});

canvas.addEventListener("pointerleave", () => {
  runtime.pointerWorld = { x: -9999, y: -9999 };
  if (!runtime.drag.active) {
    runtime.hover = null;
  }
});

canvas.addEventListener("pointerdown", (event) => {
  updatePointerPosition(event);
  setHover();
  beginCardDrag(event);
});

canvas.addEventListener("pointerup", (event) => {
  updatePointerPosition(event);
  releasePointerAction();
  setHover();
});

canvas.addEventListener("pointercancel", () => {
  clearDragState();
});

canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
});
window.addEventListener("keydown", handleKeyDown);
window.addEventListener("resize", render);
document.addEventListener("fullscreenchange", render);

startButton.addEventListener("click", () => {
  startRun();
  syncButtons();
});

restartButton.addEventListener("click", resetToTitle);

function stepFixed(frames) {
  for (let index = 0; index < frames; index += 1) {
    update(FIXED_STEP);
  }
  render();
}

window.advanceTime = async (ms) => {
  runtime.manualStepUntil = performance.now() + 400;
  const frames = Math.max(1, Math.round(ms / (1000 / 60)));
  stepFixed(frames);
};

window.render_game_to_text = () => {
  const hand = runtime.ui.cards.map((card, index) => ({
    index,
    name: state.hand[index]?.name,
    cost: state.hand[index]?.cost,
    center: {
      x: Math.round(card.rect.x + card.rect.w / 2),
      y: Math.round(card.rect.y + card.rect.h / 2),
    },
    playable: Boolean(state.hand[index] && state.hand[index].cost <= state.player.energy && state.turnOwner === "player"),
  }));

  const rewardChoices = state.rewardChoices.map((cardId, index) => ({
    index,
    name: CARD_LIBRARY[cardId].name,
    cost: CARD_LIBRARY[cardId].cost,
    center: runtime.ui.rewards[index]
      ? {
          x: Math.round(runtime.ui.rewards[index].rect.x + runtime.ui.rewards[index].rect.w / 2),
          y: Math.round(runtime.ui.rewards[index].rect.y + runtime.ui.rewards[index].rect.h / 2),
        }
      : null,
  }));

  return JSON.stringify({
    coordinateSystem: "origin top-left, x right, y down, coordinates use 1280x720 design space",
    mode: state.mode,
    battleIndex: state.battleIndex,
    battleCount: BATTLES.length,
    turn: state.turn,
    player: {
      hp: state.player.hp,
      maxHp: state.player.maxHp,
      block: state.player.block,
      energy: state.player.energy,
      maxEnergy: state.player.maxEnergy,
      strength: state.player.strength,
      weak: state.player.weak,
      vulnerable: state.player.vulnerable,
    },
    enemy: state.enemy
      ? {
          name: state.enemy.name,
          hp: state.enemy.hp,
          maxHp: state.enemy.maxHp,
          block: state.enemy.block,
          strength: state.enemy.strength,
          weak: state.enemy.weak,
          vulnerable: state.enemy.vulnerable,
          intent: currentIntent()?.label || null,
        }
      : null,
    piles: {
      draw: state.drawPile.length,
      discard: state.discardPile.length,
      exhaust: state.exhaustPile.length,
    },
    hand,
    rewardChoices,
    buttons: {
      startVisible: state.mode === "title",
      restartVisible: state.mode === "gameover" || state.mode === "victory",
      endTurnCenter: runtime.ui.buttons.endTurn
        ? {
            x: Math.round(runtime.ui.buttons.endTurn.x + runtime.ui.buttons.endTurn.w / 2),
            y: Math.round(runtime.ui.buttons.endTurn.y + runtime.ui.buttons.endTurn.h / 2),
          }
        : null,
      restartCenter: runtime.ui.buttons.restartCanvas
        ? {
            x: Math.round(runtime.ui.buttons.restartCanvas.x + runtime.ui.buttons.restartCanvas.w / 2),
            y: Math.round(runtime.ui.buttons.restartCanvas.y + runtime.ui.buttons.restartCanvas.h / 2),
        }
        : null,
    },
    drag: runtime.drag.active
      ? {
          cardUid: runtime.drag.cardUid,
          position: { x: Math.round(runtime.drag.x), y: Math.round(runtime.drag.y) },
        }
      : null,
    playZoneCenter: runtime.ui.playZone
      ? {
          x: Math.round(runtime.ui.playZone.x + runtime.ui.playZone.w / 2),
          y: Math.round(runtime.ui.playZone.y + runtime.ui.playZone.h / 2),
        }
      : null,
    message: state.message,
  });
};

function frame(timestamp) {
  if (!runtime.lastTimestamp) {
    runtime.lastTimestamp = timestamp;
  }
  const deltaSeconds = Math.min(0.05, (timestamp - runtime.lastTimestamp) / 1000 || FIXED_STEP);
  runtime.lastTimestamp = timestamp;
  if (timestamp > runtime.manualStepUntil) {
    update(deltaSeconds);
  }
  render();
  requestAnimationFrame(frame);
}

syncButtons();
render();
requestAnimationFrame(frame);
