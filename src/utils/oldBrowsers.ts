// Functions the app or its libraries need and that phones from before 2022 lack.
// Without Object.hasOwn the Parse SDK throws while loading, so the app stays blank.
// Imported first in main.tsx.
const define = (on: object, name: string, value: unknown) => {
	if (!(name in on)) Object.defineProperty(on, name, { value, writable: true, configurable: true });
};

define(Object, 'hasOwn', (object: object, key: PropertyKey) => Object.prototype.hasOwnProperty.call(object, key));

function at(this: ArrayLike<unknown>, index: number) {
	const i = Math.trunc(index) || 0;
	return this[i < 0 ? this.length + i : i];
}
define(Array.prototype, 'at', at);
define(String.prototype, 'at', at);
