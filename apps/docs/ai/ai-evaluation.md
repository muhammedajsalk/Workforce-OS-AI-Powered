# AI Evaluation

## Evaluation categories

### Retrieval quality
- Does the system retrieve the correct policy sections?
- Are results limited to documents the user may access?
- Are page/section references accurate?

### Answer quality
- Is the answer supported by retrieved evidence?
- Does it say when evidence is missing?
- Does it avoid invented policies or workforce facts?

### Tool correctness
- Are the right tools selected?
- Are arguments valid?
- Are returned values interpreted correctly?
- Are tool failures handled safely?

### Security
- Can an employee retrieve another employee's private data?
- Can a manager retrieve another department's data?
- Can prompt injection change authorization?
- Can a model trigger an action without approval?

## Test set

Maintain a versioned set of synthetic questions, expected sources, expected permissions, and expected outcomes.

## Metrics

Track retrieval relevance, answer faithfulness, tool success rate, unauthorized access test results, latency, and provider cost. Report measured values with sample size and date. Never claim a target as achieved without test evidence.
