# Project identity and purpose

Project name: FinSight AI.

FinSight combines Finance and Insight.

Slogan: See Beyond the Numbers.

FinSight AI is an AI-powered financial intelligence and decision-support platform that transforms raw financial information into understandable, trustworthy and actionable insights.

Target users include businesses, accountants, financial managers and financial institutions.

The system must help users understand financial performance, identify risks, analyze documents, generate reports and make informed decisions.

FinSight is not a core banking system. It must not execute real payments, money transfers or autonomous financial decisions.

## How FinSight works

The complete system follows this workflow:

1. Collect financial records and documents.
2. Validate and classify incoming information.
3. Store structured records in PostgreSQL.
4. Process documents and store embeddings using pgvector.
5. Calculate financial metrics through deterministic backend services.
6. Retrieve authorized evidence through RAG.
7. Generate AI-powered explanations, charts, reports and risk alerts.
8. Present results through the dashboard.
9. Allow authorized humans to review and approve relevant financial operations.
10. Record important activities in the audit trail.

## Three core engines

### Financial Core

Responsible for transactions, accounts, double-entry accounting, cash flow, budgets, counterparties, financial calculations and reporting.

### Knowledge Engine

Responsible for document ingestion, text extraction, chunking, embeddings, semantic search, evidence retrieval and citations.

### AI Intelligence

Responsible for natural-language financial questions, LLM orchestration, RAG, controlled financial tools, financial insights and structured visualizations.

## Technology stack

Frontend:
- Next.js
- React
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React
- Recharts
- Mermaid.js

Financial backend:
- Python 3.12
- Django
- Django REST Framework
- Django ORM
- Django migrations

AI service:
- FastAPI
- Pydantic
- LLM provider abstraction
- Embedding provider abstraction
- RAG
- Controlled read-only AI tools

Database:
- PostgreSQL 16
- pgvector
- Explicit database ownership and access permissions

Infrastructure:
- Docker
- Docker Compose
- GitHub Actions
- Environment-based configuration

Testing:
- Pytest
- Django tests
- Frontend unit tests
- Playwright

Deployment target:
- Azure, subject to available infrastructure, credentials and approval.

Select stable compatible framework versions. Pin dependencies and document all architectural decisions.

## Required application interfaces

The complete application must eventually contain:

1. Overview
2. Transactions
3. Accounts & Ledger
4. Cash Flow & Budgets
5. Counterparties
6. Documents
7. Knowledge Search
8. AI Assistant
9. AI Insights & Alerts
10. Reports
11. Review & Approvals
12. Audit Trail
13. Users & Roles
14. Data Sources
15. Settings & Governance

Each interface must have a distinct purpose, meaningful functionality, authorization controls and API integration.

Do not create repeated generic dashboard placeholders.

## UI/UX direction

The design must be premium, minimal and professional.

Requirements:
- Light and dark modes.
- Subtle animated backgrounds.
- Compact, wide financial cards.
- Responsive dashboard.
- Grouped collapsible sidebar.
- Consistent icons and typography.
- Smooth navigation.
- Subtle optional interaction sounds.
- Colored financial charts.
- Accessible components.
- Reduced-motion support.

The project owner has previously approved visual prototypes.

Inspect the references directory if present. Do not claim to have inspected files that are unavailable.

If the visual reference is missing, report it and defer detailed visual implementation until the frontend milestone.
