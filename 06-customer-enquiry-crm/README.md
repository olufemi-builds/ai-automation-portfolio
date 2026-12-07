# 06 — AI Customer Enquiry and Lead Management System

A standalone customer-operations prototype demonstrating structured enquiry intake, rule-based lead assessment, CRM-style pipeline management, human follow-up tracking and dashboard metrics.

## Run the prototype

1. Open [index.html](./index.html) in a modern browser, or use the published GitHub Pages link when deployment completes.
2. Enter a fictional customer's details and enquiry.
3. Optionally enter a budget amount and select its currency.
4. Select **Classify and save lead**.
5. Open **Lead pipeline** to update the lead status.
6. Refresh the page to confirm that records remain available in the same browser.
7. Export the lead records as CSV.

No Node.js setup, API key or n8n account is required.

## Capabilities demonstrated

- Customer enquiry form with input validation
- Multi-currency budget capture (NGN, USD, GBP, EUR, CAD, AUD, ZAR, GHS and KES)
- Original budget amount and ISO currency code retained separately; no automatic currency conversion
- Migration of existing demo budget values into amount and currency fields where the symbol or code can be identified
- Rule-based service and urgency assessment
- Lead capture with contact, service, budget, timeline and source fields
- CRM-style lead statuses: New, Qualified, Contacted, Follow-up required, Won and Lost
- Human follow-up flag
- Dashboard metrics for total enquiries, qualified leads, follow-ups and won opportunities
- Searchable lead pipeline and CSV export with separate Budget amount and Currency columns (UTF-8 with BOM)
- Browser persistence using localStorage
- Responsive interface

## Verification performed

The published demonstration has been manually tested with fictional records:

- Captured leads with NGN and USD budgets and confirmed that the amount and currency are displayed separately.
- Confirmed that complete enquiry records are classified as Qualified under the current demo rules.
- Submitted an enquiry with the timeline set to Urgent and confirmed High priority and Follow-up required.
- Changed that urgent lead's status to Contacted and confirmed that its follow-up flag changed to Not flagged.
- Confirmed that lead records remain available after refreshing the same browser.
- Exported the records to CSV and verified separate Budget amount and Currency columns, along with the customer, contact, service, timeline, source, message, status, priority and follow-up fields.

These checks validate the current browser-based demonstration only. They do not represent production load, security, multi-user or external integration testing.

## Current limitations — read before presenting

This is a **front-end demonstration prototype**, not a production CRM or deployed AI agent.

- Classification uses transparent JavaScript rules; it does not call Gemini, OpenAI or another LLM.
- Records are stored in the current browser only. They are not shared across users or devices and are not stored in a server-side database.
- WhatsApp, email, voice, booking, invoicing and external CRM integrations are not connected.
- Follow-up is tracked as a status; no scheduled message or notification is sent.
- Authentication, role-based access, server-side validation and production security controls are not implemented.
- Currency values are stored as entered; the prototype does not retrieve exchange rates or convert between currencies.

Use synthetic sample data only. Do not enter real customer or confidential information.

## Next engineering milestones

1. Add a secure backend and persistent database.
2. Replace rule-based assessment with an LLM endpoint and structured output validation.
3. Add authentication, access controls, audit history and server-side validation.
4. Add scheduled follow-up workflows and delivery/error tracking.
5. Integrate email and Meta WhatsApp Cloud API in a test environment.
6. Add voice transcription and speech responses.
7. Add booking, invoicing and workflow monitoring integrations.

## Architecture direction

Website enquiry interface → validation and classification → lead record → CRM pipeline → follow-up queue / human review → performance dashboard.

## Portfolio summary

Project 06 builds on earlier lead-capture and receptionist prototypes by demonstrating a more complete front-end lead-management workflow. It shows how enquiry information can be structured, prioritised, retained in a browser and managed through a sales-style pipeline. Live AI, messaging channels, backend storage and production CRM integrations remain future work.
