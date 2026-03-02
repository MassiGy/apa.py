var randf = function(lo,hi) { return Math.random() * (hi-lo) + lo; }
var randi = function(lo,hi) { return Math.floor(randf(lo,hi)); }

// --- Vector Utility ---
var Vec = function(x, y) {
  this.x = x;
  this.y = y;
}
Vec.prototype = {
  dist_from: function(v) { return Math.sqrt(Math.pow(this.x-v.x,2) + Math.pow(this.y-v.y,2)); },
  length: function() { return Math.sqrt(Math.pow(this.x,2) + Math.pow(this.y,2)); },
  add: function(v) { return new Vec(this.x + v.x, this.y + v.y); },
  sub: function(v) { return new Vec(this.x - v.x, this.y - v.y); },
  rotate: function(a) {
    return new Vec(this.x * Math.cos(a) + this.y * Math.sin(a),
                   -this.x * Math.sin(a) + this.y * Math.cos(a));
  },
  scale: function(s) { this.x *= s; this.y *= s; },
  normalize: function() { var d = this.length(); this.scale(1.0/d); }
}

// --- Geometry Helpers ---
var line_intersect = function(p1,p2,p3,p4) {
  var denom = (p4.y-p3.y)*(p2.x-p1.x)-(p4.x-p3.x)*(p2.y-p1.y);
  if(denom===0.0) { return false; }
  var ua = ((p4.x-p3.x)*(p1.y-p3.y)-(p4.y-p3.y)*(p1.x-p3.x))/denom;
  var ub = ((p2.x-p1.x)*(p1.y-p3.y)-(p2.y-p1.y)*(p1.x-p3.x))/denom;
  if(ua>0.0&&ua<1.0&&ub>0.0&&ub<1.0) {
    var up = new Vec(p1.x+ua*(p2.x-p1.x), p1.y+ua*(p2.y-p1.y));
    return {ua:ua, ub:ub, up:up};
  }
  return false;
}

var line_point_intersect = function(p1,p2,p0,rad) {
  var v = new Vec(p2.y-p1.y,-(p2.x-p1.x));
  var d = Math.abs((p2.x-p1.x)*(p1.y-p0.y)-(p1.x-p0.x)*(p2.y-p1.y));
  d = d / v.length();
  if(d > rad) { return false; }
  v.normalize();
  v.scale(d);
  var up = p0.add(v);
  var ua;
  if(Math.abs(p2.x-p1.x)>Math.abs(p2.y-p1.y)) {
    ua = (up.x - p1.x) / (p2.x - p1.x);
  } else {
    ua = (up.y - p1.y) / (p2.y - p1.y);
  }
  if(ua>0.0&&ua<1.0) {
    return {ua:ua, up:up};
  }
  return false;
}

var Wall = function(p1, p2) {
  this.p1 = p1;
  this.p2 = p2;
}

var util_add_box = function(lst, x, y, w, h) {
  lst.push(new Wall(new Vec(x,y), new Vec(x+w,y)));
  lst.push(new Wall(new Vec(x+w,y), new Vec(x+w,y+h)));
  lst.push(new Wall(new Vec(x+w,y+h), new Vec(x,y+h)));
  lst.push(new Wall(new Vec(x,y+h), new Vec(x,y)));
}

var Item = function(x, y, type) {
  this.p = new Vec(x, y);
  this.v = new Vec(Math.random()*5-2.5, Math.random()*5-2.5);
  this.type = type;
  this.rad = 10;
  this.age = 0;
  this.cleanup_ = false;
}

// --- World Class ---
var World = function() {
  this.agents = [];
  this.W = canvas.width;
  this.H = canvas.height;
  this.clock = 0;
  
  this.walls = []; 
  var pad = 0;
  util_add_box(this.walls, pad, pad, this.W-pad*2, this.H-pad*2);
  
  this.items = []
  for(var k=0;k<50;k++) {
    var x = randf(20, this.W-20);
    var y = randf(20, this.H-20);
    var t = randi(1, 3); // 1 = Red, 2 = Green
    var it = new Item(x, y, t);
    this.items.push(it);
  }
}

World.prototype = {      
  stuff_collide_: function(p1, p2, check_walls, check_items) {
    var minres = false;
    if(check_walls) {
      for(var i=0,n=this.walls.length;i<n;i++) {
        var wall = this.walls[i];
        var res = line_intersect(p1, p2, wall.p1, wall.p2);
        if(res) {
          res.type = 0;
          if(!minres) { minres=res; }
          else { if(res.ua < minres.ua) { minres = res; } }
        }
      }
    }
    if(check_items) {
      for(var i=0,n=this.items.length;i<n;i++) {
        var it = this.items[i];
        var res = line_point_intersect(p1, p2, it.p, it.rad);
        if(res) {
          res.type = it.type;
          res.vx = it.v.x;
          res.vy = it.v.y;
          if(!minres) { minres=res; }
          else { if(res.ua < minres.ua) { minres = res; } }
        }
      }
    }
    return minres;
  },
  tick: function() {
    this.clock++;
    
    // 1. SENSORS (Eyes)
    for(var i=0,n=this.agents.length;i<n;i++) {
      var a = this.agents[i];
      for(var ei=0,ne=a.eyes.length;ei<ne;ei++) {
        var e = a.eyes[ei];
        var eyep = new Vec(a.p.x + e.max_range * Math.sin(a.angle + e.angle),
                           a.p.y + e.max_range * Math.cos(a.angle + e.angle));
        var res = this.stuff_collide_(a.p, eyep, true, true);
        if(res) {
          e.sensed_proximity = res.up.dist_from(a.p);
          e.sensed_type = res.type;
          if('vx' in res) { e.vx = res.vx; e.vy = res.vy; } 
          else { e.vx = 0; e.vy = 0; }
        } else {
          e.sensed_proximity = e.max_range;
          e.sensed_type = -1;
          e.vx = 0; e.vy = 0;
        }
      }
    }
    
    // 2. AGENT DECISIONS
    for(var i=0,n=this.agents.length;i<n;i++) {
      this.agents[i].forward();
    }

    // 3. AGENT PHYSICS
    for(var i=0,n=this.agents.length;i<n;i++) {
      var a = this.agents[i];
      a.op = a.p;
      a.oangle = a.angle;
      
      var speed = 1;
      if(a.action === 0) a.v.x += -speed;
      if(a.action === 1) a.v.x += speed;
      if(a.action === 2) a.v.y += -speed;
      if(a.action === 3) a.v.y += speed;

      a.v.x *= 0.95; a.v.y *= 0.95;
      a.p.x += a.v.x; a.p.y += a.v.y;

      // Wall Collisions
      if(a.p.x<1) { a.p.x=1; a.v.x=0; a.v.y=0;}
      if(a.p.x>this.W-1) { a.p.x=this.W-1; a.v.x=0; a.v.y=0;}
      if(a.p.y<1) { a.p.y=1; a.v.x=0; a.v.y=0;}
      if(a.p.y>this.H-1) { a.p.y=this.H-1; a.v.x=0; a.v.y=0;}
    }
    
    // 4. ITEMS COLLISION & REWARD LOGIC
    var update_items = false;
    for(var j=0,m=this.agents.length;j<m;j++) {
      this.agents[j].digestion_signal = 0; 
    }
    
    for(var i=0,n=this.items.length;i<n;i++) {
      var it = this.items[i];
      it.age += 1;
      
      for(var j=0; j<this.agents.length; j++) {
          var a = this.agents[j];
          var d = a.p.dist_from(it.p);
          if(d < it.rad + a.rad) {
            
            // REVERSE AGENT LOGIC
            // If Type 1 (Red)
            if(it.type === 1) { 
                if(a.typePreference === "chase_green") {
                    a.digestion_signal += -1.0; // Punishment
                    a.poison++; // "Bad" hit
                } else {
                    a.digestion_signal += 1.0;  // Reward
                    a.apples++; // "Good" hit
                }
            }
            // If Type 2 (Green)
            if(it.type === 2) { 
                if(a.typePreference === "chase_green") {
                    a.digestion_signal += 1.0;  // Reward
                    a.apples++; // "Good" hit
                } else {
                    a.digestion_signal += -1.0; // Punishment
                    a.poison++; // "Bad" hit
                }
            }
            
            it.cleanup_ = true;
            update_items = true;
            break; 
          }
      }
        
      // Item Movement
      it.p.x += it.v.x;
      it.p.y += it.v.y;
      if(it.p.x < 1) { it.p.x = 1; it.v.x *= -1; }
      if(it.p.x > this.W-1) { it.p.x = this.W-1; it.v.x *= -1; }
      if(it.p.y < 1) { it.p.y = 1; it.v.y *= -1; }
      if(it.p.y > this.H-1) { it.p.y = this.H-1; it.v.y *= -1; }

      if(it.age > 5000 && this.clock % 100 === 0 && randf(0,1)<0.1) {
        it.cleanup_ = true;
        update_items = true;
      }
    }
    
    // 5. CLEANUP & RESPAWN
    if(update_items) {
      var nt = [];
      for(var i=0,n=this.items.length;i<n;i++) {
        if(!this.items[i].cleanup_) nt.push(this.items[i]);
      }
      this.items = nt;
    }
    
    if(this.items.length < 50 && this.clock % 10 === 0 && randf(0,1)<0.25) {
      var newitx = randf(20, this.W-20);
      var newity = randf(20, this.H-20);
      var newitt = randi(1, 3); 
      var newit = new Item(newitx, newity, newitt);
      this.items.push(newit);
    }
    
    // 6. LEARNING
    for(var i=0,n=this.agents.length;i<n;i++) {
      this.agents[i].backward();
    }
  }
}

var Eye = function(angle) {
  this.angle = angle;
  this.max_range = 120;
  this.sensed_proximity = 120;
  this.sensed_type = -1;
  this.vx = 0;
  this.vy = 0;
}

var Agent = function(typePreference) {
  this.typePreference = typePreference || "chase_red"; // 'chase_red' or 'chase_green'
  this.p = new Vec(300, 300);
  this.v = new Vec(0,0);
  this.op = this.p;
  this.angle = 0;
  this.actions = [0, 1, 2, 3];
  this.rad = 10;
  this.eyes = [];
  for(var k=0;k<30;k++) { this.eyes.push(new Eye(k*0.21)); }
  
  this.brain = null;
  this.digestion_signal = 0.0;
  this.apples = 0;
  this.poison = 0;
  this.action = 0;
  this.num_states = this.eyes.length * 5 + 2;
}

Agent.prototype = {
  getNumStates: function() { return this.num_states; },
  getMaxNumActions: function() { return this.actions.length; },
  forward: function() {
    var num_eyes = this.eyes.length;
    var ne = num_eyes * 5;
    var input_array = new Array(this.num_states);
    for(var i=0;i<num_eyes;i++) {
      var e = this.eyes[i];
      input_array[i*5] = 1.0;
      input_array[i*5+1] = 1.0;
      input_array[i*5+2] = 1.0;
      input_array[i*5+3] = e.vx;
      input_array[i*5+4] = e.vy;
      if(e.sensed_type !== -1) {
        input_array[i*5 + e.sensed_type] = e.sensed_proximity/e.max_range;
      }
    }
    input_array[ne+0] = this.v.x;
    input_array[ne+1] = this.v.y;

    this.action = this.brain.act(input_array);
  },
  backward: function() {
    var reward = this.digestion_signal;
    this.last_reward = reward;
    this.brain.learn(reward);
  }
}