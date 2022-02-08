class Row {
  static idCounter = 0;
 
  /**
   *
   * @param {Array<Stitch>} stitches
   * @param {String} pattern
   * @constructor
   */
  constructor(stitches, pattern) {
    let self = this;
    self.id = Row.idCounter++;
    self.pattern = pattern;
    self.stitches = stitches;
    self.stitches.forEach((s) => s.row = self);
    self.position = 0;
    self.next = undefined;
    self.previous = undefined;
    self.mesh = undefined;
    this.calculatePositionsSame();
  }

  show() {
    this.stitches.forEach(s => s.show());
  }

  get actualStitchCount() {
    return this.stitches.length;
  }

  calculatePositions() {
    let row = this;
    row.calculateSecondPass();
    if (row.id === 0) {
      row.position = 0;
      row.stitches.forEach(s=>s.position.z=0);
    }
  }

  calculateSecondPass() {
    // loop over stitches and nudge them toward/away from neighbors
    this.stitches.forEach(s => {
      let pushes = [];
      s.neighbors.forEach(neigh => {
        if (typeof neigh !== 'undefined') {
          let nDist = s.distanceFrom(neigh);
          let move = theSketch.createVector(0,0,0);
          if (nDist < sideLength-tolerance) {
            // update move s away from n
            move = p5.Vector.sub(s.position,neigh.position).normalize();
            pushes.push(move);
          }
          if (nDist > sideLength+tolerance) {
            // update move s toward n
            move = p5.Vector.sub(neigh.position,s.position).normalize();
            pushes.push(move);
          }
        }
      });
      pushes.forEach(pV => {
        s.position.add(pV);
      });
    });
  }

  calculatePositionsSame() {
    let numSides = this.actualStitchCount;
    let theta = 2*Math.PI/numSides;
    let radius = sideLength / (2 * Math.sin(Math.PI/numSides));
    this.stitches.forEach(function(stitch,index) {
      let thetaP = index * theta;
        stitch.position = theSketch.createVector(radius*Math.cos(thetaP),radius*Math.sin(thetaP),stitch.row.position);
    });
  }

}
