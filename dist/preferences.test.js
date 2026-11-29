import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { preferredAddress, loadPrefs, savePrefs } from './preferences.js';
test('pincode chooses only a unique saved address; persisted choice wins after reordering', () => {
    const home = { id: '1', label: 'Home', addressLine1: 'B - 013 Residency Park, HSR Layout', pincode: '560102' };
    const work = { id: '2', label: 'Work', addressLine1: 'Office, HSR Layout', pincode: '560102' };
    assert.equal(preferredAddress([home], '560102'), home);
    assert.equal(preferredAddress([home, work], '560102'), undefined);
    assert.equal(preferredAddress([work, home], '560102', home), home);
    assert.equal(preferredAddress([work], '560102', home), undefined);
    assert.equal(preferredAddress([home], '110001', home), undefined);
    assert.equal(preferredAddress([home]), undefined);
});
test('a saved Blinkit address is reused although Blinkit rows show no pincode', () => {
    // Blinkit's address list has no pincode; this re-prompted on every login check.
    const home = { id: '0', label: 'Home', addressLine1: 'B-013, Lift 6, Residency Park ITI Layout, Sector 2, Somasundarapalya, Bengaluru', pincode: '' };
    const other = { id: '3', label: 'Home', addressLine1: 'Third Floor, God’s Idea 1064 20th Cross Rd, HSR Layout', pincode: '' };
    assert.equal(preferredAddress([other, home], '560102', { label: home.label, addressLine1: home.addressLine1, pincode: '' }), home);
    assert.equal(preferredAddress([other], '560102', { label: home.label, addressLine1: home.addressLine1, pincode: '' }), undefined);
});
test('address preferences survive a restart and remain separate per platform', () => {
    const dir = mkdtempSync(join(tmpdir(), 'qc-prefs-'));
    const file = join(dir, 'prefs.json');
    try {
        const home = { label: 'Home', addressLine1: 'Residency Park', pincode: '560102' };
        savePrefs({ pincode: '560102', selected_addresses: { bigbasket: home } }, file);
        savePrefs({ selected_addresses: { ...loadPrefs(file).selected_addresses, blinkit: { ...home, label: 'Bangalore' } } }, file);
        assert.deepEqual(loadPrefs(file).selected_addresses?.bigbasket, home);
        assert.equal(loadPrefs(file).selected_addresses?.blinkit.label, 'Bangalore');
        savePrefs({ pincode: '' }, file);
        assert.equal(loadPrefs(file).pincode, undefined);
        assert.deepEqual(loadPrefs(file).selected_addresses?.bigbasket, home);
    }
    finally {
        rmSync(dir, { recursive: true });
    }
});
//# sourceMappingURL=preferences.test.js.map