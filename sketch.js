function setup() {
  createCanvas(400, 400);
}

function draw() {
  background(220);
}// ==========================================
// --- 1. 参数配置区 ---
// ==========================================
const config = {
  bgImageName: 'IMG_3754.png',    
  gridCount: 85,            
  leafScale: 0.8,           
  leafStrokeWeight: 1.2,    
  friction: 0.9,
  returnStrength: 0.005,
  repulseRadiusMin: 30,    
  repulseRadiusMax: 60,    
  repulseStrength: 16,
  yellowLeafMax: 30,       
  yellowColor: '#e4a161',  
  yellowSizeScale: 1    
};

const leafStrokeColors = ['#68c4ba', '#59b2a8', '#7fd6cd', '#4a9e95'];
// ==========================================

let nodeArray = [];
let bgImg; 

function preload() {
  bgImg = loadImage(config.bgImageName);
}

const node = function (x, y, isYellow = false) {
  this.anchor = createVector(x, y); 
  this.pos = createVector(x, y);
  this.vel = createVector(0, 0);
  this.acc = createVector(0, 0);
  this.isYellow = isYellow; 
  this.leafColor = isYellow ? config.yellowColor : random(leafStrokeColors);
  this.offsetAngle = random(TWO_PI);
  this.noiseSeed = random(100);

  // 【修正】：长度必须在初始化时固定，禁止在 show() 里 random
  this.fixedLen = random(18, 28) * config.leafScale; 
  // 【修正】：感应半径也要固定，禁止在 update 里每帧 random
  this.personalRadius = random(config.repulseRadiusMin, config.repulseRadiusMax);

  this.show = () => {
    push();
    translate(this.pos.x, this.pos.y);
    let speed = this.vel.mag();
    // 纯粹的数学摆动，无随机干扰
    rotate(this.offsetAngle + speed * 0.4 + sin(frameCount * 0.1 + this.noiseSeed) * 0.2);
    
    if (this.isYellow) {
      noStroke(); 
      fill(this.leafColor);
      ellipse(0, 0, this.fixedLen * 0.4 * config.yellowSizeScale); 
    } else {
      stroke(this.leafColor);
      strokeWeight(config.leafStrokeWeight);
      noFill();
      line(-this.fixedLen/2, 0, this.fixedLen/2, 0); 
      line(0, -this.fixedLen/2, 0, this.fixedLen/2);
    }
    pop();
  };

  this.update = () => {
    let restore = p5.Vector.sub(this.anchor, this.pos);
    restore.mult(config.returnStrength);
    this.acc.add(restore);

    let tX = (touches.length > 0) ? touches[0].x : mouseX;
    let tY = (touches.length > 0) ? touches[0].y : mouseY;
    let isInteracting = mouseIsPressed || touches.length > 0;

    let d = dist(this.pos.x, this.pos.y, tX, tY);
    
    if (d < this.personalRadius && isInteracting) {
      let push = p5.Vector.sub(this.pos, createVector(tX, tY));
      push.normalize();
      push.mult(map(d, 0, this.personalRadius, config.repulseStrength, 0));
      this.acc.add(push);
    }

    this.vel.add(this.acc);
    this.vel.mult(config.friction);
    this.pos.add(this.vel);
    this.acc.mult(0);
  };
};

function setup() {
  createCanvas(windowWidth, windowHeight);
  createNodes();
}

function createNodes() {
  nodeArray = [];
  let yellowCount = 0;
  let totalNodes = (config.gridCount + 1) * (config.gridCount + 1);
  let pad = 30; 

  for (let j = 0; j <= config.gridCount; j++) {
    for (let i = 0; i <= config.gridCount; i++) {
      const x = map(i, 0, config.gridCount, pad, width - pad);
      const y = map(j, 0, config.gridCount, pad, height - pad);
      let isYellow = (yellowCount < config.yellowLeafMax && random(1) < (config.yellowLeafMax / totalNodes) * 2);
      if (isYellow) yellowCount++;
      nodeArray.push(new node(x, y, isYellow));
    }
  }
}

function draw() {
  background(255); 
  if (bgImg) {
    image(bgImg, 0, 0, width, height);
  }
  nodeArray.forEach(n => {
    n.update();
    n.show();
  });
}

function touchStarted() { return false; }
function touchMoved() { return false; }

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  createNodes();
}
