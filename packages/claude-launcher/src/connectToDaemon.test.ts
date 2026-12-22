import { afterEach, beforeEach, expect, test } from 'bun:test';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { connectToDaemon, readOwnerEndpoint } from './connectToDaemon.js';

let home: string;

beforeEach(async () => {
    home = await mkdtemp(join(tmpdir(), 'paseo-home-'));
});

afterEach(async () => {
    await rm(home, { recursive: true, force: true });
});

test('reads the owner socket of a 0.22 daemon', () => {
    expect(readOwnerEndpoint({ listen: '127.0.0.1:6767', ownerEndpoint: '/tmp/owner.sock' })).toBe('/tmp/owner.sock');
});

test('has no owner socket for an older daemon', () => {
    expect(readOwnerEndpoint({ listen: '127.0.0.1:6767' })).toBeNull();
    expect(readOwnerEndpoint(null)).toBeNull();
});

test('needs no local-credential when the daemon has an owner socket', async () => {
    await writeFile(
        join(home, 'paseo.pid'),
        JSON.stringify({ listen: '127.0.0.1:1', ownerEndpoint: join(home, 'missing.sock') }),
    );
    const error = await connectToDaemon(home).catch((reason: unknown) => reason);
    expect(error).toBeInstanceOf(Error);
    expect(String(error)).not.toContain('local-credential');
});
