var startPattern = `6sc
*inc*6
*sc,inc*6
*2sc,inc*6
*3sc,inc*6
*4sc,inc*6
*5sc,inc*6
*6sc,inc*6
*7sc,inc*6
*8sc,inc*6
60sc
60sc
60sc
*8sc,dec*6
54sc
54sc
54sc
54sc
54sc
*7sc,dec*6
48sc
*6sc,dec*6
42sc
*5sc,dec*6
*4sc,dec*6
30sc
30sc`;

var simplePattern = `6sc\n6sc`;

var newPattern = `6sc
*inc*6
*sc,inc*6
*2sc,inc*6
*3sc,inc*6
*4sc,inc*6
36sc
36sc
36sc
*4sc,dec*6
*3sc,dec*6
*2sc,dec*6
*sc,dec*6
*dec*6`;

var otherBall = `6sc
*inc*6
*sc,inc*6
sc,inc,*2sc,inc*5
*3sc,inc*6
2sc,inc,*4sc,inc*5,2sc
36sc
36sc
36sc
36sc
36sc
36sc
36sc
2sc,dec,*4sc,dec*5,2sc
*3sc,dec*6
sc,dec,*2sc,dec*5,sc
*sc,dec*6
*dec*6`;

var bulge = `6sc
*inc*6
*sc,inc*6
*2sc,inc*6
*3sc,inc*6
*inc*6,24sc
36sc
*dec*6,24sc
*3sc,dec*6
*2sc,dec*6
*sc,dec*6`;

let sideLength = 25;
let tolerance = 2;
let $text;

$(document).ready(function() {
  $text = $('#crochet_pattern_pattern');
  
  $('#preview').on('click',function() {
    createMesh($text.val());
  });


  function init() {
    if (typeof p5 === 'undefined') {
      setTimeout(init,300);
      return;
    }
    theSketch = new p5(sketch,'sketch');
    if ($text.val().length > 0) {
      $('#preview').trigger('click');
    }
  }

  init();
});
let theSketch;
let sketch = function(p) {
  p.setup = function() {
    p.createCanvas(400, 400,p.WEBGL);
    p.frameRate(20);
  };
  p.draw = function() {
    p.background(220);
    p.orbitControl();
    if (typeof mesh !== 'undefined') {
      mesh.show();
      mesh.rows.forEach(r=>r.calculatePositions());
    }
  }
};

var mesh;

function createMesh(pattern) {
  mesh = undefined;
  var rows = [];
  Row.idCounter = 0;
  Stitch.idCounter = 0;
  pattern.split('\n').forEach(function(rowCommands,rowCount) {
    var commands = patternToArray(rowCommands);
    var stitches = [];
    let workingChild;
    if (rows[rowCount-1]) {
      workingChild = rows[rowCount-1].stitches[0];
    }
    commands.forEach(function(command,commandCount) {
      var stitch = new Stitch(command,10*rowCount);
      stitch.previous = stitches[stitches.length-1];
      stitches.push(stitch);
      if (stitch.previous) {
        stitch.previous.next = stitch;
      }
      if (rows[rowCount-1]) {
        let incStitch;

        switch (command) {
          case 'sc':
            stitch.child = workingChild;
            workingChild.parent = stitch;
            break;
          case 'dec':
            stitch.leftChild = workingChild;
            workingChild.rightParent = stitch;
            workingChild = workingChild.next;
            stitch.rightChild = workingChild;
            workingChild.leftParent = stitch;
            break;
          case 'inc':
            stitch.rightChild = workingChild;
            workingChild.leftParent = stitch;
            incStitch = new Stitch(command,10*rowCount);
            stitches.push(incStitch);
            incStitch.previous = stitch;
            stitch.next = incStitch;
            incStitch.leftChild = workingChild;
            workingChild.rightParent = incStitch;
            break;
          default:
            break;
        }
        workingChild = workingChild.next;
      }
    });
    stitches[0].previous = stitches[stitches.length-1];
    stitches[stitches.length-1].next = stitches[0];
    var row = new Row(stitches,rowCommands);
    rows.push(row);
    row.previous = rows[rowCount-1];
    if (row.previous) {
      row.previous.next = row;
      row.position = sideLength*rowCount;
      row.stitches.forEach(s=>s.position.z=row.position);
    }
  });
  mesh = new Mesh(pattern,rows);
}

function patternToArray(rowPattern) {
  var commands = [];

  while(true) {
    var start = rowPattern.indexOf('*');
    if (start == -1) {
      break;
    }
    var end = rowPattern.indexOf('*',start+1);
    if (end == -1) {
      break;
    }
    var inside = rowPattern.substring(start+1,end);
    var after = rowPattern.substr(end+1);
    var digits_tokens = after.match(/\d+/);
    if(!digits_tokens) {
      break;
    }
    var digits = digits_tokens[0];
    var pre = rowPattern.substring(0,start);
    var post = rowPattern.substr(end+1+digits.length);
    var dupeInside = [];
    for (var i = 0; i < parseInt(digits); i++) {
      dupeInside.push(inside);
    }
    rowPattern = pre + dupeInside.join(',') + post;
  }

  rowPattern.split(',').forEach(function(command) {
    var counter = 1;
    if (/\d+sc/i.test(command)) {
      counter = parseInt(command);
      command = 'sc';
    }
    for(;counter>0;counter--) {
      commands.push(command);
    }
  });
  return commands;
}


