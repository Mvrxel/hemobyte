# hemobyte for Python

Run JavaScript written by an agent with just the Python functions you choose. The wheel includes the engine for **Linux x86-64 with glibc 2.36 or newer** and requires **Python 3.11+**. You don't need Node, Blood or a separate shared library to use the wheel.

```sh
pip install hemobyte
```

Save this as `price.py` and run `python price.py`:

```python
import asyncio
from hemobyte import Sandbox, Tool

prices = {"bolt": 3.5, "nut": 1.25}
box = Sandbox(steps=100_000, max_calls=1)
total = asyncio.run(box.run('return 12 * await price("bolt")', {"price": Tool(prices.get, read=True)}))
print(total)  # 42
```

The script can call `price` once. It can't see the rest of the Python process through that tool. Validate tool arguments in Python and isolate hostile code in a separate process. Step and memory limits alone don't provide isolation.

For tools that change data, use `box.plan` to preview writes and approve specific calls. If the script fails after a write, pass the saved checkpoint to the corrected script. It runs from the top and reuses the recorded answer for the matching write. Without a checkpoint, check what happened before starting over.

[Python API and examples](https://hemobyte.dev/docs/c/#run-a-script-from-python) · [Checkpoint rules](https://hemobyte.dev/docs/checkpoint/) · [Source and license](https://github.com/Mvrxel/hemobyte)
