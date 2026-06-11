import wixData from 'wix-data';

export async function getMappingByWixId(wixId) {
  const result = await wixData.query('ContactMapping')
    .eq('wixContactId', wixId)
    .find({ suppressAuth: true });
  return result.items[0] || null;
}

export async function getMappingByHubSpotId(hubspotId) {
  const result = await wixData.query('ContactMapping')
    .eq('hubspotContactId', String(hubspotId))
    .find({ suppressAuth: true });
  return result.items[0] || null;
}

export async function saveMapping(wixId, hubspotId, source, syncId) {
  const existing = await getMappingByWixId(wixId);
  const record = {
    wixContactId: wixId,
    hubspotContactId: String(hubspotId),
    lastSyncSource: source,
    lastSyncId: syncId,
    lastUpdated: new Date()
  };
  if (existing) {
    await wixData.update('ContactMapping',
      { _id: existing._id, ...record },
      { suppressAuth: true }
    );
  } else {
    await wixData.insert('ContactMapping', record, { suppressAuth: true });
  }
}