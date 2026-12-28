import { results, preview } from './tools.js';

export const tools = {
  results: { read: results },
  preview: { approve: true, write: preview }
};

export function review(box, script, head, after) {
  return box.run(script, {
    input: { head, preview: true },
    tools, after
  });
}

export function resume(box, saved, id, after) {
  return box.resume(saved.state, {
    checkpoint: saved.checkpoint,
    approve: [id], tools, after
  });
}
