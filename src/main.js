import { Input } from './engine/Input.js';
import { Player } from './entities/Player.js';
import { Gem } from './entities/Gem.js';
import { NPC } from './entities/NPC.js';
import { LevelManager } from './level/LevelManager.js';
import { Castle } from './entities/Castle.js';
import { Firework } from './entities/Firework.js';
import { Boss } from './entities/Boss.js';
import { Bird } from './entities/Bird.js';
import { AudioManager } from './engine/AudioManager.js';
import { SuperBanana } from './entities/SuperBanana.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const TILE_SIZE = 64;
canvas.width = 1280;
canvas.height = 640;

const bgImage = new Image();
bgImage.src = '/assets/bg.png';

const input = new Input();
const level = new LevelManager(ctx, TILE_SIZE);
const player = new Player(TILE_SIZE * 2, TILE_SIZE * 6, TILE_SIZE);
const audio = new AudioManager();

// Game State
let currentStage = 1;
let gameWon = false;
let gameOver = false;
let winTimer = 0;
let cameraX = 0;
let gems = [];
let npcs = [];
let birds = [];
let fireworks = [];
let superBananas = [];
let castle = null;
let boss = null;
let gameStarted = false;

const GEM_COLORS = ['#00FFFF', '#FF00FF', '#FFFF00', '#00FF00', '#FF4500', '#1E90FF'];

function getRandomGemColor() {
  return GEM_COLORS[Math.floor(Math.random() * GEM_COLORS.length)];
}

function initLevel(isNextStage = false) {
  if (isNextStage) {
    currentStage++;
    if (currentStage > 8) {
      gameOver = true;
      return;
    }
  }

  // Reset player position
  player.x = TILE_SIZE * 2;
  player.y = TILE_SIZE * 6;
  player.vx = 0;
  player.vy = 0;
  player.isSuper = false;
  player.superTimer = 0;

  cameraX = 0;
  gameWon = false;
  winTimer = 0;
  fireworks = [];
  boss = null;
  birds = [];
  superBananas = [];

  // Scaling difficulty
  const difficultyMultiplier = 1 + (currentStage - 1) * 0.3;

  // Initialize Gems with random colors
  gems = [
    new Gem(TILE_SIZE * 5, TILE_SIZE * 7, TILE_SIZE, getRandomGemColor()),
    new Gem(TILE_SIZE * 15, TILE_SIZE * 3, TILE_SIZE, getRandomGemColor()),
    new Gem(TILE_SIZE * 25, TILE_SIZE * 6, TILE_SIZE, getRandomGemColor()),
    new Gem(TILE_SIZE * 33, TILE_SIZE * 4, TILE_SIZE, getRandomGemColor())
  ];

  // Spawn Super Banana (One per level on a high platform)
  const highPoints = [];
  for (let y = 1; y < 4; y++) {
    for (let x = 10; x < level.width - 10; x++) {
      if (level.getTile(x, y) === 1 || level.getTile(x, y) === 2) {
        if (level.getTile(x, y - 1) === 0) highPoints.push({ x: x * TILE_SIZE, y: (y - 1) * TILE_SIZE });
      }
    }
  }
  if (highPoints.length > 0) {
    const p = highPoints[Math.floor(Math.random() * highPoints.length)];
    superBananas.push(new SuperBanana(p.x, p.y, TILE_SIZE));
  }

  // Multi-Level Monkey Spawning
  npcs = [];
  const validSpawnPoints = [];
  for (let y = 1; y < level.height; y++) {
    for (let x = 8; x < level.width - 5; x++) {
      const tile = level.getTile(x, y);
      const tileAbove = level.getTile(x, y - 1);
      if ((tile === 1 || tile === 2) && tileAbove === 0) {
        validSpawnPoints.push({ x: x * TILE_SIZE, y: (y - 1) * TILE_SIZE });
      }
    }
  }

  const baseCount = 5;
  const growthRate = currentStage === 8 ? 50 : baseCount + Math.pow(currentStage - 1, 2.0);
  const npcCount = Math.floor(growthRate);
  const colors = ['#8B4513', '#A52A2A', '#CD853F', '#D2691E', '#556B2F', '#483D8B', '#000000'];

  for (let i = 0; i < npcCount && validSpawnPoints.length > 0; i++) {
    const rIdx = Math.floor(Math.random() * validSpawnPoints.length);
    const spawn = validSpawnPoints.splice(rIdx, 1)[0];

    const color = colors[Math.floor(Math.random() * colors.length)];
    const scale = 0.5 + Math.random() * 0.7;

    const npc = new NPC(
      spawn.x,
      spawn.y + (1 - scale) * TILE_SIZE,
      TILE_SIZE,
      50 + Math.random() * 200,
      color,
      scale
    );
    npc.speed *= difficultyMultiplier * (1.3 - scale * 0.3);
    npcs.push(npc);
  }

  // Spawn Birds (Flying Hazards)
  const birdCount = Math.floor(currentStage * 1.5);
  for (let i = 0; i < birdCount; i++) {
    birds.push(new Bird(
      TILE_SIZE * (10 + Math.random() * 25),
      TILE_SIZE * (1 + Math.random() * 3),
      TILE_SIZE,
      2 + Math.random() * 2 * difficultyMultiplier
    ));
  }

  // Spawn BOSS at Stage 4 and Stage 8
  if (currentStage === 4 || currentStage === 8) {
    boss = new Boss(TILE_SIZE * 30, TILE_SIZE * 5, TILE_SIZE);
    if (currentStage === 8) {
      boss.width *= 1.2;
      boss.height *= 1.2;
    }
  }

  // Castle at the end
  castle = new Castle(TILE_SIZE * 35, TILE_SIZE * 8, TILE_SIZE);
}

function update() {
  if (!gameStarted) {
    draw();
    requestAnimationFrame(update);
    if (input.isPressed('Space') || input.isPressed('Enter')) {
      gameStarted = true;
      audio.init();
    }
    return;
  }

  if (gameOver) {
    if (Math.random() < 0.2) {
      fireworks.push(new Firework(canvas.width, canvas.height));
      audio.playFirework();
    }
    fireworks.forEach(fw => fw.update());
    draw();
    requestAnimationFrame(update);
    return;
  }

  if (gameWon) {
    winTimer++;
    if (winTimer === 1) audio.playVictory();
    if (Math.random() < 0.1) {
      fireworks.push(new Firework(canvas.width, canvas.height));
      audio.playFirework();
    }
    fireworks.forEach(fw => fw.update());

    if (winTimer > 180) {
      initLevel(true);
    }

    draw();
    requestAnimationFrame(update);
    return;
  }

  player.update(input, level, audio);

  // Win condition
  if (player.x + player.width > castle.x + TILE_SIZE && player.x < castle.x + castle.width - TILE_SIZE) {
    if (!gameWon && (!boss || boss.isDead)) {
      gameWon = true;
      player.score += 1000 * currentStage;
    }
  }

  // Camera follow
  const targetX = player.x - canvas.width / 2 + player.width / 2;
  cameraX += (targetX - cameraX) * 0.1;
  cameraX = Math.max(0, Math.min(cameraX, level.width * TILE_SIZE - canvas.width));

  // Gems collection
  gems.forEach(gem => {
    if (!gem.collected) {
      gem.update();
      const dist = Math.hypot(player.x - gem.x, player.y - gem.y);
      if (dist < TILE_SIZE * 0.8) {
        gem.collected = true;
        player.score += (gem.scale > 1 ? 2000 : 100);
        audio.playGem();
      }
    }
  });

  // Super Banana collection
  superBananas.forEach(sb => {
    if (!sb.collected) {
      sb.update();
      const dist = Math.hypot(player.x - sb.x, player.y - sb.y);
      if (dist < TILE_SIZE * 1.2) {
        sb.collected = true;
        player.isSuper = true;
        player.superTimer = 600; // 10 seconds at 60fps
        player.score += 500;
        audio.playPowerUp();
      }
    }
  });

  // Boss Logic
  if (boss && !boss.isDead) {
    boss.update();
    if (player.x < boss.x + boss.width && player.x + player.width > boss.x &&
      player.y < boss.y + boss.height && player.y + player.height > boss.y) {

      if (player.isSuper || (player.vy > 0 && player.y + player.height < boss.y + boss.height / 2 + player.vy)) {
        if (boss.takeDamage()) {
          player.score += 5000;
          gems.push(new Gem(boss.x + boss.width / 4, boss.y + boss.height / 4, TILE_SIZE, '#FFD700', 2.5));
          audio.playVictory();
        } else {
          audio.playBossHit();
        }
        player.vy = -12;
      } else {
        audio.playHurt();
        initLevel(false);
      }
    }
  }

  // Bird logic
  birds.forEach(bird => {
    if (bird.isDead) return;
    bird.update();
    if (player.x < bird.x + bird.width && player.x + player.width > bird.x &&
      player.y < bird.y + bird.height && player.y + player.height > bird.y) {
      if (player.isSuper || (player.vy > 0 && player.y + player.height < bird.y + bird.height / 2 + player.vy)) {
        bird.isDead = true;
        player.vy = -10;
        player.score += 300;
        gems.push(new Gem(bird.x, bird.y, TILE_SIZE, getRandomGemColor()));
        audio.playStomp();
      } else {
        audio.playHurt();
        initLevel(false);
      }
    }
  });

  // NPC collision
  npcs.forEach(npc => {
    if (npc.isDead) return;
    npc.update(level);
    if (player.x < npc.x + npc.width &&
      player.x + player.width > npc.x &&
      player.y < npc.y + npc.height &&
      player.y + player.height > npc.y) {

      if (player.isSuper || (player.vy > 0 && player.y + player.height < npc.y + npc.height / 2 + player.vy)) {
        npc.isDead = true;
        player.vy = -10;
        player.score += 200;
        gems.push(new Gem(npc.x, npc.y, TILE_SIZE, getRandomGemColor()));
        audio.playStomp();
      } else {
        audio.playHurt();
        initLevel(false);
        player.score = Math.max(0, player.score - 50);
      }
    }
  });

  draw();
  requestAnimationFrame(update);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);

  level.render(cameraX);
  castle.render(ctx, cameraX);
  gems.forEach(gem => gem.render(ctx, cameraX));
  superBananas.forEach(sb => sb.render(ctx, cameraX));
  npcs.forEach(npc => npc.render(ctx, cameraX));
  birds.forEach(bird => bird.render(ctx, cameraX));
  if (boss) boss.render(ctx, cameraX);
  player.render(ctx, cameraX);

  if (!gameStarted) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 40px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NANO BANANA ADVENTURE', canvas.width / 2, canvas.height / 2 - 40);
    ctx.font = '20px "Courier New", monospace';
    ctx.fillText('PRESS SPACE TO START WITH SOUND', canvas.width / 2, canvas.height / 2 + 40);
    ctx.textAlign = 'left';
    return;
  }

  if (gameOver) {
    fireworks.forEach(fw => fw.render(ctx));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 70px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('NANO BANANA KING!', canvas.width / 2, canvas.height / 2 - 40);
    ctx.font = '30px "Courier New", monospace';
    ctx.fillText(`FINAL SCORE: ${player.score.toString().padStart(6, '0')}`, canvas.width / 2, canvas.height / 2 + 30);
    ctx.fillText('STAGE 8 COMPLETED', canvas.width / 2, canvas.height / 2 + 70);
    ctx.textAlign = 'left';
    return;
  }

  if (gameWon) {
    fireworks.forEach(fw => fw.render(ctx));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 60px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('STAGE CLEAR!', canvas.width / 2, canvas.height / 2 - 40);
    ctx.font = '30px "Courier New", monospace';
    ctx.fillText(`NEXT: STAGE ${currentStage + 1}`, canvas.width / 2, canvas.height / 2 + 20);
    ctx.fillText(`TOTAL SCORE: ${player.score.toString().padStart(6, '0')}`, canvas.width / 2, canvas.height / 2 + 70);
    ctx.textAlign = 'left';
    return;
  }

  // HUD
  ctx.fillStyle = '#fff';
  ctx.font = '20px "Courier New", monospace';
  ctx.fillText(`STAGE ${currentStage}`, 20, 40);
  ctx.fillText(`HARVESTED: ${player.score.toString().padStart(6, '0')}`, 20, 70);

  if (player.isSuper) {
    ctx.fillStyle = `hsl(${(Date.now() / 2) % 360}, 100%, 50%)`;
    ctx.fillText(`SUPER MODE: ${Math.ceil(player.superTimer / 60)}s`, 20, 100);
  }

  if (boss && !boss.isDead) {
    ctx.fillStyle = '#FF0000';
    ctx.fillText(currentStage === 8 ? 'FINAL BOSS: KING MONKEY' : 'MID-BOSS: PRINCE MONKEY', canvas.width / 2 - 150, 40);
  }
}

// Start
initLevel();
update();

canvas.addEventListener('click', () => {
  if (!gameStarted) {
    gameStarted = true;
    audio.init();
  }
});
