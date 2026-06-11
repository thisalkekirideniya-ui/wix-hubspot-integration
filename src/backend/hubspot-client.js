import { fetch } from 'wix-fetch';
import { getAccessToken } from 'backend/token-manager';

const BASE = 'https://api.hubapi.com';

async function hubspotFetch(path, options = {}) {
  const token = await getAccessToken();

  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  return response.json();
}

export async function createContact(properties) {
  return hubspotFetch('/crm/v3/objects/contacts', {
    method: 'POST',
    body: JSON.stringify({ properties })
  });
}

export async function updateContact(hubspotId, properties) {
  return hubspotFetch(`/crm/v3/objects/contacts/${hubspotId}`, {
    method: 'PATCH',
    body: JSON.stringify({ properties })
  });
}

export async function getContact(hubspotId) {
  return hubspotFetch(
    `/crm/v3/objects/contacts/${hubspotId}?properties=email,firstname,lastname,phone`
  );
}

export async function findContactByEmail(email) {
  const result = await hubspotFetch('/crm/v3/objects/contacts/search', {
    method: 'POST',
    body: JSON.stringify({
      filterGroups: [{
        filters: [{ propertyName: 'email', operator: 'EQ', value: email }]
      }],
      properties: ['email', 'firstname', 'lastname', 'phone']
    })
  });
  return result.results?.[0] || null;
}

export async function getContactProperties() {
  const result = await hubspotFetch('/crm/v3/properties/contacts');
  return result.results || [];
}