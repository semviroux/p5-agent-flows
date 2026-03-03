class ShapeAgent extends Agent {
    constructor(startIndex, origin, shape = 'circle') {
        super(startIndex);
        this.origin = origin;
        this.size = origin.dist(POSITIONS[startIndex]);
        this.shape = shape;
    }

    move() {
        this.pos = POSITIONS[this.start].copy();
        let circumference = this.size * TWO_PI;
        let steps = ceil(circumference / STEP);
        let initialAngle = this.pos.copy().sub(this.origin).heading();

        let prevPos = this.start;

        forloop:
        for (let angle = initialAngle; angle < TWO_PI + initialAngle; angle += TWO_PI / steps) {
            this.pos = this.origin.copy().add( createVector(cos(angle), sin(angle)).mult(this.size));
            
            let index = POSITIONS.push(this.pos.copy()) - 1;
                
            let segmentIndex = SEGMENTS.push([prevPos, index]) - 1;
            SEGMENT_ANGLES.push(this.pos.copy().sub(POSITIONS[prevPos]).heading());

            let bins = getBinIndices(segmentIndex);

            for (let bin of bins) {
                for (let i of INDEXGRID[bin]) {
                    let seg = SEGMENTS[i];
                    if (seg.includes(prevPos) || seg.includes(index)) {
                        continue; // skip checking against itself or adjacent segments
                    }
                    let start = POSITIONS[seg[0]];
                    let end = POSITIONS[seg[1]];
                    
                    let intersection = getIntersection(start, end, POSITIONS[prevPos], this.pos);
                    if (intersection) {
                        POSITIONS.pop();   // remove the last position
                        index = POSITIONS.push(intersection)-1;  // add the intersection position
                        addToGrid(segmentIndex);

                        SEGMENTS[i] = [seg[0], index];  // update the intersected segment to end at the intersection
                        segmentIndex = SEGMENTS.push( [index, seg[1]] ) -1;
                        SEGMENT_ANGLES.push(SEGMENT_ANGLES[i])
                        addToGrid(segmentIndex);
                        
                        break forloop;
                    }
               }
            }
        addToGrid(segmentIndex);
        prevPos = index;
        }
    }
            
}