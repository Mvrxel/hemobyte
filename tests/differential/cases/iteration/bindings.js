var cells = [], keys = [], shared = [], head;
for (let x of (head = () => x, [2, 4, 6])) {
    cells.push(() => ++x);
    if (x === 4) continue;
    x *= 10;
}
for (const k in {b: 0, a: 1}) keys.push(() => k);
for (var v of [7, 8]) shared.push(() => v);
print(cells[0](), cells[1](), cells[2](), cells[0]());
print(keys[0](), keys[1](), shared[0](), shared[1]());
try { head(); } catch (e) { print(e.name); }
try { for (let k in k) print(k); } catch (e) { print(e.name); }
try { for (const x of [1]) x++; } catch (e) { print(e.name); }
