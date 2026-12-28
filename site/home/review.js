import { connect } from './connect.js';
import Worker from './engine.js?worker';
import { paintCode } from './hl.js';

const $ = id => document.getElementById(id);
const views = document.querySelectorAll('.views button');
for (const button of views) {
    const code = $(button.getAttribute('aria-controls'));
    code.innerHTML = code.textContent.split('\n').map((line, i) => {
        const html = paintCode(line, 'js');
        const marker = line.includes('await preview') ? 'pause' : line === 'return failures' ? 'return' : '';
        return `<span data-line="${i + 1}" class="${marker}">${html}</span>`;
    }).join('\n');
    button.onclick = () => {
        for (const view of views) {
            view.setAttribute('aria-pressed', String(view === button));
            $(view.getAttribute('aria-controls')).hidden = view !== button;
        }
    };
}

let worker, call, saved, proposal;
const button = $('advance');
const trace = $('calls');
const build = $('build');

function display(stage, title, detail, next) {
    $('review').dataset.stage = stage;
    $('phase').textContent = title;
    $('detail').textContent = detail;
    $('action').textContent = next;
    const writes = trace.querySelectorAll('[data-tool="preview"]').length;
    $('counts').textContent = `${trace.children.length - writes} reads · ${writes} ${writes === 1 ? 'write' : 'writes'}`;
}

async function advance() {
    build.disabled = button.disabled = true;
    try {
        if ($('review').dataset.stage === 'paused') {
            saved = await call('save');
            worker.terminate();
            display('saved', 'Worker A stopped.', `Snapshot (${saved.state.byteLength.toLocaleString('en-US')} bytes) and checkpoint ready for worker B.`, 'Approve & resume in B');
            return;
        }
        if (!saved) {
            trace.replaceChildren();
            $('destination').textContent = 'Result for the model';
            $('draft').textContent = 'Reading test results…';
            display('starting', 'Starting worker A…', '', 'Loading…');
        }
        const name = saved ? 'B' : 'A';
        worker = new Worker({ name: `PR #42 · ${name}` });
        call = await connect(worker);
        const response = await call('review', build.value, saved, proposal?.id);
        for (const { tool, arg, value } of response.calls) {
            const row = document.createElement('li');
            row.dataset.tool = tool;
            const badge = document.createElement('b');
            badge.textContent = name;
            badge.setAttribute('aria-label', `Worker ${name}`);
            const output = document.createElement('span');
            output.textContent = tool === 'results' ? `${value.length} tests` : `local #${value.id}`;
            row.append(badge, tool === 'results' ? `results({ ref: "${arg.ref}" })` : `preview({ pr: ${arg.pr}, body })`, output);
            trace.append(row);
        }
        if (response.call) {
            proposal = response.call;
            const [{ body }] = proposal.args;
            $('destination').textContent = 'Return to model after approval';
            $('draft').textContent = JSON.stringify(body.split('\n'), null, 2);
            display('paused', `Paused at await ${proposal.tool}()`, 'Worker A needs approval for a local comment preview.', 'Save & stop worker A');
        } else {
            worker.terminate();
            if (saved) display('done', 'Worker B saved the preview locally.', 'Resumed at await without reading either build again.', 'Run again');
            else display('done', 'No new failures.', 'Worker A finished without requesting approval.', 'Run again');
            saved = proposal = null;
            $('destination').textContent = 'Returned to the model';
            $('draft').textContent = JSON.stringify(response.result, null, 2);
        }
    } catch (error) {
        worker?.terminate();
        saved = proposal = null;
        $('destination').textContent = 'Demo stopped';
        $('draft').textContent = 'No result returned.';
        display('error', 'Couldn’t run the script.', error.message, 'Try again');
    } finally {
        build.disabled = button.disabled = false;
    }
}
button.onclick = advance;
build.onchange = () => {
    worker?.terminate();
    saved = proposal = null;
    $('review').dataset.stage = 'starting';
    advance();
};
advance();
