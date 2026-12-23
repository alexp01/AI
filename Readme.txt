### ToDO
- create skills in Claude to automatise the Playwrith test creation.
- create skills to have a workflow, where based on a new feature Change or code change, Claude will check and update existing test cases, create or update existing Auto tests.
- create Skills to execute auto tests and provide a Report at the end.
- put it place allerts based on failed tests from Reports.


### Info:
- Tockens are used when you send your prompt and when the answer is received.
- Each conversation has its limit/capacity.
- For eac hnew question is a prompt you will send all the previous conversation, so each new question will cost more.
- For similar prompts, its better to just ask for a resume of the previous run, and use it as input when you open a
new conversation.
- Cashing is used, but its mostly a self feature of the AI model.
- To save tockens consumption, limit the output content, to only a few phrases, and avoid having extra text.
- using Skills is similar to a custom Agent in Dust. This can reduce the tockens consumption to up to 60-80%.
- Best for tocken economies is to 