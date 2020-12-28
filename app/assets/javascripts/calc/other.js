// https://timhutton.github.io/crochet-simulator/?(c)21(sc-20)100

function vector3D( x, y, z ) { return { x:x, y:y, z:z }; }
function vector2D( x, y )    { return { x:x, y:y }; }
function add( a, b )         { return vector3D( a.x + b.x, a.y + b.y, a.z + b.z ); }
function sub( a, b )         { return vector3D( a.x - b.x, a.y - b.y, a.z - b.z ); }
function mul( a, f )         { return vector3D( a.x * f, a.y * f, a.z * f ); }
function dot( a, b )         { return a.x * b.x + a.y * b.y + a.z * b.z; }
function magSq( a )          { return dot(a,a); }
function normalize( a )      { return mul( a, 1 / Math.sqrt( magSq( a ) ) ); }
function cross( a, b )       { return vector3D( a.y * b.z - a.z * b.y, a.z*b.x - a.x * b.z, a.x * b.y - a.y * b.x ); }
function fuzz(a) {
    var f = 0.01;
    return add(a, vector3D(Math.random() * 2 * f - f, Math.random() * 2 * f - f, Math.random() * 2 * f - f))
}
function mid( a, b ) { return mul( add( a, b ), 0.5 ); }

var theta;
var view_height;
var camera;
var isSpinning = true;
var canvas;
var ctx;

var verts3D = [];
var vel = []; // velocity of each vert
var edges = []; // pairs of vert indices
var neighbors = [];
var pending_commands = [];
var current_pattern = "";

var verts2D = [];

var animationRequestID = undefined;

var target_edge_length = 1.0;
var inflate = false;

function clear() {
    // clear the existing pattern
    verts3D = [];
    verts2D = [];
    vel = [];
    edges = [];
    neighbors = [];
    pending_commands = [];
    current_pattern = "";
}

function getMousePos(evt) {
    var rect = canvas.getBoundingClientRect();
    return vector2D( evt.clientX - rect.left, evt.clientY - rect.top );
}

function onMouseMove( evt ) {
    var pos = getMousePos( canvas, evt );
    view_height = ( canvas.height / 2.0 - pos.y ) / canvas.height;
    repositionCamera();
}

function onMouseDown() {
    isSpinning = !isSpinning;
    if( animationRequestID && isSpinning ) animate();
}

function repositionCamera() {
    var look_at = vector3D(0,0,0);
    var d = 40;
    var vd = d * view_height;
    var hd = Math.sqrt( d*d - vd*vd );
    camera.p = vector3D( hd*Math.cos(theta), hd*Math.sin(theta), vd  );
    camera.z = normalize( sub( look_at, camera.p ) );
    var up = vector3D(0,0,1);
    camera.x = normalize( cross( camera.z, up ) );
    camera.y = normalize( cross( camera.x, camera.z ) );
}

function add_stitch( p) {
    verts3D.push( fuzz( p ) );
    vel.push( vector3D(0,0,0) );
    neighbors.push( [] );
}

function make_edge(i,j) {
    edges.push( [i,j] );
    neighbors[i].push( j );
    neighbors[j].push( i );
}

// make a chain stitch into empty space
function chain( same_location ) {
    if( verts3D.length < 1 ) {
        add_stitch( vector3D(0,0,0) );
    }
    else if( verts3D.length < 2 ) {
        add_stitch( vector3D(target_edge_length,0,0) );
        make_edge( 0, 1 );
    }
    else {
        // keep going in the same direction
        var iParent = verts3D.length-1;
        var iGrandparent = verts3D.length-2;
        if( same_location )
            add_stitch( verts3D[iParent] );
        else
            add_stitch( add( verts3D[iParent], normalize( sub( verts3D[iParent], verts3D[iGrandparent] ) ) ) );
        make_edge( iParent, iParent+1 );
    }
}

// use a slip stitch to join with the stitch of index i
function join( i ) {
    make_edge( verts3D.length-1, i );
}

function single_crochet_with( i ) {
    // try to put it somewhere sensible:
    // at midpoint between joined stitch and natural extension:
    add_stitch( mid( mid( verts3D[ verts3D.length-1 ], verts3D[ i ] ), add( verts3D[verts3D.length-1], normalize( sub( verts3D[verts3D.length-1], verts3D[verts3D.length-2] ) ) ) ) );
    
    make_edge( verts3D.length-1, i );
    make_edge( verts3D.length-1, verts3D.length-2 );
}

function single_crochet_with_relative( ir ) {
    single_crochet_with( verts3D.length + ir - 1 );
}

function single_crochet_with_two_relative( ir1, ir2 ) {
    var i1 = verts3D.length - 1 + ir1;
    var i2 = verts3D.length - 1 + ir2;
    single_crochet_with( i1 );
    make_edge( verts3D.length-1, i2 );
    make_edge( i1, i2 ); // this stitch adds an extra edge pulling the two joined ones together
}

function doNextStitch( same_location ) {
    if( !pending_commands || pending_commands.length == 0 ) return;
    var command = pending_commands.shift();
    if( !command || command.length == 0 ) return;
    var tokens = command.match( /(c)|(sc)(-\d+)(-\d+)|(sc)(-\d+)/ );
    if( !tokens ) { alert( 'Unknown command: ' + command ); pending_commands = []; }
    if( tokens[1]=='c') {
        chain( same_location );
    }
    else if( tokens[2]=='sc' ) {
        single_crochet_with_two_relative( parseInt( tokens[3] ), parseInt( tokens[4] ) );
    }
    else if( tokens[5]=='sc' ) {
        single_crochet_with_relative( parseInt( tokens[6] ) );
    }
    else { 
        alert( 'Unknown command: ' + command ); 
        pending_commands = []; 
    }
}

// too close = repulsion, too far = attraction
function get_connection_force_on_a( a, b ) {
    var x = sub( a, b );
    var ab2 = magSq( x );
    var ab = Math.sqrt( ab2 );
    var k = 0.3;
    return mul( x, (k * target_edge_length / ab) - 1 );
}

// too close = weak repulsion
function get_weak_repulsion_force_on_a( a, b ) {
    var x = sub( a, b );
    var ab2 = magSq( x );
    var ab = Math.sqrt( ab2 );
    var k = 0.001;
    var d = 8 * target_edge_length;
    if( ab2 < d*d ) {
        return mul( x, (k * d / ab) - 1 );
    }
    return vector3D(0,0,0);
}

// move the verts3D a little in the direction of sum of the forces acting on them
function relax() {
    // damp the speed
    verts3D.forEach(function(vert,a) {
        vel[a] = mul( vel[a], 0.97 );
    });

    // add a spring force along edges
    edges.forEach(function(edge) {
        var a = edge[0];
        var b = edge[1];
        // add the spring forces from this edge
        var m = get_connection_force_on_a( verts3D[a], verts3D[b] );
        vel[a] = add( vel[a], m );
        vel[b] = sub( vel[b], m );
    });

    if( inflate ) {
        // I... I stumbled across this by a coding error. Adding an inflationary term seems to make all the difference.
        var k = 0.001;
        verts3D.forEach(function(vert,i) {
            vel[i] = add( vel[i], mul( normalize( vert ), k ) );
        });
    }

    // add a weak repulsion from every second-neighbor
    verts3D.forEach(function(vert3D,vertI) {
        neighbors[vertI].forEach(function(neighborV) {
            neighbors[neighborV].forEach(function(nextNeighbor) {
                if( nextNeighbor != vertI ) {
                    var m = get_weak_repulsion_force_on_a( verts3D[vertI], verts3D[nextNeighbor] );
                    vel[vertI] = add( vel[vertI], m );
                }
            });
        });
    });

    // apply the movement
    var max_speed = 0;
    verts3D.forEach(function(vert,a) {
        var speed = Math.sqrt( magSq( vel[a] ) );
        if( speed > 0.2 )
            vel[a] = mul( vel[a], 0.2 / speed );
        verts3D[a] = add( vert, vel[a] );
        max_speed = Math.max( speed, max_speed );
    });
    recenter();
    
    return max_speed < 0.1;
}

function recenter() {
    var c = vector3D(0,0,0);
    verts3D.forEach(function(vert) {
        c = add( c, vert );
    });
    c = mul( c, 1/verts3D.length );
    verts3D.forEach(function(vert,i) {
        verts3D[i] = sub( vert, c );
    });
}

function loadPattern( pattern ) {
    current_pattern += pattern;
    // remove optional characters
    pattern.replace( /,\n\r/g, '' );
    // expand out repeating sections
    while(1) {
        var end = pattern.indexOf(')');
        if( end==-1) break;
        var start = pattern.lastIndexOf('(',end);
        if( start==-1) break;
        var inside = pattern.substring(start+1,end);
        var after = pattern.substr(end+1);
        var digits_tokens = after.match(/\d+/);
        if( !digits_tokens ) break;
        var digits = digits_tokens[0];
        var pre = pattern.substring(0,start);
        var post = pattern.substr( end+1+digits.length );
        var dupeInside = [];
        for(var i=0;i<parseInt(digits);i++) {
            dupeInside.push(inside);
        }
        pattern = pre + dupeInside + post;
    }
    pending_commands = pending_commands.concat( pattern.match( /c|sc-\d+-\d+|sc-\d+/g ) );
}

function init() {
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d');

    theta = Math.PI / 2;
    view_height = 0.5;
    camera = { p:vector3D(0,3,-6),
               x:vector3D(1,0,0),
               y:vector3D(0,1,0),
               z:vector3D(0,0,1),
               f:canvas.height,
               pp:vector2D(canvas.width/2,canvas.height/2)
             };
    repositionCamera();
    
    var pattern;
    if( window.location.search.length > 0 ) {
        pattern = window.location.search.replace( /\?/g, '' );
    }
    else {
        pattern = "(c)21(sc-20)100";
    }
    loadPattern( pattern );

    drawMesh();

    canvas.addEventListener( 'mousemove', onMouseMove, false );
    canvas.addEventListener( 'touchmove', onMouseMove, false );
    canvas.addEventListener( 'touchstart', onMouseDown, false );
    canvas.addEventListener( 'mousedown',  onMouseDown, false );
    canvas.addEventListener( 'touchend', drawMesh, false );
    canvas.addEventListener( 'mouseup',  drawMesh, false );
    canvas.addEventListener( 'mouseout',  drawMesh, false );
    
    animate();
}

function camera_projection( p, camera ) {
    var ray = sub( p, camera.p ); // the ray from camera center to point
    var cp = vector3D( dot( camera.x, ray ), dot( camera.y, ray ), dot( camera.z, ray ) ); // into camera space
    return vector3D( cp.x * camera.f / cp.z + camera.pp.x,
               canvas.height - ( cp.y * camera.f / cp.z + camera.pp.y ),
               cp.z );
}

function point( p ) { 
    ctx.beginPath(); 
    ctx.arc( p.x, p.y, 2, 0, 2.0 * Math.PI ); 
    ctx.fill(); 
}

function drawMesh() {
    // project the stitch mesh onto the screen
    verts3D.forEach(function(vert,iVert) {
        verts2D[ iVert ] = camera_projection( vert , camera );
    });

    ctx.strokeStyle = "rgb(200,200,200)";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    // draw the verts
    ctx.fillStyle = "rgb(0,0,0)";
    verts2D.forEach(function(vert) {
        point(vert);
    });
}

function animate() {
    if( isSpinning ) {
        // rotate round
        theta += 0.005;
        repositionCamera();
    }
    var is_relaxed = relax();
    if( is_relaxed )
        doNextStitch( true );
    drawMesh();
    animationRequestID = requestAnimationFrame( animate );
}

window.onload = init;
