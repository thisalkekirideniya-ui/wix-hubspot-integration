import { getSecret, createSecret, updateSecret } from 'wix-secrets-backend';

export async function saveHubSpotToken(token) {
  console.log('saveHubSpotToken called, token length:', token?.length);
  try {
    await createSecret({ name: 'hubspot_api_token', value: token });
    console.log('Token created successfully');
  } catch (e) {
    console.log('Create failed, trying update:', e.message);
    try {
      await updateSecret('hubspot_api_token', { value: token });
      console.log('Token updated successfully');
    } catch (e2) {
      console.log('Update also failed:', e2.message);
      throw e2;
    }
  }
}

export async function getAccessToken() {
  try {
    const token = await getSecret('hubspot_api_token');
    console.log('Got token, length:', token?.length);
    return token;
  } catch (e) {
    throw new Error('HubSpot not connected. Please add your token in the dashboard.');
  }
}