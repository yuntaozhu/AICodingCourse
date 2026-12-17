/**
 * Auto-generated from lectures/_source-kb/MANIFEST.json
 * Re-run: node scripts/gen-module-source-kb-highlights.mjs
 */
export type SourceKbHighlight = {
  id: string;
  kind: string;
  title: string;
  sourceUrl: string;
  localPath: string | null;
  access: string;
};

export const SOURCE_KB_ROOT = "src/server/data/lectures/_source-kb";

export const MODULE_ID_BY_CODE: Record<string, string> = {
  "M1": "m1",
  "M2": "m2",
  "M3": "m3",
  "M4": "m4",
  "M5": "m5",
  "M6": "m6",
  "M7": "m7",
  "M8": "m8",
  "M9": "m9",
  "M10": "m10",
  "M11": "m11",
  "M12": "m12",
  "M13-Gov": "m13-gov",
  "M13-Eng": "m13-eng"
};

/** Highlights keyed by lecture moduleId (m1, m13-gov, …) */
export const SOURCE_KB_BY_MODULE_ID: Record<string, SourceKbHighlight[]> = {
  "m1": [
    {
      "id": "paper-lets-verify-step-by-step",
      "kind": "paper",
      "title": "Let's Verify Step by Step (arXiv:2305.20050)",
      "sourceUrl": "https://arxiv.org/abs/2305.20050",
      "localPath": "m1/papers/paper-lets-verify-step-by-step.pdf",
      "access": "oa"
    },
    {
      "id": "paper-codex-humaneval",
      "kind": "paper",
      "title": "Evaluating LLMs Trained on Code (HumanEval)",
      "sourceUrl": "https://arxiv.org/abs/2107.03374",
      "localPath": "m1/papers/paper-codex-humaneval.pdf",
      "access": "oa"
    },
    {
      "id": "res-anthropic-prompt-eng",
      "kind": "official",
      "title": "Anthropic Prompt Engineering Overview",
      "sourceUrl": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview",
      "localPath": "m1/official/res-anthropic-prompt-eng.md",
      "access": "official"
    },
    {
      "id": "res-cursor-docs",
      "kind": "official",
      "title": "Cursor Official Documentation",
      "sourceUrl": "https://docs.cursor.com/",
      "localPath": "m1/official/res-cursor-docs.md",
      "access": "official"
    }
  ],
  "m2": [
    {
      "id": "paper-opendev-terminal-agents",
      "kind": "paper",
      "title": "Building Effective AI Coding Agents for the Terminal: Scaffolding, Harness & Context Engineering (arXiv:2603.05344)",
      "sourceUrl": "https://arxiv.org/abs/2603.05344",
      "localPath": "m2/papers/paper-opendev-terminal-agents.pdf",
      "access": "oa"
    },
    {
      "id": "paper-graph-rag-survey",
      "kind": "paper",
      "title": "Graph Retrieval-Augmented Generation: A Survey (arXiv:2408.08921)",
      "sourceUrl": "https://arxiv.org/abs/2408.08921",
      "localPath": "m2/papers/paper-graph-rag-survey.pdf",
      "access": "oa"
    },
    {
      "id": "res-openai-prompt-guide",
      "kind": "official",
      "title": "OpenAI Prompt Engineering Guide",
      "sourceUrl": "https://platform.openai.com/docs/guides/prompt-engineering",
      "localPath": "m2/official/res-openai-prompt-guide.md",
      "access": "official"
    },
    {
      "id": "res-anthropic-cookbooks",
      "kind": "repo",
      "title": "Anthropic Claude Cookbooks",
      "sourceUrl": "https://github.com/anthropics/claude-cookbooks",
      "localPath": "m2/repos/anthropics_claude-cookbooks.md",
      "access": "repo"
    }
  ],
  "m3": [
    {
      "id": "res-owasp-llm-top10",
      "kind": "official",
      "title": "OWASP Top 10 for Large Language Model Applications",
      "sourceUrl": "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
      "localPath": "m3/official/res-owasp-llm-top10.md",
      "access": "official"
    },
    {
      "id": "res-vibe-vibe",
      "kind": "repo",
      "title": "datawhalechina/vibe-vibe",
      "sourceUrl": "https://github.com/datawhalechina/vibe-vibe",
      "localPath": "m3/repos/datawhalechina_vibe-vibe.md",
      "access": "repo"
    },
    {
      "id": "res-aicg-sec-eval",
      "kind": "repo",
      "title": "Tencent/AICGSecEval",
      "sourceUrl": "https://github.com/Tencent/AICGSecEval",
      "localPath": "m3/repos/Tencent_AICGSecEval.md",
      "access": "repo"
    },
    {
      "id": "beyond-vibe-coding",
      "kind": "book",
      "title": "Beyond Vibe Coding: From Coder to AI-Era Developer",
      "sourceUrl": "https://beyond.addy.ie",
      "localPath": null,
      "access": "commercial-book"
    }
  ],
  "m4": [
    {
      "id": "res-mcp-spec",
      "kind": "official",
      "title": "Model Context Protocol (MCP) Official Specification",
      "sourceUrl": "https://modelcontextprotocol.io/",
      "localPath": "m4/official/res-mcp-spec.md",
      "access": "official"
    },
    {
      "id": "res-mcp-servers-repo",
      "kind": "repo",
      "title": "modelcontextprotocol/servers",
      "sourceUrl": "https://github.com/modelcontextprotocol/servers",
      "localPath": "m4/repos/modelcontextprotocol_servers.md",
      "access": "repo"
    },
    {
      "id": "res-anthropics-skills",
      "kind": "repo",
      "title": "anthropics/skills",
      "sourceUrl": "https://github.com/anthropics/skills",
      "localPath": "m4/repos/anthropics_skills.md",
      "access": "repo"
    },
    {
      "id": "res-aicoding-cookbook",
      "kind": "repo",
      "title": "lili-luo/aicoding-cookbook",
      "sourceUrl": "https://github.com/lili-luo/aicoding-cookbook",
      "localPath": "m4/repos/lili-luo_aicoding-cookbook.md",
      "access": "repo"
    }
  ],
  "m5": [
    {
      "id": "sonarsource-7-habits-ai-coding",
      "kind": "paper",
      "title": "7 Habits of Highly Effective AI Coding",
      "sourceUrl": "https://www.sonarsource.com/7-habits-of-highly-effective-ai-coding-ebook.pdf",
      "localPath": "m5/papers/sonarsource-7-habits-ai-coding.pdf",
      "access": "oa"
    },
    {
      "id": "iasalut-ai-code-good-practice",
      "kind": "paper",
      "title": "Good Practice Guide for Code Development in AI Solutions in Health",
      "sourceUrl": "https://iasalut.cat/wp-content/uploads/2023/05/Good-practice-guide-for-code-development-in-Artificial-Intelligence-solutions-in-health.pdf",
      "localPath": "m5/papers/iasalut-ai-code-good-practice.pdf",
      "access": "oa"
    },
    {
      "id": "paper-ai-coding-scientific-2410",
      "kind": "paper",
      "title": "AI for scientific coding (2410.02156)",
      "sourceUrl": "https://arxiv.org/abs/2410.02156",
      "localPath": "m5/papers/paper-ai-coding-scientific-2410.pdf",
      "access": "oa"
    },
    {
      "id": "res-loop-engineering",
      "kind": "repo",
      "title": "mdayan8/everything-about-loop-engineering",
      "sourceUrl": "https://github.com/mdayan8/everything-about-loop-engineering",
      "localPath": "m5/repos/mdayan8_everything-about-loop-engineering.md",
      "access": "repo"
    }
  ],
  "m6": [
    {
      "id": "paper-llm-as-a-judge",
      "kind": "paper",
      "title": "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (arXiv:2306.05685)",
      "sourceUrl": "https://arxiv.org/abs/2306.05685",
      "localPath": "m6/papers/paper-llm-as-a-judge.pdf",
      "access": "oa"
    },
    {
      "id": "paper-sleeper-agents",
      "kind": "paper",
      "title": "Sleeper Agents: Training Deceptive LLMs that Persist Through Safety Training (arXiv:2401.05566)",
      "sourceUrl": "https://arxiv.org/abs/2401.05566",
      "localPath": "m6/papers/paper-sleeper-agents.pdf",
      "access": "oa"
    },
    {
      "id": "res-aicoding-flow",
      "kind": "repo",
      "title": "Terry-Mao/AICodingFlow",
      "sourceUrl": "https://github.com/Terry-Mao/AICodingFlow",
      "localPath": "m6/repos/Terry-Mao_AICodingFlow.md",
      "access": "repo"
    },
    {
      "id": "sonarsource-7-habits-ai-coding",
      "kind": "paper",
      "title": "7 Habits of Highly Effective AI Coding",
      "sourceUrl": "https://www.sonarsource.com/7-habits-of-highly-effective-ai-coding-ebook.pdf",
      "localPath": "m5/papers/sonarsource-7-habits-ai-coding.pdf",
      "access": "oa"
    }
  ],
  "m7": [
    {
      "id": "extra-dora-metrics",
      "kind": "official",
      "title": "DORA / DevOps Research metrics overview",
      "sourceUrl": "https://dora.dev/research/",
      "localPath": "m7/official/extra-dora-metrics.md",
      "access": "official"
    },
    {
      "id": "res-aicoding-research",
      "kind": "repo",
      "title": "aicodingresearch/aicoding",
      "sourceUrl": "https://github.com/aicodingresearch/aicoding",
      "localPath": "m7/repos/aicodingresearch_aicoding.md",
      "access": "repo"
    },
    {
      "id": "res-pinchbench-skill",
      "kind": "repo",
      "title": "pinchbench/skill",
      "sourceUrl": "https://github.com/pinchbench/skill",
      "localPath": "m7/repos/pinchbench_skill.md",
      "access": "repo"
    },
    {
      "id": "paper-ai-coding-scientific-2410",
      "kind": "paper",
      "title": "AI for scientific coding (2410.02156)",
      "sourceUrl": "https://arxiv.org/abs/2410.02156",
      "localPath": "m5/papers/paper-ai-coding-scientific-2410.pdf",
      "access": "oa"
    }
  ],
  "m8": [
    {
      "id": "official-anthropic-building-effective-agents",
      "kind": "official",
      "title": "Anthropic: Building effective agents",
      "sourceUrl": "https://www.anthropic.com/engineering/building-effective-agents",
      "localPath": "m8/official/official-anthropic-building-effective-agents.md",
      "access": "official"
    },
    {
      "id": "extra-openai-agents-guide",
      "kind": "official",
      "title": "OpenAI Agents / orchestration docs hub",
      "sourceUrl": "https://platform.openai.com/docs/guides/agents",
      "localPath": "m8/official/extra-openai-agents-guide.md",
      "access": "official"
    },
    {
      "id": "res-learn-harness-engineering",
      "kind": "repo",
      "title": "walkinglabs/learn-harness-engineering",
      "sourceUrl": "https://github.com/walkinglabs/learn-harness-engineering",
      "localPath": "m8/repos/walkinglabs_learn-harness-engineering.md",
      "access": "repo"
    },
    {
      "id": "extra-anthropic-skills-repo",
      "kind": "repo",
      "title": "anthropics/skills",
      "sourceUrl": "https://github.com/anthropics/skills",
      "localPath": "m8/repos/anthropics_skills.md",
      "access": "repo"
    }
  ],
  "m9": [
    {
      "id": "copy-kaggle-prompt-m9",
      "kind": "paper",
      "title": "Google Prompt Engineering Whitepaper PDF v4 (m9 copy)",
      "sourceUrl": "https://www.kaggle.com/whitepaper-prompt-engineering",
      "localPath": "m9/papers/paper-google-kaggle-prompt-pdf.pdf",
      "access": "oa"
    },
    {
      "id": "mirror-vibe-handbook-m9",
      "kind": "paper",
      "title": "The Vibe Coder's Handbook (course asset mirror)",
      "sourceUrl": "https://vibecodershandbook.pages.dev/chapters/introduction",
      "localPath": "m9/papers/the-vibe-coders-handbook-2026.pdf",
      "access": "oa"
    },
    {
      "id": "res-cs50-ai",
      "kind": "official",
      "title": "Harvard CS50's Introduction to Artificial Intelligence with Python",
      "sourceUrl": "https://cs50.ai/",
      "localPath": "m9/official/res-cs50-ai.md",
      "access": "official"
    },
    {
      "id": "copy-easy-vibe-m9",
      "kind": "repo",
      "title": "datawhalechina/easy-vibe (m9 local copy)",
      "sourceUrl": "https://github.com/datawhalechina/easy-vibe",
      "localPath": "m9/repos/datawhalechina_easy-vibe.md",
      "access": "repo"
    }
  ],
  "m10": [
    {
      "id": "paper-google-kaggle-prompt-pdf",
      "kind": "paper",
      "title": "Google Prompt Engineering Whitepaper PDF v4",
      "sourceUrl": "https://www.kaggle.com/whitepaper-prompt-engineering",
      "localPath": "m10/papers/paper-google-kaggle-prompt-pdf.pdf",
      "access": "oa"
    },
    {
      "id": "res-openai-cookbook",
      "kind": "repo",
      "title": "OpenAI Cookbook",
      "sourceUrl": "https://github.com/openai/openai-cookbook",
      "localPath": "m10/repos/openai_openai-cookbook.md",
      "access": "repo"
    },
    {
      "id": "official-openai-prompt-eng",
      "kind": "official",
      "title": "OpenAI Prompt Engineering Guide",
      "sourceUrl": "https://platform.openai.com/docs/guides/prompt-engineering",
      "localPath": "m2/official/official-openai-prompt-eng.md",
      "access": "official"
    },
    {
      "id": "res-easy-vibe",
      "kind": "repo",
      "title": "datawhalechina/easy-vibe",
      "sourceUrl": "https://github.com/datawhalechina/easy-vibe",
      "localPath": "m1/repos/datawhalechina_easy-vibe.md",
      "access": "repo"
    }
  ],
  "m11": [
    {
      "id": "res-promptfoo",
      "kind": "official",
      "title": "Promptfoo（LLM Red-Teaming & Regression Eval）",
      "sourceUrl": "https://www.promptfoo.dev/docs/intro/",
      "localPath": "m11/official/res-promptfoo.md",
      "access": "official"
    },
    {
      "id": "res-ms-ai-agents",
      "kind": "repo",
      "title": "AI Agents for Beginners (18 课版)",
      "sourceUrl": "https://github.com/microsoft/ai-agents-for-beginners",
      "localPath": "m11/repos/microsoft_ai-agents-for-beginners.md",
      "access": "repo"
    },
    {
      "id": "res-rohitg00-ai-eng-scratch",
      "kind": "repo",
      "title": "AI Engineering from Scratch (20 阶段 · 542 课)",
      "sourceUrl": "https://github.com/rohitg00/ai-engineering-from-scratch",
      "localPath": "m11/repos/rohitg00_ai-engineering-from-scratch.md",
      "access": "repo"
    },
    {
      "id": "res-genearnold-ai-agent-eng",
      "kind": "repo",
      "title": "GeneArnold: AI-Agent-Engineering-Course",
      "sourceUrl": "https://github.com/GeneArnold/AI-Agent-Engineering-Course",
      "localPath": "m11/repos/GeneArnold_AI-Agent-Engineering-Course.md",
      "access": "repo"
    }
  ],
  "m12": [
    {
      "id": "res-haystack-tutorials",
      "kind": "official",
      "title": "Haystack Official Tutorials（RAG Pipeline & Evaluation）",
      "sourceUrl": "https://haystack.deepset.ai/tutorials",
      "localPath": "m12/official/res-haystack-tutorials.md",
      "access": "official"
    },
    {
      "id": "res-ragas",
      "kind": "official",
      "title": "Ragas（RAG Assessment Framework）",
      "sourceUrl": "https://docs.ragas.io/",
      "localPath": "m12/official/res-ragas.md",
      "access": "official"
    },
    {
      "id": "res-rag-from-scratch",
      "kind": "repo",
      "title": "langchain-ai/rag-from-scratch",
      "sourceUrl": "https://github.com/langchain-ai/rag-from-scratch",
      "localPath": "m12/repos/langchain-ai_rag-from-scratch.md",
      "access": "repo"
    },
    {
      "id": "res-decodingai-llm-wiki",
      "kind": "repo",
      "title": "Decoding AI: LLM Wiki Workshop",
      "sourceUrl": "https://github.com/decodingai-magazine/llm-wiki-workshop",
      "localPath": "m12/repos/decodingai-magazine_llm-wiki-workshop.md",
      "access": "repo"
    }
  ],
  "m13-gov": [
    {
      "id": "paper-code-comprehension-auditing",
      "kind": "paper",
      "title": "Code Comprehension then Auditing for Unsupervised LLM Evaluation (arXiv:2410.03131)",
      "sourceUrl": "https://arxiv.org/abs/2410.03131",
      "localPath": "m13-gov/papers/paper-code-comprehension-auditing.pdf",
      "access": "oa"
    },
    {
      "id": "copy-sleeper-m13gov",
      "kind": "paper",
      "title": "Sleeper Agents (local copy)",
      "sourceUrl": "https://arxiv.org/abs/2401.05566",
      "localPath": "m13-gov/papers/paper-sleeper-agents.pdf",
      "access": "oa"
    },
    {
      "id": "copy-judge-m13gov",
      "kind": "paper",
      "title": "LLM-as-a-Judge (local copy)",
      "sourceUrl": "https://arxiv.org/abs/2306.05685",
      "localPath": "m13-gov/papers/paper-llm-as-a-judge.pdf",
      "access": "oa"
    },
    {
      "id": "extra-promptfoo-m13",
      "kind": "official",
      "title": "Promptfoo Docs (Gov primary)",
      "sourceUrl": "https://www.promptfoo.dev/docs/intro/",
      "localPath": "m13-gov/official/extra-promptfoo-m13.md",
      "access": "official"
    }
  ],
  "m13-eng": [
    {
      "id": "extra-github-actions-oidc",
      "kind": "official",
      "title": "GitHub Actions OIDC",
      "sourceUrl": "https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect",
      "localPath": "m13-eng/official/extra-github-actions-oidc.md",
      "access": "official"
    },
    {
      "id": "copy-agents-m13eng",
      "kind": "official",
      "title": "Anthropic Building effective agents (local copy)",
      "sourceUrl": "https://www.anthropic.com/engineering/building-effective-agents",
      "localPath": "m13-eng/official/official-anthropic-building-effective-agents.md",
      "access": "official"
    },
    {
      "id": "res-decodingai-coding-agent",
      "kind": "repo",
      "title": "Decoding AI: Building a Coding Agent from Scratch",
      "sourceUrl": "https://github.com/decodingai-magazine/building-a-coding-agent-from-scratch-course",
      "localPath": "m13-eng/repos/decodingai-magazine_building-a-coding-agent-from-scratch-course.md",
      "access": "repo"
    },
    {
      "id": "extra-harness-m13eng",
      "kind": "repo",
      "title": "walkinglabs/learn-harness-engineering",
      "sourceUrl": "https://github.com/walkinglabs/learn-harness-engineering",
      "localPath": "m13-eng/repos/walkinglabs_learn-harness-engineering.md",
      "access": "repo"
    }
  ]
};

/** Highlights keyed by teaching package / LoopStudio moduleCode (M1, M13-Gov, …) */
export const SOURCE_KB_BY_MODULE_CODE: Record<string, SourceKbHighlight[]> = {
  "M1": [
    {
      "id": "paper-lets-verify-step-by-step",
      "kind": "paper",
      "title": "Let's Verify Step by Step (arXiv:2305.20050)",
      "sourceUrl": "https://arxiv.org/abs/2305.20050",
      "localPath": "m1/papers/paper-lets-verify-step-by-step.pdf",
      "access": "oa"
    },
    {
      "id": "paper-codex-humaneval",
      "kind": "paper",
      "title": "Evaluating LLMs Trained on Code (HumanEval)",
      "sourceUrl": "https://arxiv.org/abs/2107.03374",
      "localPath": "m1/papers/paper-codex-humaneval.pdf",
      "access": "oa"
    },
    {
      "id": "res-anthropic-prompt-eng",
      "kind": "official",
      "title": "Anthropic Prompt Engineering Overview",
      "sourceUrl": "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview",
      "localPath": "m1/official/res-anthropic-prompt-eng.md",
      "access": "official"
    },
    {
      "id": "res-cursor-docs",
      "kind": "official",
      "title": "Cursor Official Documentation",
      "sourceUrl": "https://docs.cursor.com/",
      "localPath": "m1/official/res-cursor-docs.md",
      "access": "official"
    }
  ],
  "M2": [
    {
      "id": "paper-opendev-terminal-agents",
      "kind": "paper",
      "title": "Building Effective AI Coding Agents for the Terminal: Scaffolding, Harness & Context Engineering (arXiv:2603.05344)",
      "sourceUrl": "https://arxiv.org/abs/2603.05344",
      "localPath": "m2/papers/paper-opendev-terminal-agents.pdf",
      "access": "oa"
    },
    {
      "id": "paper-graph-rag-survey",
      "kind": "paper",
      "title": "Graph Retrieval-Augmented Generation: A Survey (arXiv:2408.08921)",
      "sourceUrl": "https://arxiv.org/abs/2408.08921",
      "localPath": "m2/papers/paper-graph-rag-survey.pdf",
      "access": "oa"
    },
    {
      "id": "res-openai-prompt-guide",
      "kind": "official",
      "title": "OpenAI Prompt Engineering Guide",
      "sourceUrl": "https://platform.openai.com/docs/guides/prompt-engineering",
      "localPath": "m2/official/res-openai-prompt-guide.md",
      "access": "official"
    },
    {
      "id": "res-anthropic-cookbooks",
      "kind": "repo",
      "title": "Anthropic Claude Cookbooks",
      "sourceUrl": "https://github.com/anthropics/claude-cookbooks",
      "localPath": "m2/repos/anthropics_claude-cookbooks.md",
      "access": "repo"
    }
  ],
  "M3": [
    {
      "id": "res-owasp-llm-top10",
      "kind": "official",
      "title": "OWASP Top 10 for Large Language Model Applications",
      "sourceUrl": "https://owasp.org/www-project-top-10-for-large-language-model-applications/",
      "localPath": "m3/official/res-owasp-llm-top10.md",
      "access": "official"
    },
    {
      "id": "res-vibe-vibe",
      "kind": "repo",
      "title": "datawhalechina/vibe-vibe",
      "sourceUrl": "https://github.com/datawhalechina/vibe-vibe",
      "localPath": "m3/repos/datawhalechina_vibe-vibe.md",
      "access": "repo"
    },
    {
      "id": "res-aicg-sec-eval",
      "kind": "repo",
      "title": "Tencent/AICGSecEval",
      "sourceUrl": "https://github.com/Tencent/AICGSecEval",
      "localPath": "m3/repos/Tencent_AICGSecEval.md",
      "access": "repo"
    },
    {
      "id": "beyond-vibe-coding",
      "kind": "book",
      "title": "Beyond Vibe Coding: From Coder to AI-Era Developer",
      "sourceUrl": "https://beyond.addy.ie",
      "localPath": null,
      "access": "commercial-book"
    }
  ],
  "M4": [
    {
      "id": "res-mcp-spec",
      "kind": "official",
      "title": "Model Context Protocol (MCP) Official Specification",
      "sourceUrl": "https://modelcontextprotocol.io/",
      "localPath": "m4/official/res-mcp-spec.md",
      "access": "official"
    },
    {
      "id": "res-mcp-servers-repo",
      "kind": "repo",
      "title": "modelcontextprotocol/servers",
      "sourceUrl": "https://github.com/modelcontextprotocol/servers",
      "localPath": "m4/repos/modelcontextprotocol_servers.md",
      "access": "repo"
    },
    {
      "id": "res-anthropics-skills",
      "kind": "repo",
      "title": "anthropics/skills",
      "sourceUrl": "https://github.com/anthropics/skills",
      "localPath": "m4/repos/anthropics_skills.md",
      "access": "repo"
    },
    {
      "id": "res-aicoding-cookbook",
      "kind": "repo",
      "title": "lili-luo/aicoding-cookbook",
      "sourceUrl": "https://github.com/lili-luo/aicoding-cookbook",
      "localPath": "m4/repos/lili-luo_aicoding-cookbook.md",
      "access": "repo"
    }
  ],
  "M5": [
    {
      "id": "sonarsource-7-habits-ai-coding",
      "kind": "paper",
      "title": "7 Habits of Highly Effective AI Coding",
      "sourceUrl": "https://www.sonarsource.com/7-habits-of-highly-effective-ai-coding-ebook.pdf",
      "localPath": "m5/papers/sonarsource-7-habits-ai-coding.pdf",
      "access": "oa"
    },
    {
      "id": "iasalut-ai-code-good-practice",
      "kind": "paper",
      "title": "Good Practice Guide for Code Development in AI Solutions in Health",
      "sourceUrl": "https://iasalut.cat/wp-content/uploads/2023/05/Good-practice-guide-for-code-development-in-Artificial-Intelligence-solutions-in-health.pdf",
      "localPath": "m5/papers/iasalut-ai-code-good-practice.pdf",
      "access": "oa"
    },
    {
      "id": "paper-ai-coding-scientific-2410",
      "kind": "paper",
      "title": "AI for scientific coding (2410.02156)",
      "sourceUrl": "https://arxiv.org/abs/2410.02156",
      "localPath": "m5/papers/paper-ai-coding-scientific-2410.pdf",
      "access": "oa"
    },
    {
      "id": "res-loop-engineering",
      "kind": "repo",
      "title": "mdayan8/everything-about-loop-engineering",
      "sourceUrl": "https://github.com/mdayan8/everything-about-loop-engineering",
      "localPath": "m5/repos/mdayan8_everything-about-loop-engineering.md",
      "access": "repo"
    }
  ],
  "M6": [
    {
      "id": "paper-llm-as-a-judge",
      "kind": "paper",
      "title": "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (arXiv:2306.05685)",
      "sourceUrl": "https://arxiv.org/abs/2306.05685",
      "localPath": "m6/papers/paper-llm-as-a-judge.pdf",
      "access": "oa"
    },
    {
      "id": "paper-sleeper-agents",
      "kind": "paper",
      "title": "Sleeper Agents: Training Deceptive LLMs that Persist Through Safety Training (arXiv:2401.05566)",
      "sourceUrl": "https://arxiv.org/abs/2401.05566",
      "localPath": "m6/papers/paper-sleeper-agents.pdf",
      "access": "oa"
    },
    {
      "id": "res-aicoding-flow",
      "kind": "repo",
      "title": "Terry-Mao/AICodingFlow",
      "sourceUrl": "https://github.com/Terry-Mao/AICodingFlow",
      "localPath": "m6/repos/Terry-Mao_AICodingFlow.md",
      "access": "repo"
    },
    {
      "id": "sonarsource-7-habits-ai-coding",
      "kind": "paper",
      "title": "7 Habits of Highly Effective AI Coding",
      "sourceUrl": "https://www.sonarsource.com/7-habits-of-highly-effective-ai-coding-ebook.pdf",
      "localPath": "m5/papers/sonarsource-7-habits-ai-coding.pdf",
      "access": "oa"
    }
  ],
  "M7": [
    {
      "id": "extra-dora-metrics",
      "kind": "official",
      "title": "DORA / DevOps Research metrics overview",
      "sourceUrl": "https://dora.dev/research/",
      "localPath": "m7/official/extra-dora-metrics.md",
      "access": "official"
    },
    {
      "id": "res-aicoding-research",
      "kind": "repo",
      "title": "aicodingresearch/aicoding",
      "sourceUrl": "https://github.com/aicodingresearch/aicoding",
      "localPath": "m7/repos/aicodingresearch_aicoding.md",
      "access": "repo"
    },
    {
      "id": "res-pinchbench-skill",
      "kind": "repo",
      "title": "pinchbench/skill",
      "sourceUrl": "https://github.com/pinchbench/skill",
      "localPath": "m7/repos/pinchbench_skill.md",
      "access": "repo"
    },
    {
      "id": "paper-ai-coding-scientific-2410",
      "kind": "paper",
      "title": "AI for scientific coding (2410.02156)",
      "sourceUrl": "https://arxiv.org/abs/2410.02156",
      "localPath": "m5/papers/paper-ai-coding-scientific-2410.pdf",
      "access": "oa"
    }
  ],
  "M8": [
    {
      "id": "official-anthropic-building-effective-agents",
      "kind": "official",
      "title": "Anthropic: Building effective agents",
      "sourceUrl": "https://www.anthropic.com/engineering/building-effective-agents",
      "localPath": "m8/official/official-anthropic-building-effective-agents.md",
      "access": "official"
    },
    {
      "id": "extra-openai-agents-guide",
      "kind": "official",
      "title": "OpenAI Agents / orchestration docs hub",
      "sourceUrl": "https://platform.openai.com/docs/guides/agents",
      "localPath": "m8/official/extra-openai-agents-guide.md",
      "access": "official"
    },
    {
      "id": "res-learn-harness-engineering",
      "kind": "repo",
      "title": "walkinglabs/learn-harness-engineering",
      "sourceUrl": "https://github.com/walkinglabs/learn-harness-engineering",
      "localPath": "m8/repos/walkinglabs_learn-harness-engineering.md",
      "access": "repo"
    },
    {
      "id": "extra-anthropic-skills-repo",
      "kind": "repo",
      "title": "anthropics/skills",
      "sourceUrl": "https://github.com/anthropics/skills",
      "localPath": "m8/repos/anthropics_skills.md",
      "access": "repo"
    }
  ],
  "M9": [
    {
      "id": "copy-kaggle-prompt-m9",
      "kind": "paper",
      "title": "Google Prompt Engineering Whitepaper PDF v4 (m9 copy)",
      "sourceUrl": "https://www.kaggle.com/whitepaper-prompt-engineering",
      "localPath": "m9/papers/paper-google-kaggle-prompt-pdf.pdf",
      "access": "oa"
    },
    {
      "id": "mirror-vibe-handbook-m9",
      "kind": "paper",
      "title": "The Vibe Coder's Handbook (course asset mirror)",
      "sourceUrl": "https://vibecodershandbook.pages.dev/chapters/introduction",
      "localPath": "m9/papers/the-vibe-coders-handbook-2026.pdf",
      "access": "oa"
    },
    {
      "id": "res-cs50-ai",
      "kind": "official",
      "title": "Harvard CS50's Introduction to Artificial Intelligence with Python",
      "sourceUrl": "https://cs50.ai/",
      "localPath": "m9/official/res-cs50-ai.md",
      "access": "official"
    },
    {
      "id": "copy-easy-vibe-m9",
      "kind": "repo",
      "title": "datawhalechina/easy-vibe (m9 local copy)",
      "sourceUrl": "https://github.com/datawhalechina/easy-vibe",
      "localPath": "m9/repos/datawhalechina_easy-vibe.md",
      "access": "repo"
    }
  ],
  "M10": [
    {
      "id": "paper-google-kaggle-prompt-pdf",
      "kind": "paper",
      "title": "Google Prompt Engineering Whitepaper PDF v4",
      "sourceUrl": "https://www.kaggle.com/whitepaper-prompt-engineering",
      "localPath": "m10/papers/paper-google-kaggle-prompt-pdf.pdf",
      "access": "oa"
    },
    {
      "id": "res-openai-cookbook",
      "kind": "repo",
      "title": "OpenAI Cookbook",
      "sourceUrl": "https://github.com/openai/openai-cookbook",
      "localPath": "m10/repos/openai_openai-cookbook.md",
      "access": "repo"
    },
    {
      "id": "official-openai-prompt-eng",
      "kind": "official",
      "title": "OpenAI Prompt Engineering Guide",
      "sourceUrl": "https://platform.openai.com/docs/guides/prompt-engineering",
      "localPath": "m2/official/official-openai-prompt-eng.md",
      "access": "official"
    },
    {
      "id": "res-easy-vibe",
      "kind": "repo",
      "title": "datawhalechina/easy-vibe",
      "sourceUrl": "https://github.com/datawhalechina/easy-vibe",
      "localPath": "m1/repos/datawhalechina_easy-vibe.md",
      "access": "repo"
    }
  ],
  "M11": [
    {
      "id": "res-promptfoo",
      "kind": "official",
      "title": "Promptfoo（LLM Red-Teaming & Regression Eval）",
      "sourceUrl": "https://www.promptfoo.dev/docs/intro/",
      "localPath": "m11/official/res-promptfoo.md",
      "access": "official"
    },
    {
      "id": "res-ms-ai-agents",
      "kind": "repo",
      "title": "AI Agents for Beginners (18 课版)",
      "sourceUrl": "https://github.com/microsoft/ai-agents-for-beginners",
      "localPath": "m11/repos/microsoft_ai-agents-for-beginners.md",
      "access": "repo"
    },
    {
      "id": "res-rohitg00-ai-eng-scratch",
      "kind": "repo",
      "title": "AI Engineering from Scratch (20 阶段 · 542 课)",
      "sourceUrl": "https://github.com/rohitg00/ai-engineering-from-scratch",
      "localPath": "m11/repos/rohitg00_ai-engineering-from-scratch.md",
      "access": "repo"
    },
    {
      "id": "res-genearnold-ai-agent-eng",
      "kind": "repo",
      "title": "GeneArnold: AI-Agent-Engineering-Course",
      "sourceUrl": "https://github.com/GeneArnold/AI-Agent-Engineering-Course",
      "localPath": "m11/repos/GeneArnold_AI-Agent-Engineering-Course.md",
      "access": "repo"
    }
  ],
  "M12": [
    {
      "id": "res-haystack-tutorials",
      "kind": "official",
      "title": "Haystack Official Tutorials（RAG Pipeline & Evaluation）",
      "sourceUrl": "https://haystack.deepset.ai/tutorials",
      "localPath": "m12/official/res-haystack-tutorials.md",
      "access": "official"
    },
    {
      "id": "res-ragas",
      "kind": "official",
      "title": "Ragas（RAG Assessment Framework）",
      "sourceUrl": "https://docs.ragas.io/",
      "localPath": "m12/official/res-ragas.md",
      "access": "official"
    },
    {
      "id": "res-rag-from-scratch",
      "kind": "repo",
      "title": "langchain-ai/rag-from-scratch",
      "sourceUrl": "https://github.com/langchain-ai/rag-from-scratch",
      "localPath": "m12/repos/langchain-ai_rag-from-scratch.md",
      "access": "repo"
    },
    {
      "id": "res-decodingai-llm-wiki",
      "kind": "repo",
      "title": "Decoding AI: LLM Wiki Workshop",
      "sourceUrl": "https://github.com/decodingai-magazine/llm-wiki-workshop",
      "localPath": "m12/repos/decodingai-magazine_llm-wiki-workshop.md",
      "access": "repo"
    }
  ],
  "M13-Gov": [
    {
      "id": "paper-code-comprehension-auditing",
      "kind": "paper",
      "title": "Code Comprehension then Auditing for Unsupervised LLM Evaluation (arXiv:2410.03131)",
      "sourceUrl": "https://arxiv.org/abs/2410.03131",
      "localPath": "m13-gov/papers/paper-code-comprehension-auditing.pdf",
      "access": "oa"
    },
    {
      "id": "copy-sleeper-m13gov",
      "kind": "paper",
      "title": "Sleeper Agents (local copy)",
      "sourceUrl": "https://arxiv.org/abs/2401.05566",
      "localPath": "m13-gov/papers/paper-sleeper-agents.pdf",
      "access": "oa"
    },
    {
      "id": "copy-judge-m13gov",
      "kind": "paper",
      "title": "LLM-as-a-Judge (local copy)",
      "sourceUrl": "https://arxiv.org/abs/2306.05685",
      "localPath": "m13-gov/papers/paper-llm-as-a-judge.pdf",
      "access": "oa"
    },
    {
      "id": "extra-promptfoo-m13",
      "kind": "official",
      "title": "Promptfoo Docs (Gov primary)",
      "sourceUrl": "https://www.promptfoo.dev/docs/intro/",
      "localPath": "m13-gov/official/extra-promptfoo-m13.md",
      "access": "official"
    }
  ],
  "M13-Eng": [
    {
      "id": "extra-github-actions-oidc",
      "kind": "official",
      "title": "GitHub Actions OIDC",
      "sourceUrl": "https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect",
      "localPath": "m13-eng/official/extra-github-actions-oidc.md",
      "access": "official"
    },
    {
      "id": "copy-agents-m13eng",
      "kind": "official",
      "title": "Anthropic Building effective agents (local copy)",
      "sourceUrl": "https://www.anthropic.com/engineering/building-effective-agents",
      "localPath": "m13-eng/official/official-anthropic-building-effective-agents.md",
      "access": "official"
    },
    {
      "id": "res-decodingai-coding-agent",
      "kind": "repo",
      "title": "Decoding AI: Building a Coding Agent from Scratch",
      "sourceUrl": "https://github.com/decodingai-magazine/building-a-coding-agent-from-scratch-course",
      "localPath": "m13-eng/repos/decodingai-magazine_building-a-coding-agent-from-scratch-course.md",
      "access": "repo"
    },
    {
      "id": "extra-harness-m13eng",
      "kind": "repo",
      "title": "walkinglabs/learn-harness-engineering",
      "sourceUrl": "https://github.com/walkinglabs/learn-harness-engineering",
      "localPath": "m13-eng/repos/walkinglabs_learn-harness-engineering.md",
      "access": "repo"
    }
  ]
};

export function sourceKbLinksPath(moduleIdOrCode: string): string {
  const mid =
    MODULE_ID_BY_CODE[moduleIdOrCode] ||
    (SOURCE_KB_BY_MODULE_ID[moduleIdOrCode] ? moduleIdOrCode : "m1");
  return `${SOURCE_KB_ROOT}/${mid}/links.md`;
}

/** Browser URL for a MANIFEST localPath (served at /source-kb/*). */
export function sourceKbPublicUrl(localPath: string | null | undefined): string | null {
  if (!localPath) return null;
  return `/source-kb/${localPath.replace(/^\/+/, "")}`;
}

export function getSourceKbHighlights(moduleIdOrCode: string): SourceKbHighlight[] {
  return (
    SOURCE_KB_BY_MODULE_CODE[moduleIdOrCode] ||
    SOURCE_KB_BY_MODULE_ID[moduleIdOrCode] ||
    []
  );
}
