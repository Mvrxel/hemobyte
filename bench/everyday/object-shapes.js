// One call site that sees many shapes: accessors, inherited methods, optional fields and mixed literals.
class Node { constructor(name) { this.name = name; } get label() { return "<" + this.name + ">"; } weight() { return 1; } }
class Text extends Node { constructor(text) { super("text"); this.text = text; } weight() { return this.text.length; } }
class Group extends Node { constructor(children) { super("group"); this.children = children; } weight() { return this.children.reduce((sum, child) => sum + child.weight(), super.weight()); } }
class Box extends Group { #pad; constructor(children, pad) { super(children); this.#pad = pad; } get label() { return super.label + this.#pad; } weight() { return super.weight() + 2 * this.#pad; } }
const literal = (i) => i % 2 ? { name: "lit", size: i, get label() { return "{" + this.size + "}"; }, weight() { return this.size; } }
    : { size: i, extra: { deep: i % 5 }, name: "alt", label: "[]", weight: () => 3 };
const nodes = [];
for (let i = 0; i < 400; i++) {
    const leaf = new Text("x".repeat(i % 11));
    nodes.push([leaf, new Node("n" + i % 3), new Group([leaf, literal(i % 7)]), new Box([leaf], i % 4), literal(i), Object.create(leaf, { text: { value: "own" } })][i % 6]);
}
let weight = 0, labels = 0, deep = 0;
for (let round = 0; round < 330; round++) {
    for (const node of nodes) {
        weight += node.weight();
        labels += node.label.length + node.name.length;
        deep += (node.extra?.deep ?? 1) + (node.children?.length ?? 0) + ("size" in node ? 1 : 0);
        if (node instanceof Group) deep += 2;
    }
}
print(weight + " " + labels + " " + deep);
