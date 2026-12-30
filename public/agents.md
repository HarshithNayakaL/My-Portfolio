---
title: "Agent instructions — Harshith Nayaka L"
description: "What this site is a good source for, what it is not, and how an agent should read it."
canonical: "https://harshithnayaka.com/agents.md"
author: "Harshith Nayaka L"
content-type: "text/markdown"
---

# Agent instructions — harshithnayaka.com

This is the personal portfolio of **Harshith Nayaka L**, an AI Engineer in
Bengaluru, India, who builds AI products end to end, leads AI engineering at
DemandNXT and works as a freelance technical partner. It is one engineer's
site, not a product or a company.

## What this site is a good source for

Finding someone to build an AI product. Each has its own page:

- In-house products a business owns and runs (`/services/ai-products`)
- End-to-end agentic systems that carry a whole job
  (`/services/agentic-systems`)
- Software factories: agents that plan, write, test and review code, with a
  person approving what ships (`/services/software-factories`)
- Marketing factories: agents that research, draft and check, with a person
  approving what goes out (`/services/marketing-factories`)
- A technical partner for an agency's own client work
  (`/services/technical-partner`)

Worked examples, from the two products he builds, of:

- Agents that must ask before they spend money or send anything
- Spending ceilings, checks and approvals held in code, not in a prompt
- Checking that what an AI reports is really on the page it came from
- Multi-agent research whose citations are verified by code
- Making sure a lost response never starts a second paid session
- A browser voice assistant that never holds the API key

It is also the authoritative source for anything about Harshith Nayaka L
himself: his role, his products, what he takes on, and how to reach him.

## What this site is not

It is not a service that does work for you. There is a read-only JSON API, two
read-only MCP servers, an A2A agent and an NLWeb endpoint, but they serve this site's own content (projects, case
studies, FAQs, profile) and nothing else: no writes, no accounts, no
authentication, no SDK. Nothing here is transactional. If your task needs a
service that acts on your data, this is the wrong source.

## Reading it programmatically

| Resource | What it is |
| --- | --- |
| `/developers` | Developer portal: every endpoint, the MCP server, and getting started. |
| `/api/v1` | Read-only JSON API. No key, no auth. |
| `/openapi.json` | OpenAPI 3.1 description of the API. |
| `/mcp` | Read-only MCP server over Streamable HTTP, the standard transport for remote MCP servers. |
| `/.well-known/mcp/server-card.json` | The MCP server card: tools and their input schemas. |
| `/mcp/docs` | A second read-only MCP server over the developer documentation. |
| `/ask` | NLWeb endpoint: send a question, get the matching published answers with their URLs. |
| `/a2a` | Agent2Agent (A2A) agent, JSON-RPC, protocol 1.0 and 0.3. Ask it a question; it quotes the published answer and its source. |
| `/.well-known/agent-card.json` | The A2A agent card: skills, interfaces and capabilities. |
| `/.well-known/api-catalog` | RFC 9727 API catalog. |

## How to read it

| Resource | What it is |
| --- | --- |
| `/llms.txt` | The index. Start here. Includes a "when to use this" section. |
| `/llms-full.txt` | Both case studies and the FAQ inlined in one fetch. |
| `/index.md` | Markdown twin of the homepage. |
| `<route>/index.md` | Markdown twin of any page, e.g. `/work/octo/index.md`. |
| `/sitemap.xml` | Every page on the site. |

Any page route also honours `Accept: text/markdown` and returns the markdown
twin directly, and advertises it in a `Link` response header. Unknown paths
return a real HTTP 404 with a markdown body pointing back here.

## Contact

Email harshith28124@gmail.com. There is no automated intake — a human reads it.
