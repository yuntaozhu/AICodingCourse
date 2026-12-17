# Snapshot

> Source: https://docs.cursor.com/
> Fetched for Coding Everything module KB (educational).

- Agents Window overview | SpaceXSI DocsAPIGrok BuildGrok BotGrokSearch docs⌘KGet Grok BuildGet Grok BuildAgents WindowGet startedOverviewQuickstartDownload and installYour first projectBuild an AI coding agentMigrate from VS CodeMigrate from JetBrainsHelp centerChangelogLearnAgentToolsCustomizeGuidesReferenceTroubleshootingTerminal UIGet startedEveryday useAgents and automationCustomizeSecurity and enterpriseReferenceCloud and APIsCloud AgentsCode reviewIntegrationsSecuritySelf-hosted machinesOriginSDKsAgent SDKAPIsAdmin &amp; plansTeamsEnterpriseAccess and identitySecurity and complianceModels and pricingAccount and billing
GROK BUILDGet startedGet startedGet started

# Agents Window

Grok Build is a coding agent for building ambitious software. Use it to understand your codebase, plan and build features, fix bugs, review changes, and work with the tools you already use. For Grok Build in your terminal, see the Terminal UI.

DownloadGet startedGrok Build on the desktop and in the terminal. In the Agents Window an agent takes a task, works it step by step and hands back the change; in the editor the change lands in the open files for review; in the terminal the same agent plans, builds with two subagents and reports back.

DesktopCLINew ChatAutomationsCustomizeProjects

Billing revamp3dOnboarding6dDocs search17dRepositories

webUsage dashboardInvite by emailapiWebhook retriesRotate API keysmobileFix iOS sign-inAcme EngineeringUsage dashboardUsage dashboardWrite up the brief for the usage dashboard from the notes in #growth.Thought 2s

Drafted docs/usage-dashboard.md: daily totals per model, the top requests by cost, and a CSV export, all from usage_events in ClickHouse.

Send follow-upGrok 4.7usage-dashboardLocal9%Projects and repositories down the side; each agent works its task and hands back the change.

Hand off the work. Review what comes back.

AgentsEditor
## Start here

Open the Agents WindowOpen it from the editor, switch back, and see what only the Agents Window has.
- Get startedGo from install to your first useful change.
- Models and pricingCompare models, usage pools, and plan pricing.
- Release notesKeep up with new features, improvements, and fixes.

## What you can do

    - Plan and buildPlan Mode asks clarifying questions, then writes a step-by-step plan you can edit.Plan · Notification preferencesAdd the preferences columnBuild the preferences pageAdd the notifications routeWire up optimistic updatesTest toggles and validationPlan Mode · 1 of 5 doneBuildFind and fix bugsPaste the error and the agent reads the stack trace, finds the code and patches it.TypeError · pastedCannot read &#x27;profile&#x27;ProfilePage.tsx · +3const user = useUser();+if (!user.profile) {+  return &lt;Onboarding /&gt;;+}return &lt;Profile /&gt;;128 tests passedReview changesFind Issues reviews every edit line by line and flags problems before you commit.Review · 3 files changedCheckoutSummary.tsx+6useCartTotal.ts+8−3useCartTotal.test.ts+6Find Issues · 1 issueuseCartTotal.ts:14Stale response winsFixIn depthUnderstand your codeCustomize the Agents WindowConnect your workflow
## More resources

DownloadsGet the desktop app for your computer.
- HelpAnswers to common questions, and troubleshooting guides.
   Prefer your terminal? The Terminal UI runs Grok Build as the grok command: an interactive TUI, headless runs in scripts and CI, and the Agent Client Protocol for editors. Terminal UI overview

## For admins

    - Teams and EnterpriseSign in with SAML SSO, provision with SCIM and enforce Privacy Mode for everyone.Admin · NorthwindSingle sign-on · Okta, SAML 2.0SCIM provisioning · 409 usersSyncedPrivacy ModeEnforcedAudit logPriya enforced Privacy Mode14:02Tom connected Okta13:48
- Teams vs EnterpriseSeat prices, support response times and every admin control, Teams beside Enterprise.By planControlTeamsEnterprisePrice per seat$30+CustomSSO (SAML or OIDC)SCIM provisioning—Audit logs—Model access—
## Explore the Agents Window documentation

Get started

Overview
- Quickstart
- Download and install
- Your first project
- Build an AI coding agent
- Migrate from VS Code
- Migrate from VS Code — quick guide
- Migrate from JetBrains
- Help center
- ChangelogLearn

Course overview
- How AI models work
- Hallucinations
- Tokens and pricing
- Context
- Tool calling
- Agents
- Working with agents
- Understanding your codebase
- Developing features
- Finding and fixing bugs
- Reviewing and testing code
- Customizing agents
- Putting it all together
- Coding agents
- Agentic coding
- AI pair programming
- Multi-agent coding
- Background agents
- Vibe coding
   Agent

 - Overview
- Agents Window
- Projects
- Projects — quick guide
- Agent review
- Planning
- Planning — quick guide
- Prompting
- Voice chat
- Debugging
- Debugging — quick guide
- Design mode
- Security
- Run modes
- Agent mode
- Ask mode
- Max mode on legacy plans
   Tools

 - Terminal
- Terminal — quick guide
- Browser
- Browser — quick guide
- Search
- Canvases
- Worktrees
- Tab completion
- Side chats
- Conversation search
- Shared transcripts
   Customize

 - Overview
- Plugins
- Plugins — quick guide
- Rules
- Rules — quick guide
- Skills
- Skills — quick guide
- Subagents
- Hooks
- MCP
- Install links
- MCP — quick guide
- @ mentions and context
- Extensions
- Themes and appearance
- AWS Bedrock
- Extension API
   Guides

 - Code understanding
- Prototyping
- Cloud Agents
- Code modernization
- Debugging
- Test generation
- Code review
- Documentation
- Web development
- Data science
- Python
- JavaScript and TypeScript
- iOS and macOS (Swift)
- Java
- C#
- Product managers
- Designers
- Sales engineers
- Support
   Reference

 - Permissions
- Sandbox
- Ignore files
- Ignore files — quick guide
- Plugins manifest
- Third-party hooks
- Keyboard shortcuts
- Keyboard shortcuts — quick guide
   Troubleshooting

 - Agent troubleshooting
- Tab completions
- Installation and startup
- Minimum version policy
- Network, proxy and remote
- Extension conflicts
- Performance
- Reporting a bug
           Next    QuickstartWas this page helpful?

   Yes  No

  Last updated December 9, 2026

            Copy for LLMView as MarkdownWas this page helpful?

   Yes  No
