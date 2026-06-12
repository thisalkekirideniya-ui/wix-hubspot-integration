import React, { type FC, useState, useEffect } from 'react';
import { dashboard } from '@wix/dashboard';
import {
  Button,
  Page,
  WixDesignSystemProvider,
  Card,
  Text,
  Input,
  Table,
  Dropdown,
  Badge,
  Box,
  Loader,
} from '@wix/design-system';
import '@wix/design-system/styles.global.css';

const DIRECTION_OPTIONS = [
  { id: 'wix_to_hubspot', value: 'Wix → HubSpot' },
  { id: 'hubspot_to_wix', value: 'HubSpot → Wix' },
  { id: 'bidirectional', value: 'Bi-directional' },
];

const WIX_FIELD_OPTIONS = [
  { id: 'emails.0.email', value: 'Email' },
  { id: 'name.first', value: 'First Name' },
  { id: 'name.last', value: 'Last Name' },
  { id: 'phones.0.phone', value: 'Phone' },
  { id: 'addresses.0.city', value: 'City' },
  { id: 'addresses.0.country', value: 'Country' },
];

const DEFAULT_MAPPINGS = [
  { wixField: 'emails.0.email', hubspotProp: 'email', direction: 'bidirectional' },
  { wixField: 'name.first', hubspotProp: 'firstname', direction: 'bidirectional' },
  { wixField: 'name.last', hubspotProp: 'lastname', direction: 'bidirectional' },
  { wixField: 'phones.0.phone', hubspotProp: 'phone', direction: 'wix_to_hubspot' },
];

const Index: FC = () => {
  const [token, setToken] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSavingMappings, setIsSavingMappings] = useState(false);
  const [mappings, setMappings] = useState(DEFAULT_MAPPINGS);

  // Restore saved state on load
  useEffect(() => {
    try {
      const savedToken = sessionStorage.getItem('hubspot_token');
      if (savedToken) setIsConnected(true);
      const savedMappings = sessionStorage.getItem('hubspot_mappings');
      if (savedMappings) setMappings(JSON.parse(savedMappings));
    } catch {}
  }, []);

  const handleConnect = async () => {
    if (!token.startsWith('pat-')) {
      dashboard.showToast({
        message: 'Invalid token — it must start with pat-',
        type: 'error',
      });
      return;
    }
    setIsConnecting(true);
    try {
      // Save token to sessionStorage for dev mode
      // In production this goes to Wix Secret Manager via backend
      sessionStorage.setItem('hubspot_token', token);
      setIsConnected(true);
      setToken('');
      dashboard.showToast({
        message: 'HubSpot connected successfully!',
        type: 'success',
      });
    } catch (err: any) {
      dashboard.showToast({
        message: `Connection failed: ${err.message}`,
        type: 'error',
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    sessionStorage.removeItem('hubspot_token');
    setIsConnected(false);
    dashboard.showToast({
      message: 'HubSpot disconnected.',
      type: 'warning',
    });
  };

  const handleSaveMappings = async () => {
    // Check for duplicate HubSpot properties
    const hubspotProps = mappings.map(m => m.hubspotProp).filter(p => p !== '');
    const duplicates = hubspotProps.filter((p, i) => hubspotProps.indexOf(p) !== i);
    if (duplicates.length > 0) {
      dashboard.showToast({
        message: `Duplicate HubSpot property: ${duplicates[0]}. Each property can only be mapped once.`,
        type: 'error',
      });
      return;
    }

    setIsSavingMappings(true);
    try {
      sessionStorage.setItem('hubspot_mappings', JSON.stringify(mappings));
      dashboard.showToast({ message: 'Mappings saved!', type: 'success' });
    } catch (err: any) {
      dashboard.showToast({ message: `Save failed: ${err.message}`, type: 'error' });
    } finally {
      setIsSavingMappings(false);
    }
  };

  const updateMapping = (index: number, field: string, value: string) => {
    const updated = [...mappings];
    updated[index] = { ...updated[index], [field]: value };
    setMappings(updated);
  };

  const addRow = () => {
    setMappings([...mappings, {
      wixField: '',
      hubspotProp: '',
      direction: 'bidirectional',
    }]);
  };

  const removeRow = (index: number) => {
    setMappings(mappings.filter((_, i) => i !== index));
  };

  return (
    <WixDesignSystemProvider>
      <Page>
        <Page.Header
          title="HubSpot Integration"
          subtitle="Connect your HubSpot account and configure contact sync."
        />
        <Page.Content>

          {/* ── Connection Card ── */}
          <Card>
            <Card.Header
              title="HubSpot Connection"
              suffix={
                isConnected
                  ? <Badge skin="success">Connected</Badge>
                  : <Badge skin="danger">Not Connected</Badge>
              }
            />
            <Card.Divider />
            <Card.Content>
              {!isConnected ? (
                <Box direction="vertical" gap="16px">
                  <Text>
                    Paste your HubSpot Service Key token below (starts with pat-).
                    Get it from HubSpot Developer Portal → Keys → Service Keys.
                  </Text>
                  <Box direction="horizontal" gap="12px" align="center">
                    <Input
                      placeholder="pat-na2-xxxxxxxx..."
                      value={token}
                      onChange={(e: any) => setToken(e.target.value)}
                      size="medium"
                      type="password"
                    />
                    <Button
                      onClick={handleConnect}
                      disabled={!token || isConnecting}
                    >
                      {isConnecting
                        ? <Loader size="tiny" />
                        : 'Connect HubSpot'}
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Box direction="horizontal" gap="12px" align="center">
                  <Text>
                    Your HubSpot account is connected and syncing contacts.
                  </Text>
                  <Button
                    skin="destructive"
                    priority="secondary"
                    onClick={handleDisconnect}
                  >
                    Disconnect
                  </Button>
                </Box>
              )}
            </Card.Content>
          </Card>

          <Box height="24px" />

          {/* ── Field Mapping Card ── */}
          <Card>
            <Card.Header
              title="Field Mapping"
              subtitle="Map Wix contact fields to HubSpot properties."
              suffix={
                <Button
                  onClick={handleSaveMappings}
                  disabled={isSavingMappings}
                >
                  {isSavingMappings
                    ? <Loader size="tiny" />
                    : 'Save Mappings'}
                </Button>
              }
            />
            <Card.Divider />
            <Card.Content>
              <Table
                data={mappings}
                columns={[
                  {
                    title: 'Wix Field',
                    render: (row: any, index: number) => (
                      <Dropdown
                        selectedId={row.wixField}
                        options={WIX_FIELD_OPTIONS}
                        onSelect={(opt: any) =>
                          updateMapping(index, 'wixField', opt.id)
                        }
                        placeholder="Select Wix field"
                        size="small"
                      />
                    ),
                  },
                  {
                    title: 'HubSpot Property',
                    render: (row: any, index: number) => (
                      <Input
                        value={row.hubspotProp}
                        onChange={(e: any) =>
                          updateMapping(index, 'hubspotProp', e.target.value)
                        }
                        placeholder="e.g. email, firstname"
                        size="small"
                      />
                    ),
                  },
                  {
                    title: 'Sync Direction',
                    render: (row: any, index: number) => (
                      <Dropdown
                        selectedId={row.direction}
                        options={DIRECTION_OPTIONS}
                        onSelect={(opt: any) =>
                          updateMapping(index, 'direction', opt.id)
                        }
                        size="small"
                      />
                    ),
                  },
                  {
                    title: '',
                    render: (_row: any, index: number) => (
                      <Button
                        size="small"
                        skin="destructive"
                        priority="secondary"
                        onClick={() => removeRow(index)}
                      >
                        Remove
                      </Button>
                    ),
                  },
                ]}
              >
                <Table.Content />
              </Table>
              <Box height="12px" />
              <Button priority="secondary" onClick={addRow}>
                + Add Row
              </Button>
            </Card.Content>
          </Card>

        </Page.Content>
      </Page>
    </WixDesignSystemProvider>
  );
};

export default Index;