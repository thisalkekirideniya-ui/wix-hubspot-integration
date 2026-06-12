# Wix ↔ HubSpot Integration

A Wix CLI app that syncs contacts between Wix and HubSpot bidirectionally, captures form submissions with UTM attribution, and provides a dashboard UI for field mapping configuration.

---

## Features

### Feature 1 — Bi-directional Contact Sync
- Automatic two-way sync between Wix contacts and HubSpot contacts
- New contact creation: Wix → HubSpot and HubSpot → Wix
- Contact updates in either direction are synced automatically
- **Loop prevention:** 30-second dedup window using `lastSyncSource` and `lastSyncId` tracking
- **Conflict resolution:** Last updated wins using timestamps
- **ID mapping:** `ContactMapping` collection stores `WixContactId ↔ HubSpotContactId`
- Wix contact events trigger sync via `events.js`
- HubSpot contact changes trigger sync via webhook receiver

### Feature 2 — Form & Lead Capture
- Wix form submissions pushed to HubSpot via `/_functions/formSubmit`
- UTM attribution captured: `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`
- Page URL, referrer, and timestamp captured
- Upsert logic: updates existing contact or creates new one

### Field Mapping UI
- Dashboard page with table UI for configuring field mappings
- Wix field dropdown, HubSpot property input, sync direction dropdown
- Add/remove rows dynamically
- Duplicate HubSpot property validation
- Save mappings button

### Security
- HubSpot token stored in Wix Secret Manager (never exposed to browser)
- All HubSpot API calls made from backend only
- Least privilege scopes: `crm.objects.contacts.read`, `crm.objects.contacts.write`, `crm.schemas.contacts.read`

---

## API Plan

### Feature 1 — Contact Sync

| API | Why |
|---|---|
| `wixCrm_onContactCreated` / `wixCrm_onContactUpdated` (Wix Events) | Triggers sync automatically when Wix contacts change |
| HubSpot CRM Contacts API `POST /crm/v3/objects/contacts` | Creates new contacts in HubSpot |
| HubSpot CRM Contacts API `PATCH /crm/v3/objects/contacts/{id}` | Updates existing contacts in HubSpot |
| HubSpot CRM Contacts API `POST /crm/v3/objects/contacts/search` | Finds contacts by email to avoid duplicates |
| HubSpot Webhooks API `contact.creation` + `contact.propertyChange` | Receives real-time updates from HubSpot → Wix |
| Wix Data Collections (`ContactMapping`) | Stores WixContactId ↔ HubSpotContactId mapping for loop prevention |

### Feature 2 — Form & Lead Capture

| API | Why |
|---|---|
| Wix Form submission event | Triggers when user submits a Wix form |
| HubSpot CRM Contacts API upsert | Creates or updates contact with form data |
| HubSpot Properties API `GET /crm/v3/properties/contacts` | Fetches available HubSpot properties for field mapping UI |

---

## Project Structure

```
src/
  backend/
    http-functions.js    ← Public HTTP endpoints (webhook, form submit, field mappings)
    sync-engine.js       ← Bi-directional sync logic with loop prevention
    hubspot-client.js    ← HubSpot API wrapper
    token-manager.js     ← Secure token storage via Wix Secret Manager
    id-map.js            ← WixID ↔ HubSpotID mapping
    mapping-store.js     ← Field mapping persistence
    events.js            ← Wix contact event triggers
  dashboard/
    pages/
      page.tsx           ← Dashboard UI (connect, field mapping table)
```

---

## Data Collections

**ContactMapping**
| Field | Type | Purpose |
|---|---|---|
| wixContactId | Text | Wix contact ID |
| hubspotContactId | Text | HubSpot contact ID |
| lastSyncSource | Text | `wix` or `hubspot` — prevents sync loops |
| lastSyncId | Text | UUID per sync operation |
| lastUpdated | Date | Used for conflict resolution |

**FieldMappings**
| Field | Type | Purpose |
|---|---|---|
| wixField | Text | Wix contact field path |
| hubspotProp | Text | HubSpot property name |
| direction | Text | `wix_to_hubspot`, `hubspot_to_wix`, `bidirectional` |
| transform | Text | Optional transform (trim, lowercase) |

---

## Setup

1. Clone the repo
2. Run `npm install`
3. Run `npm run dev`
4. Open the dashboard and paste your HubSpot Service Key token
5. Configure field mappings and click Save

---

## GitHub
https://github.com/thisalkekirideniya-ui/wix-hubspot-integration

## Wix Username for Testing
thisalkekirideniya@gmail.com