import wixData from 'wix-data';

export async function getFieldMappings() {
  const result = await wixData.query('FieldMappings')
    .find({ suppressAuth: true });
  return result.items;
}

export async function saveFieldMappings(mappings) {
  // Delete all existing mappings then re-insert
  const existing = await wixData.query('FieldMappings')
    .find({ suppressAuth: true });

  for (const item of existing.items) {
    await wixData.remove('FieldMappings', item._id, { suppressAuth: true });
  }

  for (const mapping of mappings) {
    await wixData.insert('FieldMappings', mapping, { suppressAuth: true });
  }
}