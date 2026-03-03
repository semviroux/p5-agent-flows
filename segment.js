class Segment {
    constructor(
        indices,
        addToTree = true,
        color = [90, 80, 80],
        thickness = 1,
    ) {
        this.inTree = false;
        this.indices = indices;
        this.update(addToTree);
        this.active = true;
        this.drawnForward = false;
        this.drawnBackward = false;
        this.color = [color[0], color[1], color[2], 9];
        this.thickness = thickness;
    }

    show() {
        strokeWeight(this.thickness);
        stroke(this.color[0], this.color[1], this.color[2], this.color[3]);
        line(
            POSITIONS[this.indices[0]].x,
            POSITIONS[this.indices[0]].y,
            POSITIONS[this.indices[1]].x,
            POSITIONS[this.indices[1]].y,
        );

        // let pos;
        // if (this.drawnForward) {
        //     pos = POSITIONS[this.start()]
        //         .copy()
        //         .lerp(POSITIONS[this.end()], 0.1);
        //     fill(0, 255, 0);
        //     noStroke();
        //     circle(pos.x, pos.y, 5);
        // }
        // if (this.drawnBackward) {
        //     pos = POSITIONS[this.start()]
        //         .copy()
        //         .lerp(POSITIONS[this.end()], 0.9);
        //     fill(0, 0, 255);
        //     noStroke();
        //     circle(pos.x, pos.y, 5);
        // }
    }

    update(addToTree = true) {
        this.x = 0.5 * (POSITIONS[this.start()].x + POSITIONS[this.end()].x);
        this.y = 0.5 * (POSITIONS[this.start()].y + POSITIONS[this.end()].y);
        this.angle = createVector(
            POSITIONS[this.start()].x - POSITIONS[this.end()].x,
            POSITIONS[this.start()].y - POSITIONS[this.end()].y,
        ).heading();
        if (addToTree) this.insertInTree();
    }

    reverse() {
        this.indices.reverse();
        const tmp = this.drawnBackward;
        this.drawnBackward = this.drawnForward;
        this.drawnForward = tmp;
        this.angle = (this.angle + PI) % TWO_PI;
        return this;
    }

    insertInTree() {
        if (this.inTree) QTREE.remove(this);
        QTREE.insert(this);
        this.inTree = true;
    }

    split(midIndex) {
        const elem1 = new Segment([this.indices[0], midIndex], false);
        const elem2 = new Segment([midIndex, this.indices[1]], false);
        elem1.color = this.color;
        elem2.color = this.color;
        QTREE.splitElement(this, elem1, elem2);
        this.intree = false;
        this.active = false;
        return [elem1, elem2];
    }

    intersection(other) {
        return getIntersection(
            POSITIONS[this.indices[0]],
            POSITIONS[this.indices[1]],
            POSITIONS[other.indices[0]],
            POSITIONS[other.indices[1]],
        );
    }

    containsPos(indexList) {
        if (Array.isArray(indexList)) {
            for (let index of indexList)
                if (this.indices.includes(index)) return true;
            return false;
        }
        return this.indices.includes(indexList);
    }

    start() {
        return this.indices[0];
    }

    end() {
        return this.indices[1];
    }

    toString() {
        return `Segment between positions ${this.indices[0]} and ${this.indices[1]}`;
    }
}
