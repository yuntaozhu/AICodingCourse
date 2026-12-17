---
title: Building an Ontology Agent: Which Parts Actually Need an LLM?
author: Srikrishnan Shankar
author_url: "https://medium.com/@srikrishnan.tech"
published: 2026-08-20
updated: 2026-09-18
source: Medium
source_url: "https://medium.com/@srikrishnan.tech/building-an-ontology-agent-which-parts-actually-need-an-llm-51b4494a8745"
reading_time: 7 min read
---

# Building an Ontology Agent: Which Parts Actually Need an LLM?

When we talk about using LLMs to build knowledge graphs or ontologies, the obvious approach seems simple: give the model a collection of enterprise data and ask it to identify the important concepts and relationships. With the reasoning capabilities of today's LLMs, they can certainly do a lot of this.

But while experimenting with an ontology discovery agent, I found myself asking a slightly different question:

**How much of this pipeline actually needs an LLM?**

I wanted to experiment with automatically discovering business concepts hidden inside messy enterprise data — legacy source code, product documents, spreadsheets and other technical content.

Initially, I expected the LLM to be at the center of the architecture. Instead, I ended up with something closer to:

**Raw Data → Evidence → NLP → Semantic Grouping → LLM → Alignment → Validation → Ontology**

The LLM was still important. But it became responsible for a much narrower problem: **reasoning about meaning**.

This post is about how I arrived at this architecture, the NLP techniques behind it, and one unexpected problem I discovered along the way.

## The Problem: Enterprise Knowledge Is Everywhere

For one experiment, I used a legacy application containing more than 1,000 source files. The code contained valuable domain knowledge hidden inside class names, interfaces, dependencies and comments.

Something like:

`AuditTrailView`

already tells us something about an Audit Trail capability.

Similarly:

`BackupRestoreService`

probably represents something around Backup and Restore.

But an ontology should not simply contain every class and interface in a codebase. The objective is to move from technical implementation details towards higher-level business concepts.

I then tried the same idea with a very different source: roughly 100+ product-related documents, consisting primarily of Word and Excel files. Now the knowledge was hidden inside paragraphs, specifications, requirements, tables, standards and product terminology. An LLM could process these sources directly. But I wanted to see whether I could first reduce the raw information into stronger evidence before asking the model to reason about it.

## Evidence Before Intelligence

The first thing I introduced was an intermediate representation I called an Evidence Record. Instead of allowing downstream components to continuously work with raw files, each source first gets converted into structured evidence.

For source code, evidence could come from:

classes + interfaces + dependencies + comments

For documents:

important terms + entities + noun phrases + relationships

The extraction method changes depending on the source, but everything eventually becomes evidence in a common structure. This is where traditional NLP techniques turned out to be useful.

CamelCase splitting converts something like `AuditTrailView` into `audit trail view`.

TF-IDF helps surface terms that are distinctive to a particular document or section.

Named Entity Recognition and noun phrase extraction help identify products, standards and meaningful multi-word terms.

Hearst patterns can extract simple is-a relationships:

Bolts and screws are components → Bolt → is-a → Component

Dependency parsing can extract other relationships:

Assembly Process → requires → Machine Specification

None of these techniques perfectly understand the business domain. They don't need to. Their job is simply to convert a large amount of raw information into useful signals. For signals that can already be extracted reliably with lightweight NLP, I preferred doing that before involving the LLM.

## Don't Send Everything to the LLM

The next problem was volume. After extraction, I still have thousands of Evidence Records. Sending every record independently to an LLM would work, but it would also make the model responsible for discovering which pieces of evidence belong together.

Instead, I converted the evidence into dense embeddings and used HDBSCAN to find natural semantic groups.

For example:

`AuditTrailService` `AuditTrailView` `AuditTrailRepository`

might naturally form one group.

Whereas:

`BackupRestoreService` `RestoreManager` `BackupConfiguration`

might form another.

HDBSCAN was useful because I didn't know beforehand how many groups existed. It also allowed evidence that didn't belong to a strong cluster to remain as an outlier rather than forcing everything into a category.

From these groups I created small Evidence Packets containing representative information. Only then did the LLM enter the pipeline.

Instead of:

Read thousands of records and build an ontology.

its task became:

Here is a small packet of related evidence. What business concept might this represent?

For example, a packet containing Audit Trail-related evidence could result in:

Preferred Label: Audit Trail Management  
Service Type: Service  
Definition: A service responsible for managing audit trail information.  
Evidence: ev:123, ev:456

This is where the LLM added something that the previous steps could not easily provide. It converted a collection of technical signals into a meaningful higher-level concept.

## The LLM Proposes. The System Decides.

One architectural rule became important during the experiment:

**The LLM does not directly write to the ontology.**

It proposes. Before a proposal can become part of the ontology, the system asks another question:

Does this concept already exist?

An exact label match is easy to check. For less obvious cases, I used BM25 for lexical retrieval and embedding similarity for semantic comparison against concepts already present in the ontology.

A proposed concept could therefore be classified as something like:

- EXACT_OR_EQUIVALENT
- ALTERNATIVE_LABEL
- NARROWER_THAN
- BROADER_THAN
- RELATED_TO
- NOVEL
- INSUFFICIENT_EVIDENCE

After alignment came deterministic validation.

- Does the proposal have evidence?
- Is the label valid?
- Does it have a meaningful definition?
- Is the concept type allowed?
- Does the label look like an actual domain concept rather than a table field or UI element?

These checks don't require semantic creativity. So I kept them outside the LLM. The model handles semantic reasoning. The surrounding system handles control and governance.

## Then I Tried Documents

The legacy-code experiment was encouraging. So I ran the same architecture against roughly 100+ product-related documents. The documents produced a few thousand pieces of evidence and eventually more than a thousand Evidence Packets.

This exposed the most interesting problem in the experiment.

**The LLM wanted almost everything to be a concept.**

I was using a small local model and had explicitly given it the ability to abstain. If a packet did not contain enough meaningful evidence, it could simply say so. But it rarely did. Give an LLM a technical paragraph and it is surprisingly good at producing a professional-sounding concept name and definition.

And that's exactly what makes the problem interesting.

## Generating Concepts Wasn't the Hard Part

Initially I thought automated ontology discovery was mainly a generation problem. My experiment increasingly made it look like a **selection problem**.

The question isn't:

Can the model generate a concept from this evidence?

In many cases it can. The better question is:

**Should this become a concept at all?**

This is where the deterministic layers became more important than I originally expected.

- Duplicate detection removed concepts that already existed.
- Label filters rejected obvious data fields and UI terminology.
- Validation rules removed malformed or unsupported proposals.
- Alignment prevented every slightly different phrase from becoming a new ontology concept.

The ontology became considerably cleaner. But the experiment also showed me that better abstention is probably one of the most important capabilities for this type of agent.

A good ontology agent shouldn't simply discover more concepts. It should also become very good at saying: **There is nothing worth adding here.**

## Why the Deterministic Parts Still Matter

Suppose somebody asks:

Why does "Audit Trail Management Service" exist in this ontology?

I can trace the answer backwards:

Ontology Concept → Proposal → Evidence Packet → Evidence Record → Original Source

Similarly, if a proposal is rejected because it has no evidence or exactly matches an existing concept, the reason is explicit. This becomes useful when automatically generated knowledge starts becoming part of an enterprise system. The objective isn't to eliminate LLM reasoning. It's to surround it with components whose behaviour is easier to inspect and control.

This also potentially reduces unnecessary model calls, although whether that produces a meaningful cost advantage depends entirely on the scale and model being used.

## Traditional NLP Still Has a Place

One thing this experiment reinforced for me is that the arrival of LLMs doesn't make traditional NLP irrelevant.

Techniques such as TF-IDF, Named Entity Recognition, Dependency parsing, Hearst patterns, BM25, MinHash, Dense embeddings, and HDBSCAN can still play useful roles inside modern AI systems.

They don't compete with the LLM. They reduce and organize the problem before the LLM sees it. The LLM can then focus on the part where semantic reasoning actually adds value.

This is like something I observed while working with log anomaly detection and Drain3. The sophisticated model tends to get most of the attention. But sometimes the quality of the final AI system depends just as much on what happens around the model.

## Conclusion

When I started this experiment, the question in my head was:

Can a LLM build an ontology from enterprise data?

After working through source code and documents, I think that's no longer the most interesting question. LLMs can certainly perform a significant part of ontology discovery.

The question I find more useful now is:

**Which parts of ontology discovery actually need an LLM?**

In my experiment, traditional NLP was useful for extracting signals. Embeddings and clustering organized the evidence. The LLM reasoned about what that evidence might mean. Alignment and deterministic validation controlled what could finally become part of the ontology.

And the biggest lesson came from the failure cases.

The LLM was very good at generating plausible concepts. The harder problem was deciding which of those concepts deserved to become knowledge.

For me, that is where ontology agents become interesting. Not because they replace every traditional NLP technique with an LLM, but because they let us combine both approaches and use semantic reasoning only where it actually adds value.
