class A {
    #n;
    #rest;
    set(o, a) {
        ({n: this.#n = 3, ...this.#rest} = o);
        print(this.#n, this.#rest.x);
        [this.#n, ...this.#rest] = a;
        print(this.#n, this.#rest.join());
    }
}
new A().set({x: 7}, [1, 2, 4]);
