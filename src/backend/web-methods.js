export async function saveToken(token) {
  const { saveHubSpotToken } = await import('backend/token-manager');
  await saveHubSpotToken(token);
  return { success: true };
}

export async function saveMappings(mappings) {
  const { saveFieldMappings } = await import('backend/mapping-store');
  await saveFieldMappings(mappings);
  return { success: true };
}

export async function getMappings() {
  const { getFieldMappings } = await import('backend/mapping-store');
  return await getFieldMappings();
}

export async function checkConnection() {
  const { getAccessToken } = await import('backend/token-manager');
  try {
    const token = await getAccessToken();
    return { connected: !!token };
  } catch {
    return { connected: false };
  }
}