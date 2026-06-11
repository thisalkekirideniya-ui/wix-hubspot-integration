import { saveHubSpotToken } from 'backend/token-manager';
import { syncHubSpotToWix } from 'backend/sync-engine';
import { saveFieldMappings, getFieldMappings } from 'backend/mapping-store';
import { getContactProperties, findContactByEmail, createContact, updateContact } from 'backend/hubspot-client';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export async function post_saveToken(request) {
  try {
    const bodyText = await request.body.text();
    console.log('Received body:', bodyText);
    
    if (!bodyText || bodyText.trim() === '') {
      return { 
        status: 400, 
        headers: JSON_HEADERS, 
        body: JSON.stringify({ error: 'Empty body received' }) 
      };
    }

    let parsed;
    try {
      parsed = JSON.parse(bodyText);
    } catch (parseErr) {
      return { 
        status: 400, 
        headers: JSON_HEADERS, 
        body: JSON.stringify({ error: 'Invalid JSON: ' + parseErr.message }) 
      };
    }

    const { token } = parsed;
    console.log('Token received, length:', token?.length);

    if (!token) {
      return { 
        status: 400, 
        headers: JSON_HEADERS, 
        body: JSON.stringify({ error: 'Token field missing from body' }) 
      };
    }

    await saveHubSpotToken(token);
    return { 
      status: 200, 
      headers: JSON_HEADERS, 
      body: JSON.stringify({ success: true }) 
    };
  } catch (err) {
    console.error('saveToken error:', err.message, err.stack);
    return { 
      status: 500, 
      headers: JSON_HEADERS, 
      body: JSON.stringify({ error: err.message }) 
    };
  }
}

export async function post_hubspotWebhook(request) {
  try {
    const bodyText = await request.body.text();
    const events = JSON.parse(bodyText);
    for (const event of events) {
      if (
        event.subscriptionType === 'contact.creation' ||
        event.subscriptionType === 'contact.propertyChange'
      ) {
        await syncHubSpotToWix(event.objectId);
      }
    }
    return { status: 200, headers: JSON_HEADERS, body: JSON.stringify({ success: true }) };
  } catch (err) {
    console.error('Webhook error:', err.message);
    return { status: 500, headers: JSON_HEADERS, body: JSON.stringify({ error: err.message }) };
  }
}

export async function post_formSubmit(request) {
  try {
    const bodyText = await request.body.text();
    const { email, firstName, lastName, phone, attribution } = JSON.parse(bodyText);
    if (!email) return { status: 400, headers: JSON_HEADERS, body: JSON.stringify({ error: 'Email required' }) };

    const properties = {
      email,
      firstname: firstName || '',
      lastname: lastName || '',
      phone: phone || '',
      utm_source_wix:    attribution?.utm_source   || '',
      utm_medium_wix:    attribution?.utm_medium   || '',
      utm_campaign_wix:  attribution?.utm_campaign || '',
      utm_term_wix:      attribution?.utm_term     || '',
      utm_content_wix:   attribution?.utm_content  || '',
      form_page_url:     attribution?.page_url     || '',
      form_referrer:     attribution?.referrer     || '',
      form_submitted_at: attribution?.submitted_at || ''
    };

    const existing = await findContactByEmail(email);
    if (existing) {
      await updateContact(existing.id, properties);
    } else {
      await createContact(properties);
    }

    return { status: 200, headers: JSON_HEADERS, body: JSON.stringify({ success: true }) };
  } catch (err) {
    console.error('formSubmit error:', err.message);
    return { status: 500, headers: JSON_HEADERS, body: JSON.stringify({ error: err.message }) };
  }
}

export async function get_fieldMappings(request) {
  try {
    const mappings = await getFieldMappings();
    return { status: 200, headers: JSON_HEADERS, body: JSON.stringify(mappings) };
  } catch (err) {
    return { status: 500, headers: JSON_HEADERS, body: JSON.stringify({ error: err.message }) };
  }
}

export async function post_fieldMappings(request) {
  try {
    const bodyText = await request.body.text();
    const { mappings } = JSON.parse(bodyText);
    await saveFieldMappings(mappings);
    return { status: 200, headers: JSON_HEADERS, body: JSON.stringify({ success: true }) };
  } catch (err) {
    return { status: 500, headers: JSON_HEADERS, body: JSON.stringify({ error: err.message }) };
  }
}

export async function get_hubspotProperties(request) {
  try {
    const props = await getContactProperties();
    return { status: 200, headers: JSON_HEADERS, body: JSON.stringify(props) };
  } catch (err) {
    return { status: 500, headers: JSON_HEADERS, body: JSON.stringify({ error: err.message }) };
  }
}