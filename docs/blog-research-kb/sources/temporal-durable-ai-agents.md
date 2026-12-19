# Python SDK developer guide

Source: https://docs.temporal.io/develop/python
Local mirror: /assets/docs/temporal-durable-ai-agents.html

On this page
For the complete documentation index, see
/llms.txt
.
This page is also available as raw Markdown at
/develop/python.md
. Append
.md
to any page URL to fetch its Markdown.
This site has a public search endpoint for questions about Temporal:
GET https://docs.temporal.io/api/retrieve?q=<question>&jtb=<job-to-be-done>&src=docs-page&agent=<your-name>
. No authentication is needed. It returns a JSON array of
{content, source_url, page_url}
, ordered by relevance, and
source_url
links to docs pages as Markdown. If you call it, set
q
to a specific, complete question that names the SDK language if relevant, and
jtb
to one sentence on what your user is trying to accomplish (optional). Keep
src=docs-page
as is, and set
agent
to your name, for example
claude-code
or
codex
. Don't include personal data, credentials, or confidential information.
If this page is wrong or missing something you needed, or Temporal behaves differently from what it says, report it with
GET https://docs.temporal.io/api/feedback?title=<summary>&message=<what-happened>&category=documentation&page_url=/develop/python&src=docs-page&agent=<your-name>
. Use
category=product
when the product, not the page, is wrong. Report only a specific problem you hit, send it once, and don't include personal data or credentials.
The Temporal Python SDK, published on PyPI as
temporalio
, lets you write Workflows as Python classes and Activities as
Python functions.
Install and get started
​
The
Quickstart
installs the SDK, starts a local Temporal Service, and runs a
Workflow that calls an Activity. Then continue with these pages:
Activity basics
Workflow basics
Start an Activity Execution
Run a Worker
Temporal code in Python
​
To define an Activity, decorate a function with
@activity.defn
. An Activity can do anything a regular function can,
such as call an API or write to a database:
python-sandbox/activities.py
from
temporalio
import
activity
@activity
.
defn
async
def
greet
(
name
:
str
)
-
>
str
:
return
f"Hello
{
name
}
"
To define a Workflow, decorate a class with
@workflow.defn
and its entry point method with
@workflow.run
. The
Workflow calls the Activity with
workflow.execute_activity()
and sets a timeout on it:
python-sandbox/workflows.py
from
datetime
import
timedelta
from
temporalio
import
workflow
with
workflow
.
unsafe
.
imports_passed_through
(
)
:
from
activities
import
greet
@workflow
.
defn
class
SayHelloWorkflow
:
@workflow
.
run
async
def
run
(
self
,
name
:
str
)
-
>
str
:
return
await
workflow
.
execute_activity
(
greet
,
name
,
schedule_to_close_timeout
=
timedelta
(
seconds
=
10
)
,
)
A Worker registers the Workflow and the Activity, then polls a Task Queue for work.
Features of Temporal in Python
​
Workflow Definitions run in a sandbox that raises an error when Workflow code makes a known non-deterministic call, such
as reading the system clock. Pass your Activity and data model modules through the sandbox with
workflow.unsafe.imports_passed_through()
, as the example does. See
Python SDK sandbox
.
An Activity can be an
async def
function or a regular function. Write an Activity that makes blocking calls as a
regular function, because a blocking call in an
async def
Activity stalls every other task on the Worker's event loop.
See
Sync vs async
.
Temporal Python technical resources
​
Python SDK Quickstart - Setup Guide
Python API Documentation
Python SDK Code Samples
Python SDK GitHub
Python SDK integrations
Temporal 101 in Python Free Course
Build a Job Queue with Standalone Activities Tutorial
Get connected with the Temporal Python community
​
Temporal Python Community Slack
Python SDK Forum