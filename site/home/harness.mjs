export async function start(box, script, tools) {
  const run = await box.run(script, { tools })
  if (run.status === 'done') return run.value

  // Save both before stopping this worker.
  const { state, checkpoint } = run
  return { state, checkpoint }
}

// A new Sandbox, on another worker.
export async function resume(box, saved, tools) {
  const run = await box.resume(saved.state, {
    checkpoint: saved.checkpoint,
    tools
  })
  return run.value
}
