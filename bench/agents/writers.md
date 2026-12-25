# What the authors of the scripts were told

`tools/first_try.py conversations` writes one file per task with the system prompt that [`plan.json`](plan.json) gives to the task, [the full one](prompt.md) or [the short one](prompt-short.md), the types of the tools and the user's message. A subagent got about ten such files, all with the same prompt, and this text, with the paths filled in:

> Below are the paths of separate conversations between a user and an assistant. Each file holds the complete system prompt of the assistant and the message of the user. Play the assistant in each: write the JavaScript source text of the one `exec` call that it makes in answer to the message.
>
> - Take each conversation by itself, as if it were the only one. They come from different users and have nothing to do with each other.
> - Write the code as you would in production, at the first go. It runs once, exactly as you wrote it, and nobody edits it.
> - You cannot run code in these conversations. Do not run, test or check a script with any command, and do not open any file except the ones listed here. The data behind the tools is not available to you, just as in the real conversation.
> - Save the source text, and nothing else, to the path given for each conversation. No Markdown fences, no explanation.
