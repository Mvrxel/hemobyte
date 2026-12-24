// Run with either build/qjs -m or build/hemobyte -m. Only the PID varies on a given host.
import * as os from 'os';

print(os.platform, Reflect.set(os, 'platform', 'changed'));
print(os.now.name, os.now.length, os.now === performance.now);
const before = performance.now(), now = os.now(), after = performance.now();
print(Number.isFinite(now), before <= now && now <= after, Number.isInteger(Date.now()));
print(typeof os.time, typeof os.pid, typeof globalThis.getpid, typeof globalThis.__shellOs);
await os.sleepAsync(0);
print(os.now() >= now);
if (os.getpid) print(os.getpid.name, os.getpid.length, os.getpid());
