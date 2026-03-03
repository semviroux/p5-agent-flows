class Agent {
    constructor(startIndex) {
        this.start = startIndex;
        let x = POSITIONS[this.start].x;
        let y = POSITIONS[this.start].y;
        this.color = [
            map(noise(x / 15, y / 15), 0, 1, 65, 100),
            map(noise(x / 15 + 2, y / 15), 0, 1, 55, 90),
            map(noise(x / 15, y / 15 + 2), 0, 1, 60, 95),
        ];
        this.thickness = 1 + 1 * noise(100 + x / 10, y / 10);
    }

    async move() {
        let result = 0;
        for (let exp in [0, 1]) {
            let dir = exp == 0 ? 1 : -1;
            let prevPos = this.start;
            this.pos = POSITIONS[this.start].copy();

            let count = 0;
            let flag = false;
            let fac = 1.2;
            whileloop: while (true) {
                let angle = (this.angle() + exp * PI) % TWO_PI;
                this.pos.add(this.flow().mult(dir * STEP));
                let index = POSITIONS.push(this.pos.copy()) - 1;

                let newSegment = new Segment(
                    [prevPos, index],
                    true,
                    this.color,
                    this.thickness,
                );
                if (!withinBorder(this.pos)) fac = 3;
                // while (flag < 1) {
                const eligibleSegments = QTREE.find(index, STEP * fac);

                for (let segment of eligibleSegments) {
                    if (segment.containsPos([prevPos, index])) continue; // skip checking against itself or adjacent segments

                    let intersection = segment.intersection(newSegment);
                    if (intersection) {
                        POSITIONS.pop(); // remove the last position
                        index = POSITIONS.push(intersection) - 1; // add the intersection position

                        segment.split(index);
                        newSegment.update(); // segment needs to be updated since position in changed

                        break whileloop;
                    }
                }
                if (!withinBorder(this.pos) && !flag) {
                    console.log(
                        `nb of eligSegments: ${eligibleSegments.length}`,
                    );
                    flag = true;
                    result = -1;

                    newSegment.color = [0, 255, 0, 255];
                    for (let segment of eligibleSegments)
                        if (segment.color[3] < 100)
                            segment.color = [255, 0, 0, 255];
                    break whileloop;
                }

                if (count > 10000) {
                    console.log(`no intersection after ${count} steps`);
                    break whileloop;
                }
                count++;
                prevPos = index;
            }
        }
        return result;
    }

    angle() {
        return noise(this.pos.x / 45, this.pos.y / 55) * 1.5 * TWO_PI - PI / 2;
        // return noise(this.pos.x/30, sin(this.pos.y*TWO_PI/HEIGHT)*10) * TWO_PI;
    }

    flow() {
        let angle = this.angle();
        return createVector(cos(angle), sin(angle));
    }
}
