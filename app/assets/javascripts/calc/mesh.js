class Mesh {
  /**
   * @param {String} pattern
   * @param {Array<Row>}rows
   * @constructor
   */
  constructor(pattern,rows) {
    let self = this;
    self.pattern = pattern;
    self.rows = rows;
    self.stitches = rows.flatMap(r=>r.stitches);
    self.rows.forEach(r => {
      r.mesh = self;
      r.calculatePositions();
    });
  }

  show() {
    this.rows.forEach(r=>r.show());
  }
}