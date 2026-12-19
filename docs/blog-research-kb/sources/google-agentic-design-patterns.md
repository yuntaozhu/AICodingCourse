# Choose a design pattern for your agentic AI system

Source: https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system
Local mirror: /assets/docs/google-agentic-design-patterns.html

## Headings
## Define your requirements
## Single-agent system
## Multi-agent systems
### Sequential pattern
### Parallel pattern
### Loop pattern
### Review and critique pattern
### Iterative refinement pattern
### Coordinator pattern
### Hierarchical task decomposition pattern
### Swarm pattern
## Reason and act (ReAct) pattern
## Human-in-the-loop pattern
## Multi-agent orchestration with Agent Development Kit
## What's next
## Contributors

## Extracted Text

Last reviewed 2026-11-13 UTC
This document helps cloud architects and AI developers select an agent design
pattern to balance latency, cost, reliability, and workflow complexity in an
agentic AI system.
Agent design patterns
are common architectural approaches
for building agentic applications. An agent design pattern provides a distinct
framework for organizing a system's components, integrating the AI model, and
orchestrating a single agent or multiple agents to complete a workflow.
AI agents
are effective for applications that solve open-ended problems, which might
require autonomous decision-making and complex multi-step workflow management.
Agents are effective for solving problems in real time by using external data
and for automating knowledge-intensive tasks. AI agents are suitable when you
need AI to complete goal-focused tasks with some degree of autonomy. For other
use cases, you can use assistive and generative AI applications. To learn about
the differences between AI agents and non-agentic AI applications, see
What is the difference between AI agents, AI assistants, and bots?
This document assumes that you have a foundational knowledge of agentic AI systems
and how their architecture differs from that of non-agentic systems, such as
those that use direct model reasoning or
retrieval-augmented generation (RAG)
.
Define your requirements
The questions that follow aren't exhaustive checklists for planning. Use these
questions as a starting point to identify the primary goal of your agentic
system and to select the best design pattern.
Task characteristics
: Can your task be completed in predefined workflow
steps or is the task open-ended? Does your task need to use an AI model to
orchestrate the workflow?
Latency and performance
: Do you need to prioritize fast or interactive
responses at the cost of accuracy or high-quality responses? Or can your
application tolerate a delay to achieve a more accurate or thorough result?
Cost
: What is your budget for inference costs? Can you support patterns
that require multiple calls to the model for a single request?
Human involvement
: Does your task involve high-stakes decisions,
safety-critical operations, or subjective approvals that require human
judgment?
If your workload is predictable or highly structured, or if it can be executed
with a single call to an AI model, it can be more cost effective to explore
non-agentic solutions for your task. For example, you might not need an agentic
workflow for tasks like summarizing a document, translating text, or classifying
customer feedback.
The following sections describe common agent design patterns for building a
reliable and effective agentic AI system.
Single-agent system
A
single-agent system
uses an AI model, a defined set of tools, and a comprehensive
system prompt to autonomously handle a user request or to complete a specific task.
In this fundamental pattern, the agent relies on the model's reasoning
capabilities to interpret a user's request, plan a sequence of steps, and decide
which tools to use from a defined set. The system prompt shapes the agent's
behavior by defining its core task, persona, and operations,
and the specific conditions for using each tool.
The following diagram shows a high-level view of a single agent pattern:
A single-agent system is suitable for tasks that require multiple steps and
access to external data. For example, a customer support agent must query a database to
find an order status, or a research assistant needs to call APIs to summarize
recent news. A non-agentic system can't perform these tasks because it can't
autonomously use tools or execute a multi-step plan to synthesize a final
answer.
If you're early in your agent development, we recommend that you start with a
single agent. When you start your agent development with a single-agent system,
you can focus on refining the core logic, prompt, and tool definitions of your
agent before adding more complex architectural components.
A single agent's performance can degrade as the number of tools and task
complexity increase. You might observe this performance degradation as increased
latency, incorrect tool selection or use, or a failure to complete the task. You can
often mitigate these issues by refining the agent's reasoning process with
techniques like the
Reason and Act (ReAct) pattern
. However,
if your workflow requires an agent to manage several distinct responsibilities,
these techniques might not be sufficient. For these cases, consider a
multi-agent system
, which can improve resilience and
performance by delegating specific skills to specialized agents.
Multi-agent systems
A
multi-agent system
orchestrates multiple specialized agents to solve a
complex problem that a single agent can't reliably manage. The core principle is
to decompose a large objective into smaller sub-tasks and assign each sub-task
to a dedicated agent with a specific skill. These agents then interact through
collaborative or hierarchical workflows to achieve the final goal. Multi-agent
patterns provide a modular design that can improve the scalability, reliability,
and maintainability of the overall system compared to a single agent with a
monolithic prompt.
In a multi-agent system, each agent requires a specific context to perform its
task effectively. Context can include documentation, historical preferences,
relevant links, conversational history, or any operational constraints. The
process of managing this information flow is called
context engineering
.
Context engineering
includes strategies such as isolating context for a specific agent, persisting
information across multiple steps, or compressing large amounts of data to
improve efficiency.
AI agents introduce certain unique and critical security risks that
conventional, deterministic security practices might not be able to mitigate
adequately. Use
Agent Gateway
for ingress and egress traffic routing and security,
Agent Identity
for workload-bound authentication and least-privilege access control, and
Agent Registry
to help ensure that verified tools and subagents are used.
The guidance in this section isn't exhaustive. For more information about design factors and best practices, and for recommendations about building and deploying a multi-agent AI system, see
Multi-agent AI system in Google Cloud
.
Sequential pattern
The
multi-agent sequential pattern
executes a series of specialized agents in
a predefined, linear order where the output from one agent serves as the direct
input for the next agent.
The following diagram shows a high-level view of a multi-agent sequential
pattern:
For highly structured, repeatable processes where the sequence of operations
doesn't change, use the sequential pattern. For example, a data processing
pipeline might use this pattern to first have a data extraction agent pull raw
data, then pass that data to a data cleaning agent for formatting, which in turn
passes the clean data to a data loading agent to save it in a database.
The sequential pattern can reduce latency and operational costs compared to a
pattern that uses an AI model to orchestrate task workflow. However, this
efficiency comes at the cost of flexibility. The rigid, predefined structure of
the pipeline makes it difficult to adapt to dynamic conditions or to skip
unnecessary steps, which can cause inefficient processing or lead to higher
cumulative latency if an unneeded step is slow.
Parallel pattern
In the
multi-agent parallel pattern
, also known as a
concurrent pattern
,
multiple specialized subagents perform a task or sub-tasks independently at the
same time. The outputs of the subagents are then synthesized to produce the
final consolidated response. This pattern operates on predefined logic without
consulting an AI model for orchestration.
The following diagram shows a high-level view of a multi-agent parallel
pattern:
When sub-tasks can be executed concurrently to reduce latency or gather diverse
perspectives, use the parallel pattern. Common use cases include gathering data
from disparate sources or evaluating several options at once. For example, to
analyze customer feedback, a parallel agent might fan out a single feedback
entry to four specialized agents at the same time: a sentiment analysis agent, a
keyword extraction agent, a categorization agent, and an urgency detection
agent. A final agent gathers these four outputs into a single, comprehensive
analysis of that feedback.
The parallel pattern can reduce overall latency compared to a sequential
approach because it can gather diverse information from multiple sources at the
same time. However, this approach introduces trade-offs in cost and complexity.
Running multiple agents in parallel can increase immediate resource utilization
and token consumption, which leads to higher operational costs. Furthermore, the
gather step requires complex logic to synthesize potentially conflicting
results, which adds to the development and maintenance overhead of the system.
Loop pattern
The
multi-agent loop pattern
repeatedly executes a predefined sequence of
specialized subagents until a specific termination condition is met. After all
of the subagents complete their tasks, the loop agent evaluates whether an exit
condition is met. The condition can be a maximum number of iterations or a
custom state. If the exit condition isn't met, then the loop agent starts the
sequence of subagents again. You can implement a loop pattern where the exit
condition is evaluated at any point in the flow. For tasks that require
iterative refinement
or self-correction, use
the loop pattern. A common use case is generating content and having a
critic agent review it until the content meets a quality standard.
The following diagram shows a high-level view of a multi-agent loop pattern:
The loop pattern provides a way to build complex, iterative workflows. It helps
to enable agents to refine their own work and continue processing until a
specific quality or state is achieved. However, this pattern's primary trade-off
is the risk of an infinite loop. If the termination condition isn't correctly
defined or if the subagents fail to produce the state that's required to stop,
then the loop can run indefinitely. An infinite loop can lead to excessive
operational costs, high resource consumption, and systems that stop responding.
Review and critique pattern
The
multi-agent review and critique pattern
, also known as the
generator and
critic pattern
, improves the quality and reliability of generated content by
using two specialized agents, typically in a sequential workflow. The review and
critique pattern is an implementation of the
loop pattern
.
In the review and critique pattern, a generator agent creates an initial output,
such as a block of code or a summary of a document. Next, a critic agent
evaluates this output against a predefined set of criteria, such as factual
accuracy, adherence to formatting rules, or safety guidelines. Based on the
evaluation, the critic can approve the content, reject it, or return it to the
generator with feedback for revision.
The following diagram shows a high-level view of a multi-agent review and
critique pattern:
This pattern is suitable for tasks where outputs must be highly accurate or must
conform to strict constraints before they're presented to a user or used in a
downstream process. For example, in a code generation workflow, a generator
agent might write a function to fulfill a user's request. This generated code is
then passed to a critic agent that acts as a security auditor. The critic
agent's job is to check the code against a set of constraints, such as scanning
for security vulnerabilities or verifying that it passes all of the unit tests,
before the code is approved for use.
The review and critique pattern can improve output quality, accuracy, and
reliability because it adds a dedicated verification step. However, this quality
assurance comes at the direct cost of increased latency and operational
expenses. The workflow requires at least one additional model call for the
critic's evaluation. If the process includes revision loops where content is
sent back for refinement, then both latency and costs accumulate with each
iteration.
Iterative refinement pattern
The
iterative refinement pattern
uses a looping mechanism to progressively
improve an output over multiple cycles. The iterative refinement pattern is an
implementation of the
loop pattern
.
In this pattern, one or more agents work within a loop to modify a result that's
stored in the session state during each iteration. For example, a generator loop
agent receives a user prompt and sends its output to a quality evaluator
subagent. If the quality score meets requirements, then the generator sends the
approved response to the user. If the quality score doesn't meet requirements,
then the quality evaluator passes the result to a prompt enhancer subagent,
which sends an updated prompt back to the generator for the next cycle. The
process continues until the output meets a predefined quality threshold or
reaches a maximum number of iterations, which prevents infinite loops.
The following diagram shows a high-level view of a multi-agent iterative
refinement pattern:
This pattern is suitable for complex generation tasks where the output is
difficult to achieve in a single step. Examples of such tasks include writing
and debugging a piece of code, developing a detailed multi-part plan, or
drafting and revising a long-form document. For example, in a creative writing
workflow, an agent might generate a draft of a blog post, critique the draft for
flow and tone, and then rewrite the draft based on that critique. This process
repeats in a loop until the agent's work meets a predefined quality standard or
until the repetition reaches a maximum number of iterations.
The iterative refinement pattern can produce highly complex or polished outputs
that would be difficult to achieve in a single step. However, the looping
mechanism directly increases latency and operational costs with each cycle. This
pattern also adds architectural complexity, because it requires carefully
designed exit conditions—such as a quality evaluation or a maximum iteration
limit—to prevent excessive costs or uncontrolled execution.
Coordinator pattern
The
multi-agent coordinator pattern
uses a central agent, the
coordinator
,
to direct a workflow. The coordinator analyzes and decomposes a user's request
into sub-tasks, and then it dispatches each sub-task to a specialized agent for
execution. Each specialized agent is an expert in a specific function, such as
querying a database or calling an API.
A distinction of the coordinator pattern is its use of an AI model to
orchestrate and dynamically route tasks. By contrast, the
parallel
pattern
relies on a hardcoded workflow to dispatch tasks for
simultaneous execution without the need for AI model orchestration.
The following diagram shows a high-level view of a multi-agent coordinator pattern:
To automate structured business processes that require adaptive routing, use the
coordinator pattern. For example, a customer service agent can act as the
coordinator. The coordinator agent analyzes the request to determine whether
it's an order status request, product return, or refund request. Based on the
type of request, the coordinator routes the task to the appropriate specialized
agent.
The coordinator pattern offers flexibility compared to more rigid, predefined
workflows. By using a model to route tasks, the coordinator can handle a wider
variety of inputs and adapt the workflow at runtime. However, this approach also
introduces trade-offs. Because the coordinator and each specialized agent rely
on a model for reasoning, this pattern results in more model calls than a
single-agent system. Although the coordinator pattern can lead to higher-quality
reasoning, it also increases token throughput, operational costs, and
overall latency when compared to a single-agent system.
Hierarchical task decomposition pattern
The
multi-agent hierarchical task decomposition pattern
organizes agents into
a multi-level hierarchy to solve complex problems that require extensive
planning. The hierarchical task decomposition pattern is an implementation of
the
coordinator pattern
. A top-level parent, or
root
,
agent receives a complex task and it's responsible for decomposing the task into
several smaller, manageable sub-tasks. The root agent delegates each sub-task to
a specialized subagent at a lower level. This process can repeat through
multiple layers, with agents that progressively decompose their assigned tasks
until they can be executed directly by a worker agent at the lowest level.
The following diagram shows a high-level view of a multi-agent hierarchical
task decomposition pattern:
For ambiguous, open-ended problems that require multi-step reasoning, use the
hierarchical task decomposition pattern. Common use cases include tasks that
involve research, planning, and synthesis. For example, to complete a complex
research project, a coordinator agent decomposes the high-level goal into
multiple tasks such as gathering information, analyzing the findings, and
synthesizing the final report. The coordinator agent then delegates those tasks
to specialized subagents, such as an agent for data gathering, an analysis
agent, and an agent that writes reports, to execute or further decompose.
The hierarchical task decomposition pattern is suitable for solving highly
complex and ambiguous problems because it systematically decomposes them into
manageable sub-tasks. This pattern can result in more comprehensive and higher-quality
results than simpler patterns. However, this advanced capability introduces
significant trade-offs. The multi-level structure adds considerable
architectural complexity, which makes the system more difficult to design, debug, and
maintain. The multiple layers of delegation and reasoning also result in a high
number of model calls, which significantly increases both overall latency and
operational costs compared to other patterns.
Swarm pattern
The
multi-agent swarm pattern
uses a collaborative, all-to-all communication
approach. In this pattern, multiple specialized agents work together to iteratively refine a
solution to a complex problem.
The following diagram shows a high-level view of a multi-agent swarm pattern:
The swarm pattern uses a dispatcher agent to route a user request to a
collaborative group of specialized agents. The dispatcher agent interprets the
request and it determines which agent in the swarm is best suited to begin the
task. In this pattern, each agent can communicate with every other agent, which
allows them to share findings, critique proposals, and build upon each other's
work to iteratively refine a solution. Any agent in the swarm can hand off the
task to another agent that is better suited to handle the next step, or
communicate the final response to the user through the dispatcher agent.
A swarm typically lacks a central supervisor or coordinator agent to keep the
process on track. The dispatcher agent doesn't orchestrate the agentic workflow,
unlike the
coordinator pattern
.
Instead, the dispatcher agent facilitates communication between the swarm
subagents and the user. To ensure that the swarm eventually stops and returns a
result, you must define an explicit exit condition. This
condition is often a maximum number of iterations, a time limit, or the
achievement of a specific goal, such as reaching a consensus.
For ambiguous or highly complex problems that benefit from debate and iterative
refinement, use the swarm pattern. For example, a product-design workflow can
involve a market researcher agent, an engineering agent, and a financial
modeling agent. The agents share initial ideas, debate the trade-offs between
features and costs, and collectively converge on a final design specification
that balances all of the competing requirements.
Because the swarm pattern simulates a collaborative team of experts, it can
produce high-quality and creative solutions. However, it
represents the most complex and costly multi-agent pattern to implement. The
lack of an agent that uses an AI model to orchestrate can introduce the risk of
unproductive loops or the failure to converge on a solution. You must therefore
design sophisticated logic to manage the intricate inter-agent communication,
control the iterative workflow, and handle the significant operational costs and
latency that are associated with running a dynamic, multi-turn conversation
between multiple agents.
Reason and act (ReAct) pattern
The
ReAct pattern
is an approach that uses the AI model to frame
its thought processes and actions as a sequence of natural language
interactions. In this pattern, the agent operates in an iterative loop of
thought, action, and observation until an exit condition is met.
Thought
: The model reasons about the task and decides what to do next.
The model evaluates all of the information that it has gathered to
determine whether the user's request has been fully answered.
Action
: Based on its thought process, the model takes one of two
actions:
If the task isn't complete, it selects a tool and then it forms a query to
gather more information.
If the task is complete, it formulates the final answer to send to the user,
which ends the loop.
Observation
: The model receives the output from the tool and it saves
relevant information in its memory. Because the model saves relevant output,
it can build on previous observations, which helps to prevent the model from
repeating itself or losing context.
The iterative loop terminates when
the agent finds a conclusive answer, reaches a preset maximum number of
iterations, or encounters an error that prevents it from continuing.
This iterative loop lets the agent dynamically build a plan, gather evidence,
and adjust its approach as it works toward a final answer.
The following diagram shows a high-level view of the ReAct pattern:
For complex, dynamic tasks that require continuous planning and adaptation, use
the ReAct pattern. For example, consider a robotics agent that must
generate a path to transition from an initial state to a goal state:
Thought
: The model evaluates candidate paths to transition from its
current state to the goal state. During the thought process, the model
optimizes for metrics like time or energy.
Action
: The model executes the next step in its plan by moving along a
calculated path segment.
Observation
: The model observes and saves the new state of the
environment. The model saves its new position and any changes to the
environment that it perceives.
This loop allows the agent to adhere to dynamic constraints, such as avoiding
new obstacles or following traffic regulations, by constantly updating its plan
based on new observations. The agent continues through its iterative loop until
it reaches its goal or encounters an error.
A single ReAct agent can be simpler and more cost-effective to implement and
maintain than a complex multi-agent system.
Model thinking
provides a transcript
of the model's reasoning, which helps with debugging. However, this flexibility
introduces trade-offs. The iterative, multi-step nature of the loop can lead to
higher end-to-end latency compared to a single query. Furthermore, the agent's
effectiveness is highly dependent on the quality of the AI model's reasoning.
Therefore, an error or a misleading result from a tool in one observation step
can propagate and cause the final answer to be incorrect.
Human-in-the-loop pattern
The human-in-the-loop pattern integrates points for human intervention directly
into an agent's workflow. At a predefined checkpoint, the agent system pauses
execution and triggers a review request through an external messaging system,
which forwards the agent's proposed response to a human reviewer for evaluation.
The reviewer returns an evaluation through the messaging system. If approved,
the agent system sends the response to the user. Otherwise, it follows a
predefined process to generate a new response or incorporate the reviewer's
corrections before continuing.
The following diagram shows a high-level view of a human-in-the-loop pattern:
For tasks that require human oversight, subjective judgment, or final approval
for critical actions, use the human-in-the-loop pattern. Such actions
include approving a large financial transaction, validating the summary of a
sensitive document, or providing subjective feedback on generated creative
content. For example, an agent might be tasked with anonymizing a patient
dataset for research. The agent automatically identifies and redacts all
protected health information, and then pauses at a final checkpoint. The agent
waits for a human compliance officer to manually validate the dataset and
approve its release, which helps to ensure that no sensitive data is exposed.
The human-in-the-loop pattern improves safety and reliability by inserting
human judgment into critical decision points within the workflow. This pattern
can add significant architectural complexity because it requires you to build
and maintain the external system for user interaction.
Multi-agent orchestration with Agent Development Kit
Agent Development Kit (ADK)
is an open-source framework for developing and orchestrating single-agent and
multi-agent systems. To implement the design patterns described in this
document, ADK lets you compose agents, tools, and
deterministic code functions into structured
agent workflows
.
ADK supports agent orchestration by using the following workflow types:
Graph-based workflows
: Define your application logic as a declarative
graph of execution nodes and edges. This approach lets you build flexible
execution paths to orchestrate and route data between AI agents, tools,
deterministic code functions, and nested workflows.
Dynamic workflows
: Define your workflow logic imperatively by using
standard programming constructs, such as
if
and
else
statements,
while
and
for
loops, and concurrent task execution. Dynamic workflows
let you pass typed outputs directly between node calls, while
ADK automatically tracks and checkpoints each child node
execution.
Collaborative coordination workflows
: Define your workflow logic as a
multi-agent team that can communicate and collaborate to solve a problem.
In this approach, a coordinator agent uses an AI model to interpret
the request, decompose the problem, and dynamically delegate sub-tasks to
specialized subagents. ADK automatically generates delegation
tools for each declared subagent so that the coordinator can route tasks at
runtime.
What's next
Learn more about how to design and build
multi-agent systems using ADK
.
Learn how to
host AI apps and agents on Cloud Run
.
Learn how to
build an agent with ADK
.
Learn more about how to build
multi-agent AI systems in Google Cloud
.
Learn how to
choose architectural components for your agentic AI
applications in Google Cloud
.
For more reference architectures, diagrams, and best practices, explore the
Cloud Architecture Center
.
Contributors
Author:
Samantha He
| Technical Writer
Other contributors:
Abdul Saleh
| Software Engineer
Amina Mansour
| Tech Lead, Global Developer Relations & Strategic Content
Amit Maraj
| Developer Relations Engineer
Casey West
| Architecture Advocate, Google Cloud
Jack Wotherspoon
| Developer Advocate
Joe Fernandez
| Staff Technical Writer
Joe Shirey
| Cloud Developer Relations Manager
Karl Weinmeister
| Director of Cloud Product Developer Relations
Kumar Dhanagopal
| Cross-Product Solution Developer
Lisa Shen
| Senior Outbound Product Manager, Google Cloud
Mandy Grover
| Head of Architecture Center
Mark Lu
| Technical Writer
Megan O'Keefe
| Developer Advocate
Olivier Bourgeois
| Developer Relations Engineer
Shir Meir Lador
| Developer Relations Engineering Manager
Vlad Kolesnikov
| Developer Relations Engineer