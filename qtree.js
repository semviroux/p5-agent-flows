class QTree {
    constructor(x, y, width, height, capacity = 4, root = true) {
        this.x = x;
        this.y = y;
        this.w = width;
        this.h = height;
        this.capacity = capacity;
        if (root) this.root = true;

        this.subdivided = false;
        this.elements = [];
    }

    show() {
        if (this.root) {
            noFill();
            stroke(0, 0, 0, 20);
            strokeWeight(0.5);
            rectMode(CENTER);
        }
        rect(this.x, this.y, this.w, this.h);
        if (this.subdivided) for (let subtree of this.subtrees) subtree.show();
    }

    showElements(count = 0) {
        for (let elem of this.elements) {
            elem.show();
            // text(count++, elem.x, elem.y);
        }
        if (this.subdivided)
            for (let subtree of this.subtrees)
                count = subtree.showElements(count);
        return count;
    }

    logNbElements(prefix = " ") {
        if (this.root) console.log();
        console.log(prefix, this.elements.length);
        if (this.subdivided)
            for (let subtree of this.subtrees)
                subtree.logNbElements(prefix + "  ");
    }

    inBounds(element) {
        if (element instanceof Segment) {
        }
        return (
            element.x >= this.x - this.w / 2 &&
            element.x < this.x + this.w / 2 &&
            element.y >= this.y - this.h / 2 &&
            element.y < this.y + this.h / 2
        );
    }

    overlapsRange(center, radius) {
        const d =
            Math.pow(center.x - this.x, 2) + Math.pow(center.y - this.y, 2);
        const tresh =
            (Math.pow(this.w, 2) + Math.pow(this.h, 2)) * radius * radius;
        return d <= tresh;
    }

    isFull() {
        return this.elements.length >= this.capacity;
    }

    insert(element) {
        if (!this.inBounds(element)) return false;

        if (!this.isFull()) {
            this.elements.push(element);
            if (!this.subdivided && this.isFull()) this.subdivide();
            return true;
        }

        let result = false;
        for (let subtree of this.subtrees)
            result = result || subtree.insert(element);
        return result;
    }

    remove(element) {
        const index = this.elements.indexOf(element);

        if (index !== -1) {
            this.elements.splice(index, 1);
            return true;
        }

        if (!this.subdivided) return false;

        let result = false;
        for (let subtree of this.subtrees)
            result = result || subtree.remove(element);
        return result;
    }

    replace(oldElem, newElem) {
        this.remove(oldElem);

        if (!this.insert(newElem)) throw "newElem does not fit in this QTree.";
    }

    splitElement(oldElem, newElem1, newElem2) {
        let result = true;
        if (!this.remove(oldElem)) {
            result = false;
            console.log(`Could not remove ${oldElem}`);
        }
        if (!this.insert(newElem1)) {
            result = false;
            console.log(`Could not insert ${newElem1}`);
        }
        if (!this.insert(newElem2)) {
            result = false;
            console.log(`Could not insert ${newElem2}`);
        }
        return result;
    }

    subdivide() {
        if (this.subdivided)
            throw "Cannot subdivide QTree that is already subdivided.";

        this.subtrees = [];
        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < 2; j++) {
                this.subtrees.push(
                    new QTree(
                        this.x + (Math.pow(-1, i) * this.w) / 4,
                        this.y + (Math.pow(-1, j) * this.h) / 4,
                        this.w / 2,
                        this.h / 2,
                        this.capacity,
                        false,
                    ),
                );
            }
        }
        this.subdivided = true;
    }

    nbElements(recursive = false) {
        if (!recursive) return this.elements.length;

        let result = this.elements.length;
        if (this.subdivided)
            for (let subtree of this.subtrees)
                result += subtree.nbElements(recursive);
        return result;
    }

    isEmpty() {
        return this.nbElements(false) === 0;
    }

    find(centerIndex, radius = STEP * 3, result = [], count = 0) {
        // return all elements in this tree within a distance (radius) of a given point (center)

        const center = POSITIONS[centerIndex];
        // console.log(center, result, count);

        if (this.isEmpty() && !this.subdivided) return [];

        for (let elem of this.elements) {
            if (!elem) throw "?";
            if (
                elem.active &&
                Math.pow(elem.x - center.x, 2) +
                    Math.pow(elem.y - center.y, 2) <=
                    radius * radius
            )
                result.push(elem);
        }

        if (this.subdivided)
            for (let subtree of this.subtrees)
                if (subtree.overlapsRange(center, radius))
                    subtree.find(centerIndex, radius, result, count + 1);

        return result;
    }
}
