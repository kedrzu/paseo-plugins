import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import { createHostClient } from '@getpaseo/client/node';

// The client package exports `DaemonClient` only under `internal/`.
type DaemonClient = ReturnType<typeof createHostClient>;

const CONNECT_TIMEOUT_MS = 5000;

/**
 * Connects to the local Paseo daemon the way the `paseo` CLI does. Since 0.22 the daemon publishes an
 * owner socket in its `paseo.pid` lock, and reaching it is the authentication. An older daemon has only
 * the listen address there, and the token in `local-credential`.
 */
export async function connectToDaemon(paseoHome: string): Promise<DaemonClient> {
    const lock: unknown = JSON.parse(await readFile(join(paseoHome, 'paseo.pid'), 'utf8'));
    const ownerEndpoint = readOwnerEndpoint(lock);
    const token = ownerEndpoint ? null : (await readFile(join(paseoHome, 'local-credential'), 'utf8')).trim();

    const client = createHostClient(ownerEndpoint ?? readListenAddress(lock), {
        clientId: 'cid_wait_for_setup',
        clientType: 'cli',
        ...(token ? { localCredential: () => token } : {}),
        connectTimeoutMs: CONNECT_TIMEOUT_MS,
        reconnect: { enabled: false },
    });

    try {
        await client.connect();
        return client;
    } catch (error) {
        await client.close();
        throw error;
    }
}

/** The path of the owner socket (a named pipe on Windows), or null for a daemon older than 0.22. */
export function readOwnerEndpoint(lock: unknown): string | null {
    if (
        typeof lock === 'object' &&
        lock !== null &&
        'ownerEndpoint' in lock &&
        typeof lock.ownerEndpoint === 'string' &&
        lock.ownerEndpoint
    ) {
        return lock.ownerEndpoint;
    }
    return null;
}

function readListenAddress(lock: unknown): string {
    if (typeof lock === 'object' && lock !== null && 'listen' in lock && typeof lock.listen === 'string') {
        return lock.listen;
    }
    throw new Error('the Paseo daemon is not listening (no `listen` in paseo.pid)');
}
