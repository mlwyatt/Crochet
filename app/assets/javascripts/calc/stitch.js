class Stitch {
  static idCounter = 0;
  constructor(pattern,rowCount) {
    this.pattern = pattern;
    this.id = Stitch.idCounter++;
    this.child = undefined;
    this.leftChild = undefined;
    this.rightChild = undefined;
    this.parent = undefined;
    this.leftParent = undefined;
    this.rightParent = undefined;
    this.next = undefined;
    this.previous = undefined;
    this.rowCount = rowCount;
    this.position = createVector(0,0,0);
    this.row = undefined;
  }

  get neighbors() {
    return [this.child,this.leftChild,this.rightChild,this.next,this.previous,this.parent,this.leftParent,this.rightParent];
  }

  get parents() {
    return [this.parent,this.leftParent,this.rightParent];
  }

  get children() {
    return [this.child,this.leftChild,this.rightChild];
  }

  get prevDist() {
    let prevStitch = this.previous;
    let prevPos = prevStitch.position;

    return dist(this.position.x, this.position.y, prevPos.x, prevPos.y);
  }

  get nextDist() {
    let nextStitch = this.next;
    let nextPos = nextStitch.position;

    return dist(this.position.x, this.position.y, nextPos.x, nextPos.y);
  }

  get avgDist() {
    let dists = this.distances.filter(Number);
    return dists.reduce((s,d)=>s+d,0)/dists.length;
  }

  get distances() {
    let self = this;
    return self.neighbors.map(s => {
      if (typeof s !== 'undefined') {
        return dist(self.position.x,self.position.y,self.position.z,s.position.x,s.position.y,s.position.z)
      }
    });
  }

  distanceFrom(other) {
    return dist(this.position.x,this.position.y,this.position.z,other.position.x,other.position.y,other.position.z)
  }

  updateDist(nextOnly=false) {
    let self = this;
    let inc = 1;
    if (self.pattern == 'dec') {
      inc = -1;
    }
    let prevDist = self.prevDist;
    if (!nextOnly) {
      if (prevDist < sideLength-tolerance) {
        self.radius+=inc;
        self.theta += 2*Math.PI/500;
      }
      else if (prevDist > sideLength+tolerance) {
        self.radius-=inc;
        self.theta -= 2*Math.PI/500;
      }
      self.calculatePosition();
    }

    let nextDist = self.nextDist;
    if (nextDist < sideLength-tolerance) {
      self.radius+=inc;
      self.theta -= 2*Math.PI/500;
    }
    else if (nextDist > sideLength+tolerance) {
      self.radius-=inc;
      self.theta += 2*Math.PI/500;
    }
    self.calculatePosition();
  }

  show() {
    let self = this;
    if (self.row.id == 0) {
      self.position.z = self.row.position;
    }
    stroke(255*(this.pattern=='inc'),255*(this.pattern=='dec'),255*(this.pattern=='sc'));
    strokeWeight(10);
    point(self.position);
    strokeWeight(1);
    stroke(0,0,0);
    // circle(self.position.x,self.position.y,sideLength);
    self.neighbors.forEach(neighbor => {
      if (neighbor) {
        line(self.position.x,self.position.y,self.position.z,neighbor.position.x,neighbor.position.y,neighbor.position.z);
      }
    });
  }

}