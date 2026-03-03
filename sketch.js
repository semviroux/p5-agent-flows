const PHONE = true;
const DEBUG = false;
const STROKE = false;

const WIDTH = PHONE ? 1080 : 3024;
const HEIGHT = PHONE ? 2340 : 1964;
const MARGIN = PHONE ? -5 : -10;
const CAP = 8;

let PAUSE = false;

const STEP = 1.7;
const NUM_AGENTS = 300;

const POSITIONS = new Array(); // p5 vectors
const START_POS = [];

let QTREE;
let color;
let time = new Date().getTime();

function setup() {
    createCanvas(WIDTH, HEIGHT);

    QTREE = new QTree(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, CAP);
    createBorders();

    let SEED = floor(random(1000));

    noiseSeed(SEED);

    let newPos;
    let posIndex;
    let currentAgent;

    newPos = createVector(
        random(MARGIN * 1.1, WIDTH - MARGIN * 1.1),
        random(MARGIN * 1.1, HEIGHT - MARGIN * 1.1),
    );
    let ang = random(0, TWO_PI);
    const dist = 3.5;
    for (let iter = 0; iter < NUM_AGENTS; iter++) {
        ang = (ang + random(-0.1, 0.15)) % TWO_PI;
        newPos.add(createVector(cos(ang), sin(ang)).mult(dist));
        if (newPos.x < 1.1 * MARGIN) newPos.x += WIDTH - 2.2 * MARGIN;
        else if (newPos.x > WIDTH - 1.1 * MARGIN)
            newPos.x -= WIDTH - 2.2 * MARGIN;
        if (newPos.y < 1.1 * MARGIN) newPos.y += HEIGHT - 2.2 * MARGIN;
        else if (newPos.y > HEIGHT - 1.1 * MARGIN)
            newPos.y -= HEIGHT - 2.2 * MARGIN;
        posIndex = POSITIONS.push(newPos.copy()) - 1;
        START_POS.push(posIndex);
        currentAgent = new Agent(posIndex);
        if (currentAgent.move() === -1)
            console.log(`issue with ${iter}-th agent.`);
    }
}

function draw() {
    background(15, 10, 10);

    if (DEBUG) {
        for (let i = 0; i < H_BINS; i++) {
            for (let j = 0; j < W_BINS; j++) {
                fill(200 + ((i + j) % 2) * 20);
                noStroke();
                rect(
                    (j * WIDTH) / W_BINS,
                    (i * HEIGHT) / H_BINS,
                    WIDTH / W_BINS,
                    HEIGHT / H_BINS,
                );
            }
        }
    }

    // colorMode(HSB);
    let currentSegment = 10;
    noStroke();
    color = 0;
    let shapecounter = 0;

    QTREE.showElements();

    // QTREE.show();
    // QTREE.logNbElements();
    // noStroke();

    // while (true) {
    //     let firstPosition = SEGMENTS[currentSegment][0];
    //     // fill(random(0,100),random(105,245),75,255);
    //     // fill(noise())

    //     // beginShape();
    //     // vertex(POSITIONS[SEGMENTS[currentSegment][0]].x, POSITIONS[SEGMENTS[currentSegment][0]].y);
    //     let counter = 0;
    //     let mean = POSITIONS[SEGMENTS[currentSegment][0]].copy();
    //     let nbVertices = 1;
    //     let vertices = [mean.copy()];
    //     drawshape: while (true) {
    //         SEGMENT_FLAGS[currentSegment] = 1;
    //         let nextSegment = getFirstOutgoingSegment(currentSegment);
    //         if (nextSegment === null) break drawshape;

    //         currentSegment = nextSegment;
    //         counter += 1;
    //         // vertex(POSITIONS[SEGMENTS[currentSegment][0]].x, POSITIONS[SEGMENTS[currentSegment][0]].y);
    //         vertices.push(POSITIONS[SEGMENTS[currentSegment][0]].copy());
    //         nbVertices += 1;
    //         mean.mult((nbVertices - 1) / nbVertices).add(
    //             POSITIONS[SEGMENTS[currentSegment][0]]
    //                 .copy()
    //                 .mult(1 / nbVertices),
    //         );
    //         if (SEGMENTS[currentSegment][1] === firstPosition) break drawshape;
    //     }
    //     color = noise((WIDTH - mean.x) / 150, (HEIGHT - mean.y) / 150) * 80;
    //     fill(color, 84, 45);
    //     stroke(color, 84, 45);
    //     beginShape();
    //     for (let v of vertices) {
    //         vertex(v.x, v.y);
    //     }
    //     endShape(CLOSE);

    //     // fill(100+noise(mean.x/100, mean.y/100)*125, 100, 100);

    //     // circle(mean.x, mean.y, 3);

    //     currentSegment = SEGMENT_FLAGS.indexOf(0);
    //     if (currentSegment === -1) break;
    //     shapecounter += 1;
    // }
    console.log(`${shapecounter} shapes drawn`);

    colorMode(HSB);

    if (FILL) {
        if (DEBUG) {
            fill(0);
            for (let pos of POSITIONS) {
                circle(pos.x, pos.y, 3);
                text(`${POSITIONS.indexOf(pos)}`, pos.x + 2, pos.y - 2);
            }
        }
        color = 50;
    }

    // QTREE.show();
    console.log("Elements in QTREE:", QTREE.nbElements(true));
    console.log("Elements in POSITIONS:", POSITIONS.length);

    console.log(`Time taken: ${(new Date().getTime() - time) / 1000} seconds`);
    console.log(`QTREE capacity: ${CAP}`);

    saveCanvas(`output/canvas_${new Date().toISOString()}.jpg`);

    noLoop();
}

function createBorders() {
    let index;
    let frac;

    const corners = [
        createVector(MARGIN, MARGIN),
        createVector(WIDTH - MARGIN, MARGIN),
        createVector(WIDTH - MARGIN, HEIGHT - MARGIN),
        createVector(MARGIN, HEIGHT - MARGIN),
    ];

    POSITIONS.push(corners[0].copy());
    let segment;
    for (let side = 0; side < corners.length; side++) {
        let p1 = corners[side];
        let p2 = corners[(side + 1) % corners.length];
        let d = p1.dist(p2);
        let amt = floor(d / (3 * STEP));

        for (let i = 1; i < amt; i++) {
            frac = i / (amt - 1);
            let index = POSITIONS.push(p1.copy().lerp(p2, frac)) - 1;
            segment = new Segment([index - 1, index], true);
            segment.drawnBackward = true;
        }
    }

    segment.indices[1] = 0;
    POSITIONS.pop();
    segment.update(false);
}

function withinBorder(pos) {
    return (
        pos.x <= WIDTH - MARGIN &&
        pos.x >= MARGIN &&
        pos.y <= HEIGHT - MARGIN &&
        pos.y >= MARGIN
    );
}

function getIntersection(p1, p2, p3, p4) {
    // check whether line segment p1p2 intersects with line segment p3p4

    const denom = (p4.y - p3.y) * (p2.x - p1.x) - (p4.x - p3.x) * (p2.y - p1.y);
    if (denom === 0) {
        return null; // parallel lines
    }

    const ua =
        ((p4.x - p3.x) * (p1.y - p3.y) - (p4.y - p3.y) * (p1.x - p3.x)) / denom;
    const ub =
        ((p2.x - p1.x) * (p1.y - p3.y) - (p2.y - p1.y) * (p1.x - p3.x)) / denom;

    if (ua >= 0 && ua <= 1 && ub >= 0 && ub <= 1) {
        // Intersection point is within both line segments
        const intersectionX = p1.x + ua * (p2.x - p1.x);
        const intersectionY = p1.y + ua * (p2.y - p1.y);
        return createVector(intersectionX, intersectionY);
    }

    return null; // No intersection within the line segments
}

function getOutgoingSegments(posIndex) {
    let outgoing = { forward: [], backward: [] };
    let eligibleSegments = QTREE.find(posIndex, STEP * 1.5);
    for (let segment of eligibleSegments)
        if (segment.start() === posIndex) outgoing.forward.push(segment);
        else if (segment.end() === posIndex) outgoing.backward.push(segment);

    return outgoing;
}

function getFirstOutgoingSegment(segment, forward) {
    const currentPos = forward ? segment.end() : segment.start();
    const previousPos = forward ? segment.start() : segment.end();
    let eligibleSegments = getOutgoingSegments(currentPos);

    let segmentList = [];

    for (let index = eligibleSegments.forward.length - 1; index >= 0; index--) {
        let segment = eligibleSegments.forward[index];
        if (eligibleSegments.forward[index].end() !== previousPos)
            segmentList.push(segment);
    }
    for (
        let index = eligibleSegments.backward.length - 1;
        index >= 0;
        index--
    ) {
        let segment = eligibleSegments.backward[index];
        if (eligibleSegments.backward[index].start() !== previousPos)
            segmentList.push(segment.reverse());
    }

    if (segmentList.length === 0) return null;

    let orientation = (segment.angle + PI) % TWO_PI;
    let bestOrientation = TWO_PI;
    let bestSegment = null;
    for (let segment of segmentList) {
        if ((segment.angle - orientation + TWO_PI) % TWO_PI < bestOrientation) {
            bestOrientation = (segment.angle - orientation + TWO_PI) % TWO_PI;
            bestSegment = segment;
        }
    }
    if (bestSegment === null) return null;

    return bestSegment;
}

function mousePressed() {
    PAUSE = !PAUSE;
}
