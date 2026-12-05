export interface SystemIntegrationStatus {
  engineName: string;
  engineVersion: string;
  executionEnvironment: string;
  aiClassificationType: string;
  extensionSyncStatus: 'Disconnected' | 'Connecting' | 'Synced';
  extensionNotice: string;
  privacyGuarantee: string;
  storageBackend: string;
  approximateStorageBytes: number;
}

export class IntegrationService {
  getStatus(): SystemIntegrationStatus {
    let bytesUsed = 0;
    try {
      for (const key in localStorage) {
        if (Object.prototype.hasOwnProperty.call(localStorage, key) && key.startsWith('cyberguard')) {
          bytesUsed += (localStorage[key].length + key.length) * 2;
        }
      }
    } catch {
      bytesUsed = 1024;
    }

    return {
      engineName: 'CyberGuard Heuristic Core',
      engineVersion: '1.0.4-phase1',
      executionEnvironment: 'Client-Side Sandbox (Zero Cloud Egress)',
      aiClassificationType: 'Rule-Based Demonstration Heuristics (Phase 1)',
      extensionSyncStatus: 'Disconnected',
      extensionNotice: 'Chrome Extension integration is scheduled for Phase 2.',
      privacyGuarantee: '100% on-device processing. No text or logs are transmitted to external servers.',
      storageBackend: 'HTML5 Web Storage (localStorage)',
      approximateStorageBytes: bytesUsed
    };
  }
}

export const integrationService = new IntegrationService();
