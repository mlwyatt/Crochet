class Mesh {
  /**
   * @param {String} pattern
   * @param {Array<Row>}rows
   * @constructor
   */
  constructor(pattern,rows) {
    this.pattern = pattern;
    this.rows = rows;
    this.stitches = rows.flatMap(r=>r.stitches);
  }

  show() {
    this.rows.forEach(r=>r.show());
  }
}