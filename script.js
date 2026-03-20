const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 400;
canvas.height = 400;

let snake, direction, food, score, speed;
let gameRunning = false;

const notif = document.getElementById("notif");

/* ===== FIX SCROLL (PENTING) ===== */
document.body.style.overflowY = "auto";

/* ===== LEADERBOARD ===== */
function loadScore() {
  const list = document.getElementById("leaderboard");
  list.innerHTML = "";

  let scores = JSON.parse(localStorage.getItem("snakeScore")) || [];

  scores.slice(0,5).forEach(s => {
    let li = document.createElement("li");
    li.innerText = s;
    list.appendChild(li);
  });
}
loadScore();

/* ===== START GAME ===== */
function startGame(lv) {
  speed = lv;

  // SCROLL AMAN (FIX)
  document.getElementById("game").scrollIntoView({
    behavior: "smooth"
  });

  setTimeout(() => {
    initGame();
  }, 600);
}

/* ===== INIT GAME ===== */
function initGame() {
  snake = [{ x: 200, y: 200 }];
  direction = "RIGHT";
  food = randomFood();
  score = 0;
  gameRunning = true;

  requestAnimationFrame(loop);
}

/* ===== FOOD ===== */
function randomFood() {
  return {
    x: Math.floor(Math.random() * 20) * 20,
    y: Math.floor(Math.random() * 20) * 20
  };
}

/* ===== NOTIF ===== */
function showNotif(text) {
  notif.innerText = text;
  notif.classList.add("show");

  setTimeout(() => notif.classList.remove("show"), 800);
}

/* ===== KEYBOARD ===== */
document.addEventListener("keydown", e => {
  if (!gameRunning) return;

  if (e.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  if (e.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
  if (e.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  if (e.key === "ArrowDown" && direction !== "UP") direction = "DOWN";
});

/* ===== JOYSTICK ===== */
const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

let joyActive = false;

joystick.addEventListener("touchstart", () => joyActive = true);

joystick.addEventListener("touchend", () => {
  joyActive = false;
  stick.style.left = "30px";
  stick.style.top = "30px";
});

joystick.addEventListener("touchmove", (e) => {
  if (!joyActive || !gameRunning) return;

  const rect = joystick.getBoundingClientRect();
  const touch = e.touches[0];

  let x = touch.clientX - rect.left - rect.width / 2;
  let y = touch.clientY - rect.top - rect.height / 2;

  const max = rect.width / 2 - 20;
  const dist = Math.sqrt(x*x + y*y);

  if (dist > max) {
    x = (x/dist)*max;
    y = (y/dist)*max;
  }

  stick.style.left = rect.width/2 - 20 + x + "px";
  stick.style.top = rect.height/2 - 20 + y + "px";

  if (Math.abs(x) > Math.abs(y)) {
    if (x > 10 && direction !== "LEFT") direction = "RIGHT";
    else if (x < -10 && direction !== "RIGHT") direction = "LEFT";
  } else {
    if (y > 10 && direction !== "UP") direction = "DOWN";
    else if (y < -10 && direction !== "DOWN") direction = "UP";
  }
});

/* ===== GAME LOOP ===== */
function loop() {
  if (!gameRunning) return;

  setTimeout(() => {
    ctx.clearRect(0,0,400,400);

    // snake
    snake.forEach((s,i)=>{
      ctx.beginPath();
      ctx.fillStyle = i===0 ? "#00ff88" : "#007744";
      ctx.arc(s.x+10, s.y+10, 8, 0, Math.PI*2);
      ctx.fill();
    });

    // food
    ctx.fillText("🐭", food.x, food.y+15);

    let head = {...snake[0]};

    if(direction==="LEFT") head.x-=20;
    if(direction==="RIGHT") head.x+=20;
    if(direction==="UP") head.y-=20;
    if(direction==="DOWN") head.y+=20;

    // makan
    if(head.x===food.x && head.y===food.y){
      score++;
      showNotif("🍖 Makan!");
      food = randomFood();
    } else {
      snake.pop();
    }

    // mati
    if(
      head.x<0||head.y<0||
      head.x>=400||head.y>=400||
      snake.some(s=>s.x===head.x&&s.y===head.y)
    ){
      showNotif("💀 Game Over");

      let scores = JSON.parse(localStorage.getItem("snakeScore")) || [];
      scores.push(score);
      scores.sort((a,b)=>b-a);
      localStorage.setItem("snakeScore", JSON.stringify(scores));

      gameRunning = false;

      setTimeout(()=>location.reload(),1000);
      return;
    }

    snake.unshift(head);

    ctx.fillText("Score: "+score, 10, 20);

    requestAnimationFrame(loop);
  }, 1000/speed);
}

/* ===== ANIMASI MENU ===== */
const preview = document.getElementById("snakePreview");
const pctx = preview.getContext("2d");

preview.width = 200;
preview.height = 200;

let px = 50;

function animatePreview(){
  pctx.clearRect(0,0,200,200);

  for(let i=0;i<5;i++){
    pctx.beginPath();
    pctx.arc(px - i*15, 100, 8, 0, Math.PI*2);
    pctx.fillStyle = i===0 ? "#00ff88" : "#007744";
    pctx.fill();
  }

  px += 2;
  if(px>200) px=0;

  requestAnimationFrame(animatePreview);
}
animatePreview();