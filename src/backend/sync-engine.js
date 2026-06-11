import { v4 as uuidv4 } from 'uuid';
import { getMappingByWixId, getMappingByHubSpotId, saveMapping } from 'backend/id-map';
import { createContact, updateContact, getContact } from 'backend/hubspot-client';
import { getFieldMappings } from 'backend/mapping-store';

const DEDUP_WINDOW_MS = 30000; // 30 seconds

function wasRecentlySyncedFrom(mapping, source) {
  if (!mapping) return false;
  if (mapping.lastSyncSource !== source) return false;
  const ageMs = Date.now() - new Date(mapping.lastUpdated).getTime();
  return ageMs < DEDUP_WINDOW_MS;
}

function buildHubSpotProps(wixContact, mappings) {
  const props = {};
  for (const rule of mappings) {
    if (rule.direction === 'hubspot_to_wix') continue;
    const value = rule.wixField.split('.').reduce((obj, key) => obj?.[key], wixContact);
    if (value != null) props[rule.hubspotProp] = value;
  }
  return props;
}

function buildWixFields(hsContact, mappings) {
  const fields = {};
  const props = hsContact.properties || {};
  for (const rule of mappings) {
    if (rule.direction === 'wix_to_hubspot') continue;
    if (props[rule.hubspotProp] != null) {
      fields[rule.wixField] = props[rule.hubspotProp];
    }
  }
  return fields;
}

export async function syncWixToHubSpot(wixContact) {
  const mapping = await getMappingByWixId(wixContact._id);

  // LOOP PREVENTION — skip if HubSpot triggered this recently
  if (wasRecentlySyncedFrom(mapping, 'hubspot')) {
    console.log('Skipping — contact originated from HubSpot');
    return;
  }

  const fieldMappings = await getFieldMappings();
  const props = buildHubSpotProps(wixContact, fieldMappings);
  if (!props.email) return; // Can't sync without email

  const syncId = uuidv4();
  let hubspotId = mapping?.hubspotContactId;

  if (hubspotId) {
    await updateContact(hubspotId, props);
  } else {
    const created = await createContact(props);
    hubspotId = created.id;
  }

  await saveMapping(wixContact._id, hubspotId, 'wix', syncId);
}

export async function syncHubSpotToWix(hubspotContactId) {
  const mapping = await getMappingByHubSpotId(String(hubspotContactId));

  // LOOP PREVENTION — skip if Wix triggered this recently
  if (wasRecentlySyncedFrom(mapping, 'wix')) {
    console.log('Skipping — contact originated from Wix');
    return;
  }

  const hsContact = await getContact(hubspotContactId);
  const fieldMappings = await getFieldMappings();
  const wixFields = buildWixFields(hsContact, fieldMappings);

  const { contacts } = await import('wix-crm-backend');
  const syncId = uuidv4();

  if (mapping?.wixContactId) {
    await contacts.updateContact(mapping.wixContactId, wixFields);
    await saveMapping(mapping.wixContactId, String(hubspotContactId), 'hubspot', syncId);
  } else {
    const newContact = await contacts.createContact(wixFields);
    await saveMapping(newContact._id, String(hubspotContactId), 'hubspot', syncId);
  }
}