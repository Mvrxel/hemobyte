/*---
description: Detaching a buffer invalidates existing views and ignores shadowed methods.
includes: [detachArrayBuffer.js]
---*/
var buffer = new ArrayBuffer(8);
var view = new DataView(buffer);
var bytes = new Uint8Array(buffer);
buffer.transferToFixedLength = function () { throw new Error("shadowed"); };
Object.defineProperty(buffer, 'detached', { value: true });
$DETACHBUFFER(buffer);
assert.sameValue(bytes.length, 0);
assert.throws(TypeError, function () { view.getUint8(0); });
assert.throws(TypeError, function () { new Uint8Array(buffer); });
$DETACHBUFFER(buffer);
