import { events } from 'wix-events-backend';
import { syncWixToHubSpot } from 'backend/sync-engine';

// Fires automatically when a new contact is created in Wix
export function wixCrm_onContactCreated(event) {
  const contact = event.entity;
  syncWixToHubSpot(contact).catch(err => {
    console.error('Sync error on contact create:', err.message);
  });
}

// Fires automatically when a contact is updated in Wix
export function wixCrm_onContactUpdated(event) {
  const contact = event.entity;
  syncWixToHubSpot(contact).catch(err => {
    console.error('Sync error on contact update:', err.message);
  });
}