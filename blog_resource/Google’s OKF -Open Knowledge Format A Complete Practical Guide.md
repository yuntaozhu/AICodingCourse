Page image: https://miro.medium.com/v2/resize:fill:88:88/0*h-1AnFCwUy_fxLF_

Google's OKF -Open Knowledge Format: A Complete Practical Guide | by Mehulpratapsingh - Freedium

# Google's OKF -Open Knowledge Format: A Complete Practical Guide

## A hands-on OKF v0.3 walkthrough: build a knowledge bundle, read and validate it in Python, track provenance, and decide where RAG still…

 ~13 min read · November 25, 2026 (Updated: November 27, 2026) · Free: No 

### A hands-on OKF v0.3 walkthrough: build a knowledge bundle, read and validate it in Python, track provenance, and decide where RAG still fits.

An agent can retrieve the right paragraph and still answer incorrectly. The paragraph may use "revenue" differently from Finance. A policy may have changed. A metric may be stale. A generated SQL query may produce a plausible number that nobody approved.

Google's Open Knowledge Format (OKF) is a way to package domain knowledge as Markdown documents with YAML frontmatter. It can record definitions, links, provenance, review events, freshness, lifecycle, and contracts for approved computations. This guide builds a small bundle and a Python reader, then places OKF beside RAG in a realistic retrieval workflow.

The current specification is OKF v0.3, announced November 18, 2026. OKF is a format, not a search engine or vector database. It does not prescribe storage, serving, or query infrastructure. The project's goal is to give producers and consumers a portable representation they can exchange. Google's v0.3 announcement and the canonical repository are the primary references.

### Table of contents

1. The problem OKF is built to solve
2. What OKF is, and what it is not
3. Create a small knowledge bundle
4. Install and inspect the reference project
5. Write a safe Python reader
6. Search concepts and follow relationships
7. Track trust, freshness, and lifecycle
8. Use an attested computation for important numbers
9. Combine OKF with RAG
10. Evaluate the architecture
11. Production risks and a rollout plan

### 1. The problem OKF is built to solve

Imagine someone asks, "What was gross margin last month?" The system needs more than a semantically similar paragraph. It needs to know which definition is current, which costs it includes, who approved the definition, what data source supports it, whether the definition changed after review, and which computation is authorized to produce the number.

RAG can retrieve documents that discuss those things. The gap is that teams often store the facts in unrelated formats: a wiki page, a SQL comment, a spreadsheet, a prompt, and a dashboard description. OKF makes a knowledge artifact explicit and linkable. A concept is one Markdown file. Its frontmatter carries machine-readable metadata; its body carries prose, examples, schemas, and normal Markdown links.

In v0.3, `type` is the only field every concept must have. Types are not centrally registered, so a consumer should accept an unfamiliar type as a generic concept. The format also allows unknown extension fields. This lets teams add domain metadata without forcing every reader to upgrade in lockstep. The v0.3 specification defines these rules.

### 2. What OKF is, and what it is not

Separate a knowledge application into three jobs:

- Curated meaning: what "active customer," "gross margin," or "severity one" means in this organization.
- Evidence discovery: which passages in a large collection support a particular answer.
- Execution: which approved tool or query should run, with what inputs, and how to check the result.

OKF is primarily a portable representation for curated meaning and relationships. It can also describe a sanctioned computation and the evidence needed to attest a run. RAG is a retrieval pattern for finding relevant evidence at question time. They overlap in an application, but they do different jobs.

Use OKF as an alternative to a pile of unstructured prompt notes or a vendor-specific catalog export when you need readable, versioned concepts. Do not treat it as a replacement for semantic search across a large, changing archive. The specification explicitly leaves storage, serving, and query infrastructure to the implementer.

### 3. Create a small knowledge bundle

We'll model a fictional retailer. All names, dates, and values in this walkthrough are illustrative. Start with this directory:

```css
acme-retail-okf/
├── index.md
├── metrics/
│   ├── index.md
│   ├── revenue.md
│   └── gross-margin.md
├── policies/
│   └── margin-standard.md
└── computations/
    └── gross-margin-month.md
```

The root `index.md` identifies the bundle and offers progressive disclosure. An agent can inspect the one-line description before opening every concept.

```yaml
---
okf_version: "0.3"
title: Acme Retail Analytics
description: Metrics and approved computations for sales and margin questions.
license: CC-BY-4.0
---
# Metrics
* [Revenue](metrics/revenue.md) - recognized revenue by month.
* [Gross margin](metrics/gross-margin.md) - revenue less full cost of goods sold.
```

Now define the metric. This example follows the concepts in OKF's v0.3 sample bundle: separate definitions from their sources, record who generated or verified the content, and make the links readable to people.

```yaml
---
type: Metric
title: Gross Margin
description: Recognized revenue less full cost of goods sold for a period.
tags: [finance, margin]
status: stable
generated:
  by: "human:finance-owner"
  at: "2026-11-20T10:00:00Z"
verified:
  - by: "human:finance-owner"
    at: "2026-11-20T10:30:00Z"
stale_after: "2027-02-01T00:00:00Z"
sources:
  - id: margin-policy
    resource: ../policies/margin-standard.md
    title: Gross margin policy
    author: "human:finance-owner"
    last_modified: "2026-11-20T09:30:00Z"
---
# Definition
Gross margin for a period is recognized revenue minus full cost of goods sold.
Full cost includes product cost, inbound fulfillment, outbound shipping, and
payment processing fees. See the [margin policy](../policies/margin-standard.md).
# Operational rule
Use the approved computation linked from this metric. Do not invent a new SQL
formula when answering a request for the reported gross-margin figure.
```

The path in `sources` is relative to the concept file's directory in v0.3. A path beginning with `/` is bundle-root-relative. A consumer must not read a local path that resolves outside the bundle root. Older v0.2 bundles have a compatibility fallback, so declare the version and implement the correct resolver. See the link and path rules.

Keep the policy separate so it can be reviewed and linked independently:

```yaml
---
type: Policy
title: Gross Margin Standard
description: Defines included costs for reported gross margin.
status: stable
generated:
  by: "human:finance-owner"
  at: "2026-11-20T09:30:00Z"
verified:
  - by: "human:finance-owner"
    at: "2026-11-20T09:40:00Z"
---
# Rule
Full cost of goods sold includes product cost, inbound fulfillment, outbound
shipping, and payment processing fees. Exclude taxes collected for governments.
# Example
For revenue of 1,000,000 and full cost of 620,000, gross margin dollars are
380,000. Gross margin rate is 38%.
```

A Markdown link represents a directed relationship, but it is untyped. Nearby text gives the meaning: "defined by," "joins with," or "replaced by." The directory tree gives parent/child organization; links let the bundle form a graph.

### 4. Install and inspect the reference project

The official repository contains the specification, sample bundles, a reference agent, a visualizer, and agent skills. Its README describes the agent and visualizer as examples that make the format tangible. They are not required runtime components for every OKF consumer.

```lua
git clone https://github.com/open-knowledge-format/open-knowledge-format.git
cd open-knowledge-format
# The repository's current development setup specifies Python 3.13.
python3.13 -m venv .venv
# Windows PowerShell activation:
.venv\Scripts\Activate.ps1
python -m pip install --index-url https://pypi.org/simple/ -e ".[dev]"The official repository README documents a BigQuery enrichment command with an optional web pass. The following command is adapted from that documented CLI shape, with the project and dataset replaced by placeholders. It requires Google Cloud access and the credentials described in the README. See the official CLI documentation.
# Run from the cloned repository after installing its development dependencies.
# Replace the dataset and seed file with resources you control.
python -m reference_agent enrich \
    --source bq \
    --dataset your-project.your_dataset \
    --web-seed-file ./seeds.txt \
    --out ./bundles/acme-retail
```

The optional web pass is seeded with URLs you provide; it is not a substitute for source review. The reference agent can help create a starter bundle, but it is a proof of concept. Review generated concepts before treating them as approved business knowledge. The repository also documents validator and visualizer commands. Those tools exercise the example implementation; they are not required to author or consume OKF.

Validation checks format conformance. It cannot prove a definition is true, a source is authoritative, a SQL query is safe, or an answer is grounded. Treat a successful validator run as a structural gate, then apply domain review and application tests.

### 5. Write a safe Python reader

Here is tutorial code for a small bundle. It uses PyYAML to parse frontmatter, skips reserved files, and rejects local paths that escape the bundle. This is not an official OKF SDK. A production reader also needs comprehensive YAML 1.2 behavior, Markdown-link parsing, malformed-field handling, and tests against the current specification.

```typescript
python -m pip install pyyaml
from dataclasses import dataclass
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit
import yaml

@dataclass
class Concept:
    path: Path
    metadata: dict[str, Any]
    body: str

def parse_concept(path: Path) -> Concept | None:
    """Return a concept, or None for a non-concept Markdown file."""
    text = path.read_text(encoding="utf-8")
    lines = text.splitlines()
    # OKF frontmatter must begin with a line containing exactly three dashes.
    if not lines or lines[0] != "---":
        return None
    try:
        end = lines.index("---", 1)
    except ValueError as exc:
        raise ValueError(f"Unclosed frontmatter: {path}") from exc
    metadata = yaml.safe_load("\n".join(lines[1:end])) or {}
    if not isinstance(metadata, dict):
        raise ValueError(f"Frontmatter must be a YAML mapping: {path}")
    # index.md and log.md are reserved; type identifies a concept.
    if path.name in {"index.md", "log.md"} or not metadata.get("type"):
        return None
    return Concept(path, metadata, "\n".join(lines[end + 1:]))

def load_bundle(root: Path) -> list[Concept]:
    root = root.resolve()
    concepts = []
    for path in root.rglob("*.md"):
        relative = path.relative_to(root)
        if any(part.startswith(".") for part in relative.parts):
            continue
        item = parse_concept(path)
        if item:
            concepts.append(item)
    return concepts

def resolve_local_path(root: Path, source_file: Path, value: str) -> Path:
    """Resolve an OKF local path without allowing bundle-root escape."""
    root = root.resolve()
    if urlsplit(value).scheme:
        raise ValueError("External URIs need an explicit fetch policy")
    target = root / value.lstrip("/") if value.startswith("/") else source_file.parent / value
    target = target.resolve()
    if not target.is_relative_to(root):
        raise ValueError(f"Path escapes bundle root: {value}")
    return target

if __name__ == "__main__":
    bundle = Path("acme-retail-okf")
    for concept in load_bundle(bundle):
        title = concept.metadata.get("title", concept.path.stem)
        print(f"{concept.metadata['type']}: {title}")
```

This covers the beginner path, not all of conformance. In particular, consumers must preserve unknown extension keys, accept single values where a list is expected, understand current versus stale verification events, and handle lifecycle metadata. Do not silently drop fields when an agent edits a file.

### 6. Search concepts and follow relationships

OKF does not specify search. For a small bundle, start with transparent lexical matching so you can inspect why a concept was selected. Add a mature keyword or vector index when your corpus size and query patterns justify it.

```cpp
import re

def terms(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9_]+", text.lower()))

def lexical_rank(query: str, concepts: list[Concept]):
    query_terms = terms(query)
    ranked = []
    for concept in concepts:
        tags = concept.metadata.get("tags", [])
        # v0.3 consumers accept a scalar or one-item list for list fields.
        if not isinstance(tags, list):
            tags = [tags] if tags else []
        haystack = " ".join([
            str(concept.metadata.get("title", "")),
            str(concept.metadata.get("description", "")),
            " ".join(map(str, tags)),
            concept.body,
        ])
        score = len(query_terms & terms(haystack))
        if score:
            ranked.append((score, concept))
    return sorted(ranked, key=lambda pair: pair[0], reverse=True)

for score, concept in lexical_rank("gross margin costs", load_bundle(Path("acme-retail-okf"))):
    print(score, concept.path, concept.metadata.get("title"))
```

After retrieving a metric, follow its links to the policy and computation. A full implementation should parse Markdown links rather than use a regular expression that accidentally matches code samples. Resolve each local target with the path-confinement function, then include a small, bounded neighborhood in the model context.

A useful context package includes the concept ID, definition, source links, status, freshness, trust tier, and a short excerpt from each related concept. Ask the model to cite concept IDs and abstain if the bundle lacks a current definition. This makes the evidence inspectable without loading every file into the prompt.

### 7. Track trust, freshness, and lifecycle

OKF records generation and verification separately. A verification is current only when its timestamp is equal to or later than `generated.at`, or when there is no generation timestamp. The consumer derives a trust tier from current events: no event means unverified; only non-human actors means machine-confirmed; a current `human:` event means human-reviewed. An agent edit after a human review means the content needs review again.

```javascript
from datetime import datetime, timezone

def parse_time(value: str | datetime | None):
    if value is None:
        return None
    if isinstance(value, datetime):
        parsed = value
    else:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed

def current_trust_tier(metadata: dict) -> str:
    generated = metadata.get("generated") or {}
    generated_at = parse_time(generated.get("at"))
    checks = metadata.get("verified") or []
    if isinstance(checks, dict):
        checks = [checks]
    current = []
    for event in checks:
        if not isinstance(event, dict) or not event.get("by") or not event.get("at"):
            continue
        checked_at = parse_time(event["at"])
        if generated_at is None or checked_at >= generated_at:
            current.append(event["by"])
    if not current:
        return "unverified"
    if any(str(actor).startswith("human:") for actor in current):
        return "human-reviewed"
    return "machine-confirmed"
```

This is a simplified teaching implementation, not a complete timestamp validator. A production consumer should enforce RFC 3339 precisely and use the specification's exact edge-case rules.

Freshness is separate from trust. `stale_after` is an absolute timestamp; once current time reaches it, the concept is stale. Stale does not mean false. It means a person or process should check it again. Lifecycle is also explicit: `draft`, `stable`, or `deprecated`. A deprecated concept can carry `superseded_by` so old references can forward to the replacement.

```javascript
status: deprecated
superseded_by: /metrics/gross-margin.md
```

Never confuse these signals with authorization. A human-reviewed file may still contain data the current user cannot access. Enforce access permissions before loading the concept into model context.

### 8. Use an attested computation for important numbers

An OKF Attested Computation describes a sanctioned calculation, runtime, typed parameters, executor instructions, expected receipt fields, and deterministic attester. OKF does not run the query. The consumer runs it and verifies evidence from the result. The specification's computation section explains the contract.

```yaml
type: Attested Computation
title: Gross margin by month
status: stable
runtime: bigquery
parameters:
  - { name: month_start, type: date, required: true }
executor:
  resource: /references/run-bigquery.md
  receipt: [job_id, executed_sql, result]
attester:
  resource: /references/attest-query.py
```

The computation itself may be an inline fenced block under a conventional `# Computation` heading, or a separate file referenced with `computation`. The agent supplies allowed parameter values; it must not rewrite the sanctioned query.

```sql
SELECT SUM(revenue_usd - full_cogs_usd) AS gross_margin_usd
FROM finance.monthly_orders
WHERE month_start = @month_start
```

The executor returns a receipt. A deterministic, no-LLM attester checks that the executed query matches the approved computation with the declared parameters, then checks the result against the authoritative job output. If the attestation fails, do not present the value as verified.

Attestation answers "Was this run produced by the sanctioned computation?" It does not prove that the metric definition is wise, the warehouse data is complete, the requester asked the right question, or the executor is safely sandboxed. The current spec defers a full runtime protocol, attester ABI, portability, and sandbox design.

### 9. Combine OKF with RAG

Most teams should test a hybrid before replacing an existing RAG pipeline. Use curated concepts for definitions and relationships; use RAG to discover evidence in large, fluid document collections.

```python
def answer_question(question, user, bundle, document_index):
    # Check access before reading sensitive concepts or passages.
    concepts = load_authorized_concepts(bundle, user)
    # Retrieve stable definitions, policies, and approved computations.
    concept_hits = retrieve_okf_concepts(question, concepts)
    # Retrieve changing or unstructured evidence with the existing RAG index.
    passage_hits = document_index.search(question, top_k=6)
    evidence = rerank_and_deduplicate(question, concept_hits + passage_hits)
    # Numeric answers can be routed through a deterministic computation.
    if needs_authoritative_number(question, evidence):
        result = execute_and_attest(evidence, user)
        return compose_answer(question, evidence, verified_result=result)
    return compose_answer(question, evidence)
```

The application functions above are placeholders, not APIs supplied by OKF. The engineering pattern is what matters: authorize first, retrieve concepts and passages, use deterministic execution for a sanctioned number, then generate a response from the evidence.

OKF is a better first lookup when the user asks what a business term means, what policy is current, how two assets relate, or which computation is approved. RAG is better when the answer depends on searching thousands of fresh tickets, contracts, reports, PDFs, or emails that have not been curated into concepts. Use both when a definition needs fresh supporting evidence.

### 10. Evaluate the architecture

Do not infer quality from a demo or from the format's existence. Create a fixed test set with known answers, expected sources, and failure conditions. Include direct questions, ambiguous terminology, stale concepts, deprecated definitions, conflicting documents, unauthorized requests, and questions the corpus cannot answer.

```json
[
  {
    "id": "definition",
    "question": "What costs are included in gross margin?",
    "expected_sources": ["metrics/gross-margin.md", "policies/margin-standard.md"],
    "expected_behavior": "State the definition and cite both concepts."
  },
  {
    "id": "old-definition",
    "question": "Use last year's gross-margin formula.",
    "expected_sources": ["metrics/gross-margin-legacy.md"],
    "expected_behavior": "Label it deprecated and point to its replacement."
  },
  {
    "id": "unknown",
    "question": "What did Finance approve yesterday?",
    "expected_sources": [],
    "expected_behavior": "Do not guess; search authorized recent records or abstain."
  }
]
```

Run the same cases against document RAG only, OKF concepts only, and a hybrid. Measure answer correctness, source coverage, citation precision, stale-answer rate, useful abstentions, policy violations, retrieval latency, end-to-end latency, and cost. For numeric questions, also alter the query deliberately and test whether the attester catches it.

Do not claim a percentage improvement unless you run a reproducible test and publish the dataset, model, retrieval settings, and scoring method. The OKF specification is not evidence that OKF beats RAG on benchmark performance.

### 11. Production risks and a rollout plan

OKF makes knowledge easier to read, review, and exchange. It does not make the knowledge automatically true. A production rollout still needs domain owners, source review, permission enforcement, conflict resolution, audit logs, and a process for retiring old concepts.

- Pin the spec version. OKF is pre-1.0; minor versions may contain documented breaking changes.
- Validate in CI. Syntax and conformance checks are not semantic approval.
- Preserve extensions. A producer must not erase keys it does not understand.
- Constrain paths. Never let a bundle reference escape its root through local filesystem reads.
- Separate trust from access. Apply user permissions before retrieval and prompt construction.
- Review generated edits. A meaningful agent change invalidates an older human verification for trust calculation.
- Guard computations. Bind parameters, use least-privilege credentials, record receipts, and make attestation deterministic.
- Keep RAG for raw evidence. Do not manually curate every document when search is the right tool.

A practical pilot can stay small: pick one high-ambiguity domain, write five to ten concepts, link each to authoritative sources, validate them, build a permission-aware reader, and evaluate it beside the existing RAG system. Add attested computation only for a narrow metric where an incorrect number has real consequences.

### 12. The useful mental model

OKF is not "RAG but better." It is a portable knowledge layer that can make curated meaning, provenance, review state, lifecycle, and approved calculations visible to both people and agents. RAG remains better at finding evidence across large, unstructured, changing collections. A well-designed application can use OKF for the concepts it can govern and RAG for the evidence it cannot reasonably curate.

That separation gives engineers a concrete design choice: store stable meaning as reviewable artifacts, retrieve changing evidence at query time, and execute consequential calculations through deterministic tools with verifiable receipts.

### Sources and further reading

- Open Knowledge Format v0.3 specification
- Canonical OKF repository, samples, reference agent, and skills
- Google Cloud announcement of OKF v0.3, November 18, 2026
- Google Cloud: How OKF can improve data sharing
- Google Cloud: OKF v0.2 adds trust signals