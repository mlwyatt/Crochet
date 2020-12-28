class Row {
  /**
   *
   * @param {Array<Stitch>} stitches
   * @param {String} pattern
   * @constructor
   */
  constructor(stitches,pattern) {
    let self = this;
    self.pattern = pattern;
    self.stitches = stitches;
    self.stitches.forEach(s=>s.row=self);
    self.position = 0;
    self.next = undefined;
    self.previous = undefined;
    self.calculatePositions();
  }

  show() {
    // translate(0,0,this.position);
    this.stitches.forEach(s => s.show());
    // translate(0,0,-this.position);
  }

  get normalStitchCount() {
    return this.actualStitchCount - (this.stitches.filter(s=>s.pattern == 'inc').length/2);// + this.stitches.filter(s=>s.pattern=='dec').length;
  }

  get actualStitchCount() {
    return this.stitches.length;
  }

  calculatePositions() {
    let row = this;
    let allSame = row.stitches.every(s => s.pattern == s.previous.pattern);
    if (allSame) {
      this.calculatePositionsSame();
    }
    else {
      this.calculatePositionsDiff();
    }
    let totalDist = 0;
    let count = 0;
    row.stitches.forEach(s => {
      s.parents.forEach(p => {
        if (typeof p !== 'undefined') {
          totalDist += s.distanceFrom(p);
          count++;
        }
      });
    });
    let avgDist = totalDist/count;
    if (avgDist < sideLength-3) {
      row.position--;
    }
    if (avgDist > sideLength+3) {
      row.position++;
    }
    if (typeof row.next !== 'undefined' && row.position >= row.next.position) {
      row.position = row.next.position-1; // don't go past parent height
    }
    row.stitches.forEach(s=>s.position.z=row.position);
  }

  calculatePositionsSame() {
    let numSides = this.actualStitchCount;
    let theta = 2*Math.PI/numSides;
    let radius = sideLength / (2 * Math.sin(Math.PI/numSides));
    this.stitches.forEach(function(stitch,index) {
      let thetaP = index * theta;
      if (typeof stitch.radius === 'undefined') {
        stitch.radius = radius;
        stitch.theta = thetaP;
        stitch.calculatePosition();
      }
      else {
        // stitch.updateDist();
      }
    });
  }

  calculatePositionsDiff() {
    let normalSides = this.normalStitchCount;
    let theta = 2*Math.PI/normalSides;
    let radius = sideLength / (2 * Math.sin(Math.PI/normalSides));
    let index = 0;
    this.stitches.forEach(function(stitch) {
      let thetaP = index * theta;
      if (stitch.pattern == 'sc' && typeof stitch.radius === 'undefined') {
        stitch.radius = radius;
        stitch.theta = thetaP;
        stitch.calculatePosition();
        index++;
      }
      if (stitch.pattern == 'inc') {
        if (stitch.secondIncrease) {
          // do nothing because renders on last iteration
        }
        else {
          let nextStitch = stitch.next;
          if (typeof stitch.radius === 'undefined') {
            let thetaP1 = thetaP - theta/3;
            let thetaP2 = thetaP + theta/3;
            let thetaP90 = theta - theta/3;
            let radiusP = radius*Math.cos(thetaP90) + Math.sqrt(Math.abs(sideLength**2-(radius**2)*(Math.sin(thetaP90)**2)));

            stitch.radius = radiusP;
            stitch.theta = thetaP1;
            stitch.calculatePosition();
            nextStitch.radius = radiusP;
            nextStitch.theta = thetaP2;
            nextStitch.calculatePosition();
          }
          else {
            stitch.updateDist();
            nextStitch.updateDist(true);
          }
          index++;
        }
      }
      if (stitch.pattern == 'dec') {
        if (typeof stitch.radius === 'undefined') {
          stitch.radius = sideLength / (2*Math.sin(2*Math.PI/normalSides));
          stitch.theta = (2*index+1)*theta/2;
          stitch.calculatePosition();
        }
        else {
          stitch.updateDist();
        }
        index++;
      }
    });
  }
}