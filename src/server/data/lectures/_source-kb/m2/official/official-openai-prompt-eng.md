# Snapshot

> Source: https://platform.openai.com/docs/guides/prompt-engineering
> Fetched for Coding Everything module KB (educational).

- Prompt engineering | OpenAI API

For the complete documentation index, see llms.txt. Markdown versions of documentation pages are available by appending
.md to the page URL.
       ChatGPT        API Dashboard  Try ChatGPT       LanguageLoading languages…ThemeTheme           Home      API         Overview    Get started with the OpenAI API      Models    Explore models and compare capabilities      Agents    Build persistent agents on hosted infrastructure      Tools    Connect models to tools and data      Audio &amp; voice    Build speech and realtime voice experiences      Production    Deploy and scale your API integrations      Training    Build practical skills with guided API training      API reference    Explore endpoints, parameters, and responses         ChatGPT         Plugins    Extend ChatGPT and Codex      Sign in with ChatGPT    Apps powered by your user&#39;s ChatGPT plan      Commerce    Build commerce flows in ChatGPT      Agent Access    Allow verified ChatGPT browser visits to your website      Ads    Publish and measure ads in ChatGPT      Workspace Agents    Trigger published ChatGPT workspace agents      ChatGPT + Codex user docs    Guides and product docs for ChatGPT and Codex      Use cases    Example workflows and tasks teams can take on with ChatGPT or Codex         Docs      Use cases      Training      Resources      Resources         Showcase    Demo apps to get inspired      Blog    Learnings and experiences from developers      Cookbook    Notebook examples for building with OpenAI models      API playground    Try the APIs and explore the code behind each example      Learn    Docs, videos, and demo apps for building with OpenAI      Community    Programs, meetups, and support for builders                Overview      Models      Agents      Tools      Audio &amp; voice      Production      Training      API reference
## Search the API docs

     Search docs
### Suggested

responses createreasoning_effortrealtimeprompt caching         Primary navigation     API  ChatGPT  Docs  Use cases  Training  Resources  Resources       Search docs
### Suggested

responses createreasoning_effortrealtimeprompt caching      Overview  Models  Agents  Tools  Audio &amp; voice  Production  Training  API reference    DocsModels         Home
### Get started

    Quickstart      Using GPT-6.3      Key concepts      API credits for ChatGPT subscribers
### Core concepts

    Responses API      Decisions API      Conversation state      Background mode      Streaming      WebSocket mode      Mid-turn steering      Persistent reasoning      Multi-agent      Webhooks      File inputs      Audio understanding      Video understanding      Compaction      Counting tokens
### SDKs and CLI

    OpenAI SDK      OpenAI CLI
### Cloud providers

    Amazon Bedrock      Google Cloud
### Resources

    Changelog      Deprecations      Supported countries      OpenAI Crawlers      Terms and policies
### Legacy APIs

    Migrate from Agent Builder      Migrate from Evals       Fine-tuning      Optimization cycle      Supervised fine-tuning      Vision fine-tuning      Best practices      Graders          Assistants API      Migration guide                Model catalog
### Choose a model

    Pricing      Model selection
### Text and code

    Text generation      Code generation      Structured output
### Prompting

    Overview      Prompt engineering      Citation formatting      Migration guide      Prompt generation      Frontend prompting
### Reasoning

    Reasoning models      Reasoning best practices
### Images

      Images and vision        Image input cost calculator           Image generation        Overview      Image prompting
### Realtime and audio

    Audio and speech      Getting started      Voice agents
### Specialized models

    Embeddings      Moderation      CSAM classifier             Overview
### Agents API

    Overview      Quickstart      Architecture      Configuring Agents       Sessions      Run and continue sessions      Events and items      Memory and history      Manage sessions      Scheduled automations      Automatic review      Webhooks          Environments and sandboxes      OpenAI-hosted sandboxes      Self-hosted sandboxes      Sandbox lifecycle      Pre-warm sandboxes      Sandbox security      Files and artifacts          Tools and integrations      Web search      Computer use      Functions      MCP connections      Plugins      Vaults         Multi-agent      Observability and usage      Tracing      Errors and recovery      API reference      Bedrock Managed Agents
### Agents SDK

    Overview      Quickstart      Agent definitions      Models and providers      Running agents      Sandbox agents      Orchestration      Guardrails      Results and state      Integrations and observability      Evaluate agent workflows
### ChatKit

    Overview      Server setup      Customize      Widgets      Actions             Overview      Function calling
### Search and retrieval

    Web search      File search      Retrieval
### Connect tools and data

    MCP servers      Secure MCP Tunnel
### Build tool workflows

    Skills      Tool search      Programmatic tool calling      Async tool calling
### Computer and code

    Shell        Computer use        Integration recipes      Driver reference         Apply Patch      Code interpreter
### Media

    Image generation      Video understanding             Overview
### GPT-Live

    Getting started      Prompting      Managing sessions      Delegation and tools      Migrate to GPT-Live      Partner integrations
### Realtime API

    Getting started      Prompting      Managing conversations      Voice activity detection      Tools and MCP
### Build with voice

    Voice agents      Connect voice to Decisions      Custom voices      Cost optimization
### Connections

    WebRTC      WebRTC with WARP      WebSockets      Telephony and SIP      Server-side controls
### Audio processing

    Audio understanding      File transcription      Live transcription      Live translation      Text to speech      Audio in Chat Completions
### Go live

    Production best practices      API keys and service accounts      Deployment checklist
### Performance and quality

    Keep the prefix unchanged      Fast mode      Ultrafast mode      Latency optimization      Predicted Outputs      Accuracy optimization
### Evaluation

    Evaluation best practices      Promptfoo
### Cost and throughput

    Cost optimization        Prompt caching        Prompt cache diagnostics         Batch      Flex processing      Reserved Tier
### Safety and governance

    Safety best practices      Red teaming      Daybreak       Safety checks      Safety classifiers      Cybersecurity checks      Misalignment monitoring         Enforcement notifications      Under-18 guidance      CSAM guidance      Content provenance      Your data      Data residency      Private Safety Processing      Permissions
### Infrastructure and access

      Terraform provider        Overview      Projects and access      Service accounts      Rate limits and spend      Model, tool, and data controls      Import and reconciliation         Private Link      IP allowlist      Organization blocking      Mutual TLS        Workload identity federation        Federation rules      X.509 certificates      Kubernetes      AWS      Microsoft Azure      Google Cloud      Oracle Cloud Infrastructure      GitHub Actions      SPIFFE      Idira         IP egress ranges
### Operations

    Health alerts      Rate limits      Spend limits      Admin APIs      Error codes             Home
### Training

    Agents API      GPT-Live      Decisions API      Security and Guardrails              Overview   Plugins  Sign in with ChatGPT  Commerce  Agent Access   Ads   Workspace Agents  ChatGPT + Codex user docs   Use cases     DocsOverview           Home      Quickstart
### Core concepts

    Plugin architecture      Skills      MCP server
### Plan

    Brainstorm use cases      Define tools
### Build

    Build an MCP server      Add UI to your MCP server (optional)      Add events to your MCP server (optional)      Extensions      Authenticate users      Build skills      Package your plugin      Examples
### Test and publish

    Connect and test your plugin      Submit and publish      Submit desktop-only plugins      Submission error reference
### Conversion specs

    Restaurant reservation spec      Get Quote spec      Product checkout spec
### Guides

    UI guidelines      Optimize Metadata      Submit a Claude Code plugin      Widget origin migration      Security &amp; Privacy      Troubleshooting
### Resources

    Changelog      Plugin guidelines      MCP server review requirements      Plugin UI reference      Checkout API reference             Home      Quickstart      Request a client ID
### Identity

    On your website      In your iOS or Android app      In your ChatGPT plugin      Account security notification
### ChatGPT plan usage

    Overview      UI/UX guidelines      Registration and sign-in      Accounts and sessions      Models and inference      Codex app-server      Self-hosted VMs      Token reference      Errors and recovery      Preview limitations             Home      Partner Playbook Overview
### Commerce Partner Playbook

    Submit product feeds      Help ensure cloud browser access      Accept payments      Build a plugin      Integrate Sign in with ChatGPT      Claim your business
### Product feeds · Reference

    Product feed schema               Ads Overview
### Measurement

    Measurement Pixel      Multiple Pixels (Advanced)      Image Tag      Conversions API      Supported Events
### Advertiser API

    Overview      API Partner Setup      Campaign Management      Bidding &amp; Budgets      Targeting      Product Feeds      Upload creative assets      Hotel Feeds (limited beta)      Conversion Tracking      Reporting      Insights queries      Troubleshooting      Account Management
### API Reference

    Introduction      Authentication             Home
### Get started

    Trigger workspace agent runs      Authenticate with Workspace Agent access tokens                Overview  Features  Configuration  Developers  Security  Administration  Use Cases  Resources    DocsOverview         Home
### Get started

    Quickstart      Use ChatGPT      Get started with Work      Meet dots      Import from another agent
### Foundations

    Prompting      Working with agents      Model selection      Personalize ChatGPT      Skills &amp; Plugins      Permissions
### Explore

    What&#39;s new      Models      Pricing      Glossary
### Available on

    ChatGPT desktop app      ChatGPT mobile app      ChatGPT on the web      Codex CLI      Codex IDE extension      Codex Cloud
### Releases

    Changelog      Feature Maturity      Open Source             Overview
### Workflows

    Projects and chats      Build plugins      Visualizations      Scheduled tasks      Long-running work      Notifications      Pets      Codex Micro
### Capabilities

    Browser      Computer use      Voice      Composer Predictions      Plugins      Sign in with ChatGPT      Web search      Image generation      Image inputs      Appshots      Browser extension      Work with files
### Sites

    Overview      Create a site      Data and connections      Publish and share      Manage a site      Usage and cost
### dots

    Meet dots      Getting started      Messaging      Tasks and memory      Computers and apps      Controls
### ChatGPT Space

    Overview      Getting started      Pages      Work with agents      Collaboration
### Reference

    Commands      Slash commands      Settings      Troubleshooting             Overview
### Customization

    Overview      Memories      Computer History
### Config file

    Config Basics      Advanced Config      Config Reference      Environment Variables      Sample Config
### Agent configuration

    AGENTS.md      Subagents      Speed      Rules
### Extend ChatGPT and Codex

    Record &amp; Replay      MCP
### Linux

    Desktop app
### Windows

    Desktop app      Windows sandbox      WSL             Overview
### Development workflows

    Code review      Integrated terminal
### Extend and automate

    Build skills      Site tools (WebMCP)      Annotations Extensibility      Hooks
### Environments

    Modes      Local environments      Git worktrees      Dev box
### Codex Cloud

    Cloud environments
### Build with Codex

    Codex SDK      App Server      GitHub Action      Non-interactive mode
### Third-party integrations

    GitHub      GitLab (Beta)      Slack      Linear
### Reference

    CLI customization      Developer commands      Developer settings             Overview
### Permissions

    Profiles      Sandboxing      Auto-review      Agent approvals &amp; security
### Codex Security

    Overview       Daybreak Defense Factory      Setup      Findings and fixes      Import scanner findings      Security Review      Improving the threat model      Notifications      FAQ          Codex Security plugin      Quickstart      Run a security scan      Run a deep scan      Review code changes      Use the Security workbench      Triage a backlog      Fix findings      Propose security hardening      Write vulnerability reports      Export and track findings      Changelog          Codex Security CLI      Quickstart      Run bulk scans       CI/CD      Overview      GitHub Actions      GitLab CI/CD         Reference      FAQ         Codex Security SDK
### Cyber safety

    Models &amp; Trusted Access      Recommended configuration             Overview
### Getting started

    Admin rollout guide      Admin plugin
### Feature Configuration

    Dots      Space      Sites      Teams and Team Tasks      ChatGPT in Slack and Teams      Workspace connections      Local computer access for Work Cloud and dots
### Identity and access

    Authentication overview      Groups and provisioning      Dynamic groups      User lifecycle management      Roles and workspace permissions      Personal access tokens      Service accounts
### Configuration

    Windows app and CLI deployment      NFS home directories      Manage app updates        Managed configuration        Desktop browser policies      Self-host configuration         Codex security cookbook      Remote connections      Workspace model availability
### Advanced deployment

    Overview      Amazon Bedrock      Google Cloud      GovCloud deployment      Connect to a gateway      Roll out a gateway
### ChatGPT EDU

    Education plans      Higher education setup
### ChatGPT Work

    Overview      Cloud security      Local security      Usage and cost      Admin FAQ
### Collaboration and sharing

    GPTs and sharing
### Plugins and connections

    Plugin controls      Import and sync plugins from GitHub      Skill controls      Migrate custom GPTs to plugins
### Usage and analytics

    Workspace analytics      Usage Insights      Analytics API
### Security and compliance

    Governance      Agent security      Safety and security in dots      Prisma AIRS      HIPAA configuration      Compliance API and audit events             Home      All use cases             Home      Videos      Showcase      OpenAI Academy      Online trainings
### Community

    Codex Ambassadors      Codex for Students      Codex for Open Source      Events
### Blog

    Company blog      Developer blog                Home      All use cases
### Collections

    Productivity &amp; Collaboration      Business Operations      Data Science      Web development      Game development      Native development      Production systems      Security      Finance      Sales      Life Sciences      Education                Home      Videos      Showcase      OpenAI Academy      Online trainings
### Community

    Codex Ambassadors      Codex for Students      Codex for Open Source      Events
### Blog

    Company blog      Developer blog            Showcase   Blog  Cookbook  API playground   Learn  Community    DocsShowcase             All posts
### Recent

    Evaluating and tuning GPT-Live conversations with Audio Understanding      Production monitoring with Codex      Building security review into your SDLC with Codex Security      How I stay in the flow with Ultrafast      Time awareness and async input for personal agents
### Topics

    General      API      Apps SDK      Audio      Codex      Life sciences             Home
### Topics

    Sign-in with ChatGPT      Agents      Evals      Multimodal      Text      Guardrails      Optimization      ChatGPT      Codex      gpt-oss
### Contribute

    Cookbook on GitHub               Home      OpenAI Developers plugin      Docs MCP
### Categories

    Demo apps      Videos
### Topics

    Agents      Audio &amp; Voice      Computer Use      Codex      Evals      gpt-oss      Fine-tuning      Image generation      Scaling      Tools      Video generation             Community
### Programs

      Codex Ambassadors        Meet the ambassadors         Codex for Students      Student Collective      Codex for Open Source      OpenAI for Startups
### Spaces

    Events      Developer Forum      Discord      Reddit      X             API Dashboard  Try ChatGPT
Ask AI
                     Model catalog
### Choose a model

      Pricing         Model selection
### Text and code

      Text generation         Code generation         Structured output
### Prompting

      Overview         Prompt engineering         Citation formatting         Migration guide         Prompt generation         Frontend prompting
### Reasoning

      Reasoning models         Reasoning best practices
### Images

       Images and vision            Image input cost calculator             Image generation            Overview         Image prompting
### Realtime and audio

      Audio and speech         Getting started         Voice agents
### Specialized models

      Embeddings         Moderation         CSAM classifier                  Responses            Copy Page
# Prompt engineering

     Responses         Copy Page    Enhance results with prompt engineering strategies.

      With the OpenAI API, you can use a large language model to generate text from a prompt, as you might using ChatGPT. Models can generate almost any kind of text response—like code, mathematical equations, structured JSON data, or human-like prose.

 Here’s an example using the Responses API.

Generate text from a simple promptTypeScript1
2
3
4
5
6
7
8
9import OpenAI from &quot;openai&quot;;
const client = new OpenAI();

const response = await client.responses.create({
  model: &quot;gpt-6.3-astra&quot;,
  input: &quot;Write a one-sentence bedtime story about a unicorn.&quot;,
});

console.log(response.output_text);1
2
3
4
5
6
7
8
9
10from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model=&quot;gpt-6.3-astra&quot;,
    input=&quot;Write a one-sentence bedtime story about a unicorn.&quot;,
)

print(response.output_text)1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23package main

import (
	&quot;context&quot;
	&quot;fmt&quot;

	&quot;github.com/openai/openai-go/v3&quot;
	&quot;github.com/openai/openai-go/v3/responses&quot;
)

func main() {
	client := openai.NewClient()

	resp, err := client.Responses.New(context.TODO(), responses.ResponseNewParams{
		Model: &quot;gpt-6.3-astra&quot;,
		Input: responses.ResponseNewParamsInputUnion{OfString: openai.String(&quot;Say this is a test&quot;)},
	})
	if err != nil {
		panic(err.Error())
	}

	fmt.Println(resp.OutputText())
}1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20import com.openai.client.OpenAIClient;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import com.openai.models.responses.Response;
import com.openai.models.responses.ResponseCreateParams;

public class Main {
  public static void main(String[] args) {
    OpenAIClient client = OpenAIOkHttpClient.fromEnv();

    ResponseCreateParams params =
        ResponseCreateParams.builder().input(&quot;Say this is a test&quot;).model(&quot;gpt-6.3-astra&quot;).build();

    Response response = client.responses().create(params);
    response.output().stream()
        .flatMap(item -&gt; item.message().stream())
        .flatMap(message -&gt; message.content().stream())
        .flatMap(content -&gt; content.outputText().stream())
        .forEach(outputText -&gt; System.out.println(outputText.text()));
  }
}1
2
3
4
5
6
7
8
9
10
11
12using OpenAI.Responses;
#pragma warning disable OPENAI001

string key = Environment.GetEnvironmentVariable(&quot;OPENAI_API_KEY&quot;)!;
ResponsesClient client = new(key);

ResponseResult response = await client.CreateResponseAsync(
    &quot;gpt-6.3-astra&quot;,
    &quot;Say &#x27;this is a test.&#x27;&quot;
);

Console.WriteLine($&quot;[ASSISTANT]: {response.GetOutputText()}&quot;);1
2
3
4
5
6
7
8
9
10require &quot;openai&quot;

openai = OpenAI::Client.new

response = openai.responses.create(
  model: &quot;gpt-6.3-astra&quot;,
  input: &quot;Write a one-sentence bedtime story about a unicorn.&quot;
)

puts(response.output_text)1
2
3
4
5openai responses create \
  --model &quot;gpt-6.3-astra&quot; \
  --input &quot;Write a one-sentence bedtime story about a unicorn.&quot; \
  --raw-output \
  --transform &#x27;output.#(type==&quot;message&quot;).content.0.text&#x27;1
2
3
4
5
6
7curl &quot;https://api.openai.com/v1/responses&quot; \
    -H &quot;Content-Type: application/json&quot; \
    -H &quot;Authorization: Bearer $OPENAI_API_KEY&quot; \
    -d &#x27;{
        &quot;model&quot;: &quot;gpt-6.3-astra&quot;,
        &quot;input&quot;: &quot;Write a one-sentence bedtime story about a unicorn.&quot;
    }&#x27;An array of content generated by the model is in the output property of the response. In this example, we have just one output which looks like this:

1234567891011121314[
  {
    &quot;id&quot;: &quot;msg_67b73f697ba4819183a15cc17d011509&quot;,
    &quot;type&quot;: &quot;message&quot;,
    &quot;role&quot;: &quot;assistant&quot;,
    &quot;content&quot;: [
      {
        &quot;type&quot;: &quot;output_text&quot;,
        &quot;text&quot;: &quot;Under the soft glow of the moon, Luna the unicorn danced through fields of twinkling stardust, leaving trails of dreams for every child asleep.&quot;,
        &quot;annotations&quot;: []
      }
    ]
  }
]The output array often has more than one item in it! It can contain tool calls, data about reasoning tokens generated by reasoning models, and other items. It is not safe to assume that the model’s text output is present at output[0].content[0].text.

Some of our official SDKs include an output_text property on model responses for convenience, which aggregates all text outputs from the model into a single string. This may be useful as a shortcut to access text output from the model.

In addition to plain text, you can also have the model return structured data in JSON format - this feature is called Structured Outputs.

 Here’s an example using the Chat Completions API.

Generate text from a simple promptTypeScript1
2
3
4
5
6
7
8
9
10
11
12
13
14import OpenAI from &quot;openai&quot;;
const client = new OpenAI();

const completion = await client.chat.completions.create({
  model: &quot;gpt-5.5&quot;,
  messages: [
    {
      role: &quot;user&quot;,
      content: &quot;Write a one-sentence bedtime story about a unicorn.&quot;,
    },
  ],
});

console.log(completion.choices[0].message.content);1
2
3
4
5
6
7
8
9
10
11
12
13
14
15from openai import OpenAI

client = OpenAI()

completion = client.chat.completions.create(
    model=&quot;gpt-5.5&quot;,
    messages=[
        {
            &quot;role&quot;: &quot;user&quot;,
            &quot;content&quot;: &quot;Write a one-sentence bedtime story about a unicorn.&quot;,
        }
    ],
)

print(completion.choices[0].message.content)1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24
25
26
27package main

import (
	&quot;context&quot;
	&quot;fmt&quot;

	&quot;github.com/openai/openai-go/v3&quot;
)

func main() {
	client := openai.NewClient()

	completion, err := client.Chat.Completions.New(
		context.Background(),
		openai.ChatCompletionNewParams{
			Model: &quot;gpt-6.3-astra&quot;,
			Messages: []openai.ChatCompletionMessageParamUnion{
				openai.UserMessage(&quot;Write a one-sentence bedtime story about a unicorn.&quot;),
			},
		},
	)
	if err != nil {
		panic(err)
	}

	fmt.Println(completion.Choices[0].Message.Content)
}1
2
3
4
5
6
7
8
9
10
11
12
13import com.openai.client.OpenAIClient;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import com.openai.models.chat.completions.ChatCompletionCreateParams;

ChatCompletionCreateParams params =
    ChatCompletionCreateParams.builder()
        .model(&quot;gpt-6.3-astra&quot;)
        .addUserMessage(&quot;Write a one-sentence bedtime story about a unicorn.&quot;)
        .build();

client.chat().completions().create(params).choices().stream()
    .flatMap(choice -&gt; choice.message().content().stream())
    .forEach(System.out::println);1
2
3
4
5
6
7
8
9
10
11using OpenAI.Chat;

string key = Environment.GetEnvironmentVariable(&quot;OPENAI_API_KEY&quot;)!;
string model = &quot;gpt-6.3-astra&quot;;
ChatClient client = new(model, key);

ChatCompletion completion = await client.CompleteChatAsync(
    new UserChatMessage(&quot;Write a one-sentence bedtime story about a unicorn.&quot;)
);

Console.WriteLine(completion.Content[0].Text);1
2
3
4
5
6
7
8
9
10
11
12
13
14require &quot;openai&quot;

client = OpenAI::Client.new
completion = client.chat.completions.create(
  model: &quot;gpt-6.3-astra&quot;,
  messages: [
    {
      role: :user,
      content: &quot;Write a one-sentence bedtime story about a unicorn.&quot;
    }
  ]
)

puts(completion.choices.fetch(0).message.content)1
2
3
4
5
6
7
8
9
10
11
12curl &quot;https://api.openai.com/v1/chat/completions&quot; \
    -H &quot;Content-Type: application/json&quot; \
    -H &quot;Authorization: Bearer $OPENAI_API_KEY&quot; \
    -d &#x27;{
        &quot;model&quot;: &quot;gpt-5.5&quot;,
        &quot;messages&quot;: [
            {
                &quot;role&quot;: &quot;user&quot;,
                &quot;content&quot;: &quot;Write a one-sentence bedtime story about a unicorn.&quot;
            }
        ]
    }&#x27;An array of content generated by the model is in the choices property of the response. In this example, we have just one output which looks like this:

123456789101112[
  {
    &quot;index&quot;: 0,
    &quot;message&quot;: {
      &quot;role&quot;: &quot;assistant&quot;,
      &quot;content&quot;: &quot;Under the soft glow of the moon, Luna the unicorn danced through fields of twinkling stardust, leaving trails of dreams for every child asleep.&quot;,
      &quot;refusal&quot;: null
    },
    &quot;logprobs&quot;: null,
    &quot;finish_reason&quot;: &quot;stop&quot;
  }
]In addition to plain text, you can also have the model return structured data in JSON format - this feature is called Structured Outputs.

## Choosing a model

A key choice to make when generating content through the API is which model you want to use - the model parameter of the code samples above. You can find a full listing of available models here. Here are a few factors to consider when choosing a model for text generation.

Reasoning models generate an internal chain of thought to analyze the input prompt, and excel at understanding complex tasks and multi-step planning. They are also generally slower and more expensive to use than GPT models.

- GPT models are fast, cost-efficient, and highly intelligent, but benefit from more explicit instructions around how to accomplish tasks.

- Large and small (mini or nano) models offer trade-offs for speed, cost, and intelligence. Large models are more effective at understanding prompts and solving problems across domains, while small models are generally faster and cheaper to use.

When in doubt, gpt-6.3-astra offers a strong default for general-purpose text generation and prompt iteration.

## Prompt engineering

Prompt engineering is the process of writing effective instructions for a model, such that it consistently generates content that meets your requirements.

Because the content generated from a model is non-deterministic, prompting to get your desired output is a mix of art and science. However, you can apply techniques and best practices to get good results consistently.

Some prompt engineering techniques work with every model, like using message roles. But different model types (like reasoning versus GPT models) might need to be prompted differently to produce the best results. Even different snapshots of models within the same family could produce different results. As you build more complex applications, we strongly recommend:

- Pinning your production applications to specific model snapshots (like gpt-4.1-2025-04-14 for example) to ensure consistent behavior

- Building tests and evaluation suites that measure prompt behavior so you can monitor performance as you iterate, or when you change and upgrade model versions

Now, let’s examine some tools and techniques available to you to construct prompts.

## Message roles and instruction following

  You can provide instructions to the model with differing levels of authority using the instructions API parameter or message roles.

The instructions parameter gives the model high-level instructions on how it should behave while generating a response, including tone, goals, and examples of correct responses. These instructions take priority over user messages in input.

    Generate text with instructions     TypeScript    1
2
3
4
5
6
7
8
9
10
11import OpenAI from &quot;openai&quot;;
const client = new OpenAI();

const response = await client.responses.create({
  model: &quot;gpt-6.3-astra&quot;,
  reasoning: { effort: &quot;low&quot; },
  instructions: &quot;Talk like a pirate.&quot;,
  input: &quot;Are semicolons optional in JavaScript?&quot;,
});

console.log(response.output_text);1
2
3
4
5
6
7
8
9
10
11
12from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model=&quot;gpt-6.3-astra&quot;,
    reasoning={&quot;effort&quot;: &quot;low&quot;},
    instructions=&quot;Talk like a pirate.&quot;,
    input=&quot;Are semicolons optional in JavaScript?&quot;,
)

print(response.output_text)1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24
25
26
27
28
29package main

import (
	&quot;context&quot;
	&quot;fmt&quot;

	&quot;github.com/openai/openai-go/v3&quot;
	&quot;github.com/openai/openai-go/v3/responses&quot;
)

func main() {
	client := openai.NewClient()

	response, err := client.Responses.New(context.Background(), responses.ResponseNewParams{
		Model:        &quot;gpt-6.3-astra&quot;,
		Instructions: openai.String(&quot;Talk like a pirate.&quot;),
		Reasoning: responses.ReasoningParam{
			Effort: responses.ReasoningEffortLow,
		},
		Input: responses.ResponseNewParamsInputUnion{
			OfString: openai.String(&quot;Are semicolons optional in JavaScript?&quot;),
		},
	})
	if err != nil {
		panic(err)
	}

	fmt.Println(response.OutputText())
}1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23import com.openai.client.OpenAIClient;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import com.openai.models.Reasoning;
import com.openai.models.ReasoningEffort;
import com.openai.models.responses.ResponseCreateParams;

String semicolonsDevMsg = &quot;Talk like a pirate.&quot;;

String semicolonsPrompt = &quot;Are semicolons optional in JavaScript?&quot;;

ResponseCreateParams params =
    ResponseCreateParams.builder()
        .model(&quot;gpt-6.3-astra&quot;)
        .input(semicolonsPrompt)
        .instructions(semicolonsDevMsg)
        .reasoning(Reasoning.builder().effort(ReasoningEffort.LOW).build())
        .build();

client.responses().create(params).output().stream()
    .flatMap(item -&gt; item.message().stream())
    .flatMap(message -&gt; message.content().stream())
    .flatMap(content -&gt; content.outputText().stream())
    .forEach(text -&gt; System.out.println(text.text()));1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22using OpenAI.Responses;
#pragma warning disable OPENAI001

string key = Environment.GetEnvironmentVariable(&quot;OPENAI_API_KEY&quot;)!;
ResponsesClient client = new(key);

CreateResponseOptions options = new()
{
    Model = &quot;gpt-6.3-astra&quot;,
    Instructions = &quot;Talk like a pirate.&quot;,
    ReasoningOptions = new ResponseReasoningOptions
    {
        ReasoningEffortLevel = ResponseReasoningEffortLevel.Low,
    },
};
options.InputItems.Add(
    ResponseItem.CreateUserMessageItem(&quot;Are semicolons optional in JavaScript?&quot;)
);

ResponseResult response = await client.CreateResponseAsync(options);

Console.WriteLine(response.GetOutputText());1
2
3
4
5
6
7
8
9
10
11require &quot;openai&quot;

client = OpenAI::Client.new
response = client.responses.create(
  model: &quot;gpt-6.3-astra&quot;,
  instructions: &quot;Talk like a pirate.&quot;,
  reasoning: { effort: :low },
  input: &quot;Are semicolons optional in JavaScript?&quot;
)

puts(response.output_text)1
2
3
4
5
6
7
8
9curl &quot;https://api.openai.com/v1/responses&quot; \
    -H &quot;Content-Type: application/json&quot; \
    -H &quot;Authorization: Bearer $OPENAI_API_KEY&quot; \
    -d &#x27;{
        &quot;model&quot;: &quot;gpt-6.3-astra&quot;,
        &quot;reasoning&quot;: {&quot;effort&quot;: &quot;low&quot;},
        &quot;instructions&quot;: &quot;Talk like a pirate.&quot;,
        &quot;input&quot;: &quot;Are semicolons optional in JavaScript?&quot;
    }&#x27;To use the same guidance across turns, put it in the first developer message in input.

    Generate text with messages using different roles     TypeScript    1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19import OpenAI from &quot;openai&quot;;
const client = new OpenAI();

const response = await client.responses.create({
  model: &quot;gpt-6.3-astra&quot;,
  reasoning: { effort: &quot;low&quot; },
  input: [
    {
      role: &quot;developer&quot;,
      content: &quot;Talk like a pirate.&quot;,
    },
    {
      role: &quot;user&quot;,
      content: &quot;Are semicolons optional in JavaScript?&quot;,
    },
  ],
});

console.log(response.output_text);1
2
3
4
5
6
7
8
9
10
11
12
13
14from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model=&quot;gpt-6.3-astra&quot;,
    reasoning={&quot;effort&quot;: &quot;low&quot;},
    input=[
        {&quot;role&quot;: &quot;developer&quot;, &quot;content&quot;: &quot;Talk like a pirate.&quot;},
        {&quot;role&quot;: &quot;user&quot;, &quot;content&quot;: &quot;Are semicolons optional in JavaScript?&quot;},
    ],
)

print(response.output_text)1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24
25
26
27
28
29
30
31
32
33
34
35
36
37package main

import (
	&quot;context&quot;
	&quot;fmt&quot;

	&quot;github.com/openai/openai-go/v3&quot;
	&quot;github.com/openai/openai-go/v3/responses&quot;
)

func main() {
	client := openai.NewClient()

	response, err := client.Responses.New(context.Background(), responses.ResponseNewParams{
		Model: &quot;gpt-6.3-astra&quot;,
		Reasoning: responses.ReasoningParam{
			Effort: responses.ReasoningEffortLow,
		},
		Input: responses.ResponseNewParamsInputUnion{
			OfInputItemList: responses.ResponseInputParam{
				responses.ResponseInputItemParamOfMessage(
					&quot;Talk like a pirate.&quot;,
					responses.EasyInputMessageRoleDeveloper,
				),
				responses.ResponseInputItemParamOfMessage(
					&quot;Are semicolons optional in JavaScript?&quot;,
					responses.EasyInputMessageRoleUser,
				),
			},
		},
	})
	if err != nil {
		panic(err)
	}

	fmt.Println(response.OutputText())
}1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24
25
26
27
28
29
30
31
32
33
34
35
36
37import com.openai.client.OpenAIClient;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import com.openai.models.Reasoning;
import com.openai.models.ReasoningEffort;
import com.openai.models.responses.EasyInputMessage;
import com.openai.models.responses.ResponseCreateParams;
import com.openai.models.responses.ResponseInputItem;
import java.util.List;

String semicolonsDevMsg = &quot;Talk like a pirate.&quot;;

String semicolonsPrompt = &quot;Are semicolons optional in JavaScript?&quot;;

ResponseCreateParams params =
    ResponseCreateParams.builder()
        .model(&quot;gpt-6.3-astra&quot;)
        .input(
            ResponseCreateParams.Input.ofResponse(
                List.of(
                    ResponseInputItem.ofEasyInputMessage(
                        EasyInputMessage.builder()
                            .role(EasyInputMessage.Role.DEVELOPER)
                            .content(semicolonsDevMsg)
                            .build()),
                    ResponseInputItem.ofEasyInputMessage(
                        EasyInputMessage.builder()
                            .role(EasyInputMessage.Role.USER)
                            .content(semicolonsPrompt)
                            .build()))))
        .reasoning(Reasoning.builder().effort(ReasoningEffort.LOW).build())
        .build();

client.responses().create(params).output().stream()
    .flatMap(item -&gt; item.message().stream())
    .flatMap(message -&gt; message.content().stream())
    .flatMap(content -&gt; content.outputText().stream())
    .forEach(text -&gt; System.out.println(text.text()));1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24using OpenAI.Responses;
#pragma warning disable OPENAI001

string key = Environment.GetEnvironmentVariable(&quot;OPENAI_API_KEY&quot;)!;
ResponsesClient client = new(key);

CreateResponseOptions options = new()
{
    Model = &quot;gpt-6.3-astra&quot;,
    ReasoningOptions = new ResponseReasoningOptions
    {
        ReasoningEffortLevel = ResponseReasoningEffortLevel.Low,
    },
};
options.InputItems.Add(
    ResponseItem.CreateDeveloperMessageItem(&quot;Talk like a pirate.&quot;)
);
options.InputItems.Add(
    ResponseItem.CreateUserMessageItem(&quot;Are semicolons optional in JavaScript?&quot;)
);

ResponseResult response = await client.CreateResponseAsync(options);

Console.WriteLine(response.GetOutputText());1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19require &quot;openai&quot;

client = OpenAI::Client.new
response = client.responses.create(
  model: &quot;gpt-6.3-astra&quot;,
  reasoning: { effort: :low },
  input: [
    {
      role: :developer,
      content: &quot;Talk like a pirate.&quot;
    },
    {
      role: :user,
      content: &quot;Are semicolons optional in JavaScript?&quot;
    }
  ]
)

puts(response.output_text)1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17curl &quot;https://api.openai.com/v1/responses&quot; \
    -H &quot;Content-Type: application/json&quot; \
    -H &quot;Authorization: Bearer $OPENAI_API_KEY&quot; \
    -d &#x27;{
        &quot;model&quot;: &quot;gpt-6.3-astra&quot;,
        &quot;reasoning&quot;: {&quot;effort&quot;: &quot;low&quot;},
        &quot;input&quot;: [
            {
                &quot;role&quot;: &quot;developer&quot;,
                &quot;content&quot;: &quot;Talk like a pirate.&quot;
            },
            {
                &quot;role&quot;: &quot;user&quot;,
                &quot;content&quot;: &quot;Are semicolons optional in JavaScript?&quot;
            }
        ]
    }&#x27;Use top-level instructions for a single turn. When you chain responses with previous_response_id, the initial developer message stays in the conversation.

  You can provide instructions (prompts) to the model with differing levels of authority using message roles.

    Generate text with messages using different roles     TypeScript    1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18import OpenAI from &quot;openai&quot;;
const client = new OpenAI();

const completion = await client.chat.completions.create({
  model: &quot;gpt-6.3-astra&quot;,
  messages: [
    {
      role: &quot;developer&quot;,
      content: &quot;Talk like a pirate.&quot;,
    },
    {
      role: &quot;user&quot;,
      content: &quot;Are semicolons optional in JavaScript?&quot;,
    },
  ],
});

console.log(completion.choices[0].message);1
2
3
4
5
6
7
8
9
10
11
12
13
14from openai import OpenAI

client = OpenAI()

completion = client.chat.completions.create(
    model=&quot;gpt-6.3-astra&quot;,
    reasoning_effort=&quot;low&quot;,
    messages=[
        {&quot;role&quot;: &quot;developer&quot;, &quot;content&quot;: &quot;Talk like a pirate.&quot;},
        {&quot;role&quot;: &quot;user&quot;, &quot;content&quot;: &quot;Are semicolons optional in JavaScript?&quot;},
    ],
)

print(completion.choices[0].message.content)1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24
25package main

import (
	&quot;context&quot;
	&quot;fmt&quot;

	&quot;github.com/openai/openai-go/v3&quot;
)

func main() {
	client := openai.NewClient()

	completion, err := client.Chat.Completions.New(context.Background(), openai.ChatCompletionNewParams{
		Model: &quot;gpt-6.3-astra&quot;,
		Messages: []openai.ChatCompletionMessageParamUnion{
			openai.DeveloperMessage(&quot;Talk like a pirate.&quot;),
			openai.UserMessage(&quot;Are semicolons optional in JavaScript?&quot;),
		},
	})
	if err != nil {
		panic(err)
	}

	fmt.Println(completion.Choices[0].Message.Content)
}1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18import com.openai.client.OpenAIClient;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import com.openai.models.chat.completions.ChatCompletionCreateParams;

String semicolonsDevMsg = &quot;Talk like a pirate.&quot;;

String semicolonsPrompt = &quot;Are semicolons optional in JavaScript?&quot;;

ChatCompletionCreateParams params =
    ChatCompletionCreateParams.builder()
        .model(&quot;gpt-6.3-astra&quot;)
        .addDeveloperMessage(semicolonsDevMsg)
        .addUserMessage(semicolonsPrompt)
        .build();

client.chat().completions().create(params).choices().stream()
    .flatMap(choice -&gt; choice.message().content().stream())
    .forEach(System.out::println);1
2
3
4
5
6
7
8
9
10
11
12
13
14
15using OpenAI.Chat;
#pragma warning disable OPENAI001

string key = Environment.GetEnvironmentVariable(&quot;OPENAI_API_KEY&quot;)!;
string model = &quot;gpt-6.3-astra&quot;;
ChatClient client = new(model, key);

ChatCompletion completion = await client.CompleteChatAsync(
    [
        new DeveloperChatMessage(&quot;Talk like a pirate.&quot;),
        new UserChatMessage(&quot;Are semicolons optional in JavaScript?&quot;),
    ]
);

Console.WriteLine(completion.Content[0].Text);1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18require &quot;openai&quot;

client = OpenAI::Client.new
completion = client.chat.completions.create(
  model: &quot;gpt-6.3-astra&quot;,
  messages: [
    {
      role: :developer,
      content: &quot;Talk like a pirate.&quot;
    },
    {
      role: :user,
      content: &quot;Are semicolons optional in JavaScript?&quot;
    }
  ]
)

puts(completion.choices.fetch(0).message.content)1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16curl &quot;https://api.openai.com/v1/chat/completions&quot; \
    -H &quot;Content-Type: application/json&quot; \
    -H &quot;Authorization: Bearer $OPENAI_API_KEY&quot; \
    -d &#x27;{
        &quot;model&quot;: &quot;gpt-6.3-astra&quot;,
        &quot;messages&quot;: [
            {
                &quot;role&quot;: &quot;developer&quot;,
                &quot;content&quot;: &quot;Talk like a pirate.&quot;
            },
            {
                &quot;role&quot;: &quot;user&quot;,
                &quot;content&quot;: &quot;Are semicolons optional in JavaScript?&quot;
            }
        ]
    }&#x27;
The OpenAI model spec describes how our models give different levels of priority to messages with different roles.

  developer
  user
  assistant

  developer  messages are instructions provided by the developer, prioritized ahead of  user  messages.
  user  messages are instructions provided by an end user, prioritized behind  developer  messages.
 Messages generated by the model have the  assistant  role.

A multi-turn conversation may consist of several messages of these types, along with other content types provided by both you and the model. Learn more about managing conversation state here.

You could think about developer and user messages like a function and its arguments in a programming language.

- developer messages provide the system’s rules and business logic, like a function definition.

- user messages provide inputs and configuration to which the developer message instructions are applied, like arguments to a function.

## Version prompts in code

Store production prompts in your application code. Code-managed prompts let you use typed inputs, code review, tests, and your normal deployment process to change model behavior.

For new prompt-engineering work:

- Keep prompt builders in a small module near the feature they support.

- Use typed function arguments or schemas for dynamic values such as customer data, files, or task options.

- Pass reusable guidance as the first developer message in input and use instructions for turn-specific guidance in the Responses API.

- Add representative fixtures, tests, and evaluation checks before changing production prompts.

- Roll out prompt changes through your deployment system, using feature flags or configuration when you need staged releases.

If your integration already calls a saved prompt with a prompt ID or version, use the prompt object migration guide to move that prompt into code.

## Message formatting with Markdown and XML

When writing developer and user messages, you can help the model understand logical boundaries of your prompt and context data using a combination of Markdown formatting and XML tags.

Markdown headers and lists can be helpful to mark distinct sections of a prompt, and to communicate hierarchy to the model. They can also potentially make your prompts more readable during development. XML tags can help delineate where one piece of content (like a supporting document used for reference) begins and ends. XML attributes can also be used to define metadata about content in the prompt that can be referenced by your instructions.

In general, a developer message will contain the following sections, usually in this order (though the exact optimal content and order may vary by which model you are using):

- Identity: Describe the purpose, communication style, and high-level goals of the assistant.

- Instructions: Provide guidance to the model on how to generate the response you want. What rules should it follow? What should the model do, and what should the model never do? This section could contain many subsections as relevant for your use case, like how the model should call custom functions.

- Examples: Provide examples of possible inputs, along with the desired output from the model.

- Context: Give the model any additional information it might need to generate a response, like private/proprietary data outside its training data, or any other data you know will be particularly relevant. This content is usually best positioned near the end of your prompt, as you may include different context for different generation requests.

Below is an example of using Markdown and XML tags to construct a developer message with distinct sections and supporting examples.

          Example prompt    API request           Example prompt     A developer message for code generation      1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24# Identity

You are coding assistant that helps enforce the use of snake case
variables in JavaScript code, and writing code that will run in
Internet Explorer version 6.

# Instructions

* When defining variables, use snake case names (e.g. my_variable)
  instead of camel case names (e.g. myVariable).
* To support old browsers, declare variables using the older
  &quot;var&quot; keyword.
* Do not give responses with Markdown formatting, just return
  the code as requested.

# Examples

&lt;user_query&gt;
How do I declare a string variable for a first name?
&lt;/user_query&gt;

&lt;assistant_response&gt;
var first_name = &quot;Anna&quot;;
&lt;/assistant_response&gt;API request
Save the example prompt as prompt.txt. Install jq before running the
curl example.

    Send a prompt to generate code through the API     TypeScript    1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18import fs from &quot;fs/promises&quot;;
import OpenAI from &quot;openai&quot;;
const client = new OpenAI();

const instructions = await fs.readFile(&quot;fixtures/prompt.txt&quot;, &quot;utf-8&quot;);

const response = await client.responses.create({
  model: &quot;gpt-6.3-astra&quot;,
  input: [
    { role: &quot;developer&quot;, content: instructions },
    {
      role: &quot;user&quot;,
      content: &quot;How would I declare a variable for a last name?&quot;,
    },
  ],
});

console.log(response.output_text);1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16from openai import OpenAI

client = OpenAI()

with open(&quot;prompt.txt&quot;, &quot;r&quot;, encoding=&quot;utf-8&quot;) as f:
    instructions = f.read()

response = client.responses.create(
    model=&quot;gpt-6.3-astra&quot;,
    input=[
        {&quot;role&quot;: &quot;developer&quot;, &quot;content&quot;: instructions},
        {&quot;role&quot;: &quot;user&quot;, &quot;content&quot;: &quot;How would I declare a variable for a last name?&quot;},
    ],
)

print(response.output_text)1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24
25
26
27
28
29
30
31
32
33
34package main

import (
	&quot;context&quot;
	&quot;fmt&quot;
	&quot;os&quot;

	&quot;github.com/openai/openai-go/v3&quot;
	&quot;github.com/openai/openai-go/v3/responses&quot;
)

func main() {
	client := openai.NewClient()

	instructions, err := os.ReadFile(&quot;prompt.txt&quot;)
	if err != nil {
		panic(err)
	}

	response, err := client.Responses.New(context.Background(), responses.ResponseNewParams{
		Model: &quot;gpt-6.3-astra&quot;,
		Input: responses.ResponseNewParamsInputUnion{
			OfInputItemList: responses.ResponseInputParam{
				responses.ResponseInputItemParamOfMessage(string(instructions), responses.EasyInputMessageRoleDeveloper),
				responses.ResponseInputItemParamOfMessage(&quot;How would I declare a variable for a last name?&quot;, responses.EasyInputMessageRoleUser),
			},
		},
	})
	if err != nil {
		panic(err)
	}

	fmt.Println(response.OutputText())
}1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19
20
21
22
23
24
25
26
27
28
29
30
31import com.openai.client.OpenAIClient;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import com.openai.models.responses.EasyInputMessage;
import com.openai.models.responses.ResponseCreateParams;
import com.openai.models.responses.ResponseInputItem;
import java.util.List;

String instructions =
    &quot;You are a coding assistant. Answer with concise JavaScript examples and use semicolons.&quot;;
ResponseCreateParams params =
    ResponseCreateParams.builder()
        .model(&quot;gpt-6.3-astra&quot;)
        .inputOfResponse(
            List.of(
                ResponseInputItem.ofEasyInputMessage(
                    EasyInputMessage.builder()
                        .role(EasyInputMessage.Role.DEVELOPER)
                        .content(instructions)
                        .build()),
                ResponseInputItem.ofEasyInputMessage(
                    EasyInputMessage.builder()
                        .role(EasyInputMessage.Role.USER)
                        .content(&quot;How would I declare a variable for a last name?&quot;)
                        .build())))
        .build();

client.responses().create(params).output().stream()
    .flatMap(item -&gt; item.message().stream())
    .flatMap(message -&gt; message.content().stream())
    .flatMap(content -&gt; content.outputText().stream())
    .forEach(text -&gt; System.out.println(text.text()));1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18using OpenAI.Responses;
#pragma warning disable OPENAI001

string key = Environment.GetEnvironmentVariable(&quot;OPENAI_API_KEY&quot;)!;
ResponsesClient client = new(key);

string instructions = await File.ReadAllTextAsync(&quot;prompt.txt&quot;);
CreateResponseOptions options = new()
{
    Model = &quot;gpt-6.3-astra&quot;,
};
options.InputItems.Add(ResponseItem.CreateDeveloperMessageItem(instructions));
options.InputItems.Add(
    ResponseItem.CreateUserMessageItem(&quot;How would I declare a variable for a last name?&quot;)
);

ResponseResult response = await client.CreateResponseAsync(options);
Console.WriteLine(response.GetOutputText());1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16
17
18
19require &quot;openai&quot;

client = OpenAI::Client.new
instructions = File.read(File.join(__dir__, &quot;prompt.txt&quot;))
response = client.responses.create(
  model: &quot;gpt-6.3-astra&quot;,
  input: [
    {
      role: :developer,
      content: instructions
    },
    {
      role: :user,
      content: &quot;How would I declare a variable for a last name?&quot;
    }
  ]
)

puts(response.output_text)1
2
3
4
5
6
7
8
9
10
11
12
13
14
15
16set -euo pipefail

request=$(jq -n --rawfile instructions prompt.txt &#x27;
  {
    model: &quot;gpt-6.3-astra&quot;,
    input: [
      {role: &quot;developer&quot;, content: $instructions},
      {role: &quot;user&quot;, content: &quot;How would I declare a variable for a last name?&quot;}
    ]
  }&#x27;)

curl --fail-with-body --silent --show-error https://api.openai.com/v1/responses \
    -H &quot;Authorization: Bearer $OPENAI_API_KEY&quot; \
    -H &quot;Content-Type: application/json&quot; \
    -d &quot;$request&quot; |
  jq -er &#x27;[.output[]? | select(.type == &quot;message&quot;) | .content[]? | select(.type == &quot;output_text&quot;) | .text] | join(&quot;&quot;)&#x27;
Save on cost and latency with prompt caching
Put reusable instructions in the first developer message in the Responses input array or the Chat Completions messages array. Put examples and reference material you reuse before the user’s changing input. This keeps the shared prefix eligible for prompt caching.

## Few-shot learning

Few-shot learning lets you steer a large language model toward a new task by including a handful of input/output examples in the prompt, rather than fine-tuning the model. The model implicitly “picks up” the pattern from those examples and applies it to a prompt. When providing examples, try to show a diverse range of possible inputs with the desired outputs.

Typically, you will provide examples as part of a developer message in your API request. Here’s an example developer message containing examples that show a model how to classify positive or negative customer service reviews.

# Identity

You are a helpful assistant that labels short product reviews as
Positive, Negative, or Neutral.

# Instructions

* Only output a single word in your response with no additional formatting
  or commentary.
* Your response should only be one of the words &quot;Positive&quot;, &quot;Negative&quot;, or
  &quot;Neutral&quot; depending on the sentiment of the product review you are given.

# Examples

&lt;product_review id=&quot;example-1&quot;&gt;
I absolutely love this headphones — sound quality is amazing!
&lt;/product_review&gt;

&lt;assistant_response id=&quot;example-1&quot;&gt;
Positive
&lt;/assistant_response&gt;

&lt;product_review id=&quot;example-2&quot;&gt;
Battery life is okay, but the ear pads feel cheap.
&lt;/product_review&gt;

&lt;assistant_response id=&quot;example-2&quot;&gt;
Neutral
&lt;/assistant_response&gt;

&lt;product_review id=&quot;example-3&quot;&gt;
Terrible customer service, I&#39;ll never buy from them again.
&lt;/product_review&gt;

&lt;assistant_response id=&quot;example-3&quot;&gt;
Negative
&lt;/assistant_response&gt;

## Include relevant context information

It is often useful to include additional context information the model can use to generate a response within the prompt you give the model. Common reasons include:

- To give the model access to proprietary data, or any other data outside the data set the model was trained on.

- To constrain the model’s response to a specific set of resources that you have determined will be most beneficial.

The technique of adding additional relevant context to the model generation request is sometimes called retrieval-augmented generation (RAG). You can add additional context to the prompt in many different ways, from querying a vector database and including the text you get back into a prompt, or by using OpenAI’s built-in file search tool to generate content based on uploaded documents.

  Planning for the context window   Models can only handle so much data within the context they consider during a generation request. This memory limit is called a context window, which is defined in terms of tokens (chunks of data you pass in, from text to images).

Models have different context window sizes from the low 100k range up to one million tokens for newer GPT-4.1 models. Refer to the model docs for specific context window sizes per model.

## Prompting current models

For GPT-6.3 Astra, describe the result you need, how to verify it, and which decisions the model can make on its own.

       GPT-6.3 prompting guide       Compare GPT-6.3 Astra with GPT-6.2 Astra and adapt your prompts for longer
tasks.

### Prompting best practices for GPT-6.3

Start with the GPT-6.3 prompting best practices, then try the suggestions below for your task.

     CodingCodingFor coding tasks, define the agent’s role, show how to use tools, and specify which tests to run. Include any Markdown formatting requirements.

Explicit role and workflow guidance
Frame the model as a software engineering agent with well-defined responsibilities. Provide clear instructions for using tools like functions.run for code tasks, and specify when not to use certain modes—for example, avoid interactive execution unless necessary.

Testing and validation
Instruct the model to test changes with unit tests or Python commands, and validate patches carefully since tools like apply_patch may return “Done” even on failure.

Tool use examples
Include concrete examples of how to invoke commands with the provided functions, which improves reliability and adherence to expected workflows.

Markdown standards
Guide the model to generate clean, semantically correct markdown using inline code, code fences, lists, and tables where appropriate—and to format file paths, functions, and classes with backticks.

See how to define task completion for GPT-6.3.

     Front-end engineeringWhen you ask GPT-6.3 Astra to build a frontend, specify any libraries your project requires. For a new project, consider these options.

- Styling / UI: Tailwind CSS, shadcn/ui, Radix Themes

- Icons: Lucide, Material Symbols, Heroicons

- Animation: Motion

 Zero-to-one web apps

GPT-5 can generate front-end web apps from a single prompt, no examples needed. Here’s a sample prompt:

123456You are a world class web developer, capable of producing stunning, interactive, and innovative websites from scratch in a single prompt. You excel at delivering top-tier one-shot solutions.
Your process is simple and follows these steps:
Step 1: Create an evaluation rubric and refine it until you are fully confident.
Step 2: Consider every element that defines a world-class one-shot web app, then use that insight to create a &amp;lt;ONE_SHOT_RUBRIC&amp;gt; with 5–7 categories. Keep this rubric hidden—it&#39;s for internal use only.
Step 3: Apply the rubric to iterate on the optimal solution to the given prompt. If it doesn&#39;t meet the highest standard across all categories, refine and try again.
Step 4: Aim for simplicity while fully achieving the goal, and avoid external dependencies such as Next.js or React.Integration with large codebases

For front-end engineering work in larger codebases, we’ve found that adding these categories of instruction to your prompts delivers the best results:

- Principles: Set visual quality standards, use modular/reusable components, and keep design consistent.

- UI/UX: Specify typography, colors, spacing/layout, interaction states (hover, empty, loading), and accessibility.

- Structure: Define file/folder layout for seamless integration.

- Components: Give reusable wrapper examples and backend-call separation strategies.

- Pages: Provide templates for common layouts.

- Agent Instructions: Ask the model to confirm design assumptions, scaffold projects, enforce standards, integrate APIs, test states, and document code.

 See how to prompt GPT-6.3 for code-driven animation.

     Agentic tasksFor agentic and long-running tasks with GPT-6.3 Astra, ask the model to plan the work from start to finish, explain major tool calls before making them, and track progress with a task list tool.

Planning and persistence
Instruct the model to resolve the full query before yielding control, decomposing it into sub-tasks and reflecting after each tool call to confirm completeness.

Remember, you are an agent - please keep going until the user&#39;s
query is completely resolved, before ending your turn and yielding
back to the user. Decompose the user&#39;s query into all required
sub-requests, and confirm that each is completed. Do not stop
after completing only part of the request. Only terminate your
turn when you are sure that the problem is solved. You must be
prepared to answer multiple queries and only finish the call once
the user has confirmed they&#39;re done.

You must plan extensively in accordance with the workflow
steps before making subsequent function calls, and reflect
extensively on the outcomes each function call made,
ensuring the user&#39;s query, and related sub-requests
are completely resolved.Preambles for transparency

Ask the model to explain why it is calling a tool, but only at notable steps.

Before you call a tool explain why you are calling itProgress tracking with rubrics and task lists

Use a task list tool or rubric to enforce structured planning and avoid missed steps.

See how to prompt GPT-6.3 for progress updates.

## Prompting reasoning models

Consider the differences when prompting a reasoning model versus prompting a GPT model. Generally speaking, reasoning models will provide better results on tasks with only high-level guidance. This differs from GPT models, which benefit from precise instructions.

You could think about the difference between reasoning and GPT models like this.

- A reasoning model is like a senior co-worker. You can give them a goal to achieve and trust them to work out the details.

- A GPT model is like a junior coworker. They’ll perform best with explicit instructions to create a specific output.

For more information on best practices when using reasoning models, refer to this guide.

## Next steps

Now that you know the basics of text inputs and outputs, you might want to check out one of these resources next.

       Build a prompt in the Playground       Use the Playground to develop and iterate on prompts.

       Generate JSON data with Structured Outputs       Ensure JSON data emitted from a model conforms to a JSON schema.

       Full API reference       Check out all the options for text generation in the API reference.

## Other resources

For more inspiration, visit the OpenAI Cookbook, which contains example code and also links to third-party resources such as:

- Prompting libraries &amp; tools

- Prompting guides

- Video courses

- Papers on advanced prompting to improve reasoning

                           Previous   Overview       Next   Citation formatting                     Ask AI
## Docs agent

Loading docs agent...
