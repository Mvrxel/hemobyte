import { twice } from "./async-export.mjs";
twice(21).then(n => print("result", n));
print("queued");
