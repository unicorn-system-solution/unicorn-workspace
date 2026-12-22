/* Unicorn System Solutions — Storage & Optional Cloud Sync Engine
 * Primary DB: IndexedDB ('UnicornSystemSolutionsDB') on this device/browser
 * Safety fallback/mirror: localStorage ('unicorn_ops_v2') + auto-migration from 'unicorn_ops_v1'
 * Optional Cloud Sync: Supabase PostgreSQL REST + Auth API (with RLS)
 */
(function () {
  'use strict';

  const DB_NAME = 'UnicornSystemSolutionsDB';
  const DB_VERSION = 1;
  const STORE_DATA = 'data';
  const STORE_META = 'meta';
  const LEGACY_KEY = 'unicorn_ops_v1';
  const FALLBACK_KEY = 'unicorn_ops_v2';
  const META_FALLBACK_KEY = 'unicorn_ops_meta_v2';
  const COLLECTIONS = ['jobs', 'quotations', 'finance', 'stock', 'workers', 'travel', 'followups'];

  function makeId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'rec_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function emptyState() {
    const s = {};
    COLLECTIONS.forEach((k) => { s[k] = []; });
    return s;
  }

  function normalizeRecord(raw) {
    const rec = Object.assign({}, raw || {});
    if (!rec.id || typeof rec.id !== 'string') rec.id = makeId();
    if (!rec.createdAt) rec.createdAt = nowIso();
    if (!rec.updatedAt) rec.updatedAt = rec.createdAt;
    return rec;
  }

  function normalizeState(raw) {
    const out = emptyState();
    if (!raw || typeof raw !== 'object') return out;
    COLLECTIONS.forEach((k) => {
      if (Array.isArray(raw[k])) {
        out[k] = raw[k].filter((x) => x && typeof x === 'object').map(normalizeRecord);
      }
    });
    return out;
  }

  function openIdb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          reject(new Error('IndexedDB open timeout'));
        }
      }, 3000);
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const idb = e.target.result;
          if (!idb.objectStoreNames.contains(STORE_DATA)) {
            idb.createObjectStore(STORE_DATA);
          }
          if (!idb.objectStoreNames.contains(STORE_META)) {
            idb.createObjectStore(STORE_META);
          }
        };
        req.onsuccess = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(req.result);
        };
        req.onerror = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(req.error || new Error('IndexedDB open error'));
        };
        req.onblocked = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(new Error('IndexedDB blocked'));
        };
      } catch (err) {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      }
    });
  }

  function idbGet(idb, storeName, key) {
    return new Promise((resolve, reject) => {
      const tx = idb.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function idbPut(idb, storeName, key, val) {
    return new Promise((resolve, reject) => {
      const tx = idb.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).put(val, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  function safeReadJson(storageKey) {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function safeWriteJson(storageKey, val) {
    try {
      const str = JSON.stringify(val);
      if (str.length < 2 * 1024 * 1024) {
        localStorage.setItem(storageKey, str);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function stripTrailingSlash(u) {
    return String(u || '').trim().replace(/\/+$/, '');
  }

  function csvSafeCell(v) {
    const s = String(v ?? '');
    // Prevent CSV formula injection while keeping regular negative numbers safe
    const needsPrefix = /^[=+@\t\r]/.test(s);
    const clean = needsPrefix ? "'" + s : s;
    return '"' + clean.replace(/"/g, '""') + '"';
  }

  const UnicornDB = {
    COLLECTIONS,
    DB_NAME,
    LEGACY_KEY,
    FALLBACK_KEY,
    engine: 'initializing',
    idb: null,
    state: emptyState(),
    meta: {
      migratedFromLegacy: false,
      migrationNoticeShown: false,
      migratedCount: 0,
      lastBackupAt: null,
      lastSavedAt: null,
      lastSyncedAt: null,
      lastSyncError: null,
      tombstones: {}, // { [id]: { collection, deletedAt } }
      cloud: {
        url: '',
        anonKey: '',
        userId: '',
        userEmail: '',
        accessToken: '',
        refreshToken: '',
        expiresAt: 0
      }
    },

    makeId,
    nowIso,

    async init() {
      try {
        this.idb = await openIdb();
        this.engine = 'IndexedDB';
      } catch (_) {
        this.idb = null;
        this.engine = 'localStorage';
      }

      let storedState = null;
      let storedMeta = null;

      if (this.idb) {
        try {
          storedState = await idbGet(this.idb, STORE_DATA, 'state');
          storedMeta = await idbGet(this.idb, STORE_META, 'meta');
        } catch (_) {
          this.engine = 'localStorage';
          this.idb = null;
        }
      }

      if (!storedState) storedState = safeReadJson(FALLBACK_KEY);
      if (!storedMeta) storedMeta = safeReadJson(META_FALLBACK_KEY);

      if (storedMeta && typeof storedMeta === 'object') {
        this.meta = Object.assign({}, this.meta, storedMeta, {
          tombstones: Object.assign({}, storedMeta.tombstones || {}),
          cloud: Object.assign({}, this.meta.cloud, storedMeta.cloud || {})
        });
      }

      if (storedState) {
        this.state = normalizeState(storedState);
      } else {
        // One-time migration from legacy v1 single-file HTML localStorage
        const legacy = safeReadJson(LEGACY_KEY);
        if (legacy && typeof legacy === 'object') {
          this.state = normalizeState(legacy);
          const count = this.totalCount();
          if (count > 0) {
            this.meta.migratedFromLegacy = true;
            this.meta.migratedCount = count;
          }
          await this.save();
        } else {
          this.state = emptyState();
        }
      }

      return this.state;
    },

    totalCount() {
      return COLLECTIONS.reduce((sum, k) => sum + (this.state[k] ? this.state[k].length : 0), 0);
    },

    async save() {
      this.meta.lastSavedAt = nowIso();
      if (this.idb) {
        try {
          await idbPut(this.idb, STORE_DATA, 'state', this.state);
          await idbPut(this.idb, STORE_META, 'meta', this.meta);
        } catch (_) {
          // Fallback silently to localStorage if quota/IndexedDB fails
        }
      }
      safeWriteJson(FALLBACK_KEY, this.state);
      safeWriteJson(META_FALLBACK_KEY, this.meta);
    },

    async saveMeta() {
      if (this.idb) {
        try {
          await idbPut(this.idb, STORE_META, 'meta', this.meta);
        } catch (_) {}
      }
      safeWriteJson(META_FALLBACK_KEY, this.meta);
    },

    add(collection, data) {
      const rec = normalizeRecord(Object.assign({}, data, {
        id: data.id || makeId(),
        createdAt: nowIso(),
        updatedAt: nowIso()
      }));
      this.state[collection].unshift(rec);
      if (this.meta.tombstones[rec.id]) delete this.meta.tombstones[rec.id];
      this.save();
      return rec;
    },

    update(collection, id, patch) {
      const idx = this.state[collection].findIndex((r) => r.id === id);
      if (idx === -1) return null;
      const updated = Object.assign({}, this.state[collection][idx], patch, {
        id,
        createdAt: this.state[collection][idx].createdAt || nowIso(),
        updatedAt: nowIso()
      });
      this.state[collection][idx] = updated;
      this.save();
      return updated;
    },

    remove(collection, id) {
      const idx = this.state[collection].findIndex((r) => r.id === id);
      if (idx === -1) return null;
      const [removed] = this.state[collection].splice(idx, 1);
      this.meta.tombstones[id] = { collection, deletedAt: nowIso() };
      this.pruneTombstones();
      this.save();
      return removed;
    },

    restore(collection, record) {
      if (!record || !record.id) return null;
      const restored = Object.assign({}, record, { updatedAt: nowIso() });
      delete this.meta.tombstones[restored.id];
      const existing = this.state[collection].findIndex((r) => r.id === restored.id);
      if (existing === -1) this.state[collection].unshift(restored);
      else this.state[collection][existing] = restored;
      this.save();
      return restored;
    },

    pruneTombstones() {
      // Keep tombstones for 90 days so multi-device sync removes old deleted records safely
      const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;
      Object.keys(this.meta.tombstones).forEach((id) => {
        const ts = Date.parse(this.meta.tombstones[id]?.deletedAt || 0);
        if (ts && ts < cutoff) delete this.meta.tombstones[id];
      });
    },

    async clearAllData() {
      COLLECTIONS.forEach((k) => {
        this.state[k].forEach((r) => {
          this.meta.tombstones[r.id] = { collection: k, deletedAt: nowIso() };
        });
        this.state[k] = [];
      });
      this.meta.migratedFromLegacy = false;
      try { localStorage.removeItem(LEGACY_KEY); } catch (_) {}
      await this.save();
    },

    async getStorageInfo() {
      const jsonStr = JSON.stringify(this.state);
      const sizeBytes = new Blob([jsonStr]).size;
      const counts = {};
      COLLECTIONS.forEach((k) => { counts[k] = this.state[k].length; });

      let quota = null;
      let usage = null;
      let persisted = null;
      if (navigator.storage) {
        try {
          const est = await navigator.storage.estimate();
          quota = est.quota || null;
          usage = est.usage || null;
        } catch (_) {}
        try {
          if (navigator.storage.persisted) persisted = await navigator.storage.persisted();
        } catch (_) {}
      }

      return {
        engine: this.engine,
        dbName: this.engine === 'IndexedDB' ? DB_NAME : FALLBACK_KEY,
        origin: window.location.protocol === 'file:' ? 'Local file (file://)' : window.location.origin,
        isFileProtocol: window.location.protocol === 'file:',
        counts,
        totalRecords: this.totalCount(),
        sizeBytes,
        quota,
        usage,
        persisted,
        migratedFromLegacy: this.meta.migratedFromLegacy,
        migratedCount: this.meta.migratedCount,
        lastSavedAt: this.meta.lastSavedAt,
        lastBackupAt: this.meta.lastBackupAt,
        lastSyncedAt: this.meta.lastSyncedAt,
        lastSyncError: this.meta.lastSyncError,
        cloudConnected: this.isCloudSignedIn(),
        cloudUrl: this.meta.cloud.url,
        cloudEmail: this.meta.cloud.userEmail
      };
    },

    async requestPersistence() {
      if (navigator.storage && navigator.storage.persist) {
        try {
          return await navigator.storage.persist();
        } catch (_) {
          return false;
        }
      }
      return false;
    },

    exportBackupObject() {
      this.meta.lastBackupAt = nowIso();
      this.saveMeta();
      return {
        app: 'Unicorn System Solutions Operations',
        schemaVersion: 2,
        exportedAt: this.meta.lastBackupAt,
        data: this.state
      };
    },

    async importBackupObject(obj, mode) {
      const payload = obj && obj.data && typeof obj.data === 'object' ? obj.data : obj;
      if (!payload || typeof payload !== 'object') {
        throw new Error('Invalid backup file format.');
      }
      const hasAnyCollection = COLLECTIONS.some((k) => Array.isArray(payload[k]));
      if (!hasAnyCollection) {
        throw new Error('No Unicorn records found inside this file.');
      }

      const incoming = normalizeState(payload);
      let importedCount = 0;

      if (mode === 'replace') {
        this.state = incoming;
        importedCount = this.totalCount();
      } else {
        // Smart merge by record id (newer updatedAt wins)
        COLLECTIONS.forEach((k) => {
          const map = new Map(this.state[k].map((r) => [r.id, r]));
          incoming[k].forEach((rec) => {
            const cur = map.get(rec.id);
            if (!cur) {
              map.set(rec.id, rec);
              delete this.meta.tombstones[rec.id];
              importedCount++;
            } else {
              const incTs = Date.parse(rec.updatedAt || 0);
              const curTs = Date.parse(cur.updatedAt || 0);
              if (incTs >= curTs) {
                map.set(rec.id, rec);
                importedCount++;
              }
            }
          });
          this.state[k] = Array.from(map.values());
        });
      }

      await this.save();
      return { importedCount, totalRecords: this.totalCount() };
    },

    downloadCSV(filename, rows, fields) {
      const header = fields.map((f) => csvSafeCell(f[1])).join(',');
      const lines = rows.map((r) => fields.map((f) => csvSafeCell(r[f[0]])).join(','));
      // UTF-8 BOM ensures Excel opens ₹ symbol and Indian names properly
      const csv = '\uFEFF' + [header, ...lines].join('\r\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },

    // ===== Optional Supabase Cloud Database Sync =====
    isCloudConfigured() {
      return Boolean(this.meta.cloud.url && this.meta.cloud.anonKey);
    },

    isCloudSignedIn() {
      return Boolean(this.isCloudConfigured() && this.meta.cloud.accessToken && this.meta.cloud.userId);
    },

    async saveCloudConfig(url, anonKey) {
      this.meta.cloud.url = stripTrailingSlash(url);
      this.meta.cloud.anonKey = String(anonKey || '').trim();
      await this.saveMeta();
    },

    async cloudSignIn(email, password) {
      if (!this.isCloudConfigured()) throw new Error('Enter Supabase Project URL and Anon Key first.');
      const res = await fetch(`${this.meta.cloud.url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: this.meta.cloud.anonKey
        },
        body: JSON.stringify({ email: String(email).trim(), password })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error_description || json.msg || json.message || 'Sign in failed.');
      this.meta.cloud.accessToken = json.access_token;
      this.meta.cloud.refreshToken = json.refresh_token;
      this.meta.cloud.expiresAt = Date.now() + ((json.expires_in || 3600) - 60) * 1000;
      this.meta.cloud.userId = json.user?.id || '';
      this.meta.cloud.userEmail = json.user?.email || String(email).trim();
      this.meta.lastSyncError = null;
      await this.saveMeta();
      return json;
    },

    async cloudSignUp(email, password) {
      if (!this.isCloudConfigured()) throw new Error('Enter Supabase Project URL and Anon Key first.');
      const res = await fetch(`${this.meta.cloud.url}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: this.meta.cloud.anonKey
        },
        body: JSON.stringify({ email: String(email).trim(), password })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error_description || json.msg || json.message || 'Sign up failed.');
      if (json.access_token) {
        this.meta.cloud.accessToken = json.access_token;
        this.meta.cloud.refreshToken = json.refresh_token;
        this.meta.cloud.expiresAt = Date.now() + ((json.expires_in || 3600) - 60) * 1000;
        this.meta.cloud.userId = json.user?.id || '';
        this.meta.cloud.userEmail = json.user?.email || String(email).trim();
        await this.saveMeta();
        return { signedIn: true, message: 'Account created and signed in.' };
      }
      return {
        signedIn: false,
        message: 'Account created. Check your email to confirm, then sign in.'
      };
    },

    async cloudSignOut() {
      if (this.meta.cloud.url && this.meta.cloud.accessToken) {
        try {
          await fetch(`${this.meta.cloud.url}/auth/v1/logout`, {
            method: 'POST',
            headers: {
              apikey: this.meta.cloud.anonKey,
              Authorization: `Bearer ${this.meta.cloud.accessToken}`
            }
          });
        } catch (_) {}
      }
      this.meta.cloud.accessToken = '';
      this.meta.cloud.refreshToken = '';
      this.meta.cloud.expiresAt = 0;
      this.meta.cloud.userId = '';
      this.meta.cloud.userEmail = '';
      this.meta.lastSyncError = null;
      await this.saveMeta();
    },

    async ensureValidToken() {
      if (!this.isCloudSignedIn()) throw new Error('Not signed in to cloud database.');
      if (this.meta.cloud.expiresAt && Date.now() < this.meta.cloud.expiresAt) {
        return this.meta.cloud.accessToken;
      }
      if (!this.meta.cloud.refreshToken) {
        throw new Error('Cloud session expired. Please sign in again.');
      }
      const res = await fetch(`${this.meta.cloud.url}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: this.meta.cloud.anonKey
        },
        body: JSON.stringify({ refresh_token: this.meta.cloud.refreshToken })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.access_token) {
        this.meta.cloud.accessToken = '';
        this.meta.cloud.refreshToken = '';
        this.meta.cloud.expiresAt = 0;
        await this.saveMeta();
        throw new Error('Cloud session expired. Please sign in again.');
      }
      this.meta.cloud.accessToken = json.access_token;
      this.meta.cloud.refreshToken = json.refresh_token || this.meta.cloud.refreshToken;
      this.meta.cloud.expiresAt = Date.now() + ((json.expires_in || 3600) - 60) * 1000;
      await this.saveMeta();
      return this.meta.cloud.accessToken;
    },

    async syncNow() {
      if (!navigator.onLine) {
        this.meta.lastSyncError = 'Device is offline. Changes saved locally.';
        await this.saveMeta();
        throw new Error(this.meta.lastSyncError);
      }

      try {
        const token = await this.ensureValidToken();
        const headers = {
          apikey: this.meta.cloud.anonKey,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        };

        // 1. Pull all remote rows for this authenticated user
        const getRes = await fetch(
          `${this.meta.cloud.url}/rest/v1/unicorn_records?select=id,collection,payload,updated_at,deleted_at&order=updated_at.desc`,
          { method: 'GET', headers }
        );
        if (!getRes.ok) {
          const errJson = await getRes.json().catch(() => ({}));
          if (errJson.code === '42P01' || /unicorn_records/i.test(errJson.message || '')) {
            throw new Error('Table "unicorn_records" not found. Run supabase-schema.sql in Supabase SQL Editor first.');
          }
          throw new Error(errJson.message || `Cloud fetch failed (${getRes.status}).`);
        }
        const remoteRows = await getRes.json();
        const remoteMap = new Map();
        remoteRows.forEach((row) => remoteMap.set(row.id, row));

        // 2. Build local snapshot map (active records + tombstones)
        const localActive = new Map();
        COLLECTIONS.forEach((k) => {
          this.state[k].forEach((r) => localActive.set(r.id, { collection: k, record: r }));
        });

        const toPush = [];
        let pulledCount = 0;

        // 3. Merge remote -> local (latest updated_at wins)
        remoteRows.forEach((row) => {
          if (!COLLECTIONS.includes(row.collection)) return;
          const remTs = Date.parse(row.updated_at || 0);
          const localEntry = localActive.get(row.id);
          const localTomb = this.meta.tombstones[row.id];

          if (row.deleted_at) {
            const delTs = Date.parse(row.deleted_at || row.updated_at || 0);
            if (localEntry && delTs >= Date.parse(localEntry.record.updatedAt || 0)) {
              const arr = this.state[localEntry.collection];
              const idx = arr.findIndex((r) => r.id === row.id);
              if (idx !== -1) arr.splice(idx, 1);
              this.meta.tombstones[row.id] = { collection: row.collection, deletedAt: row.deleted_at };
              localActive.delete(row.id);
              pulledCount++;
            } else if (!localEntry && !localTomb) {
              this.meta.tombstones[row.id] = { collection: row.collection, deletedAt: row.deleted_at };
            }
          } else {
            const rec = normalizeRecord(Object.assign({}, row.payload, {
              id: row.id,
              updatedAt: row.updated_at || row.payload?.updatedAt || nowIso()
            }));
            const tombTs = localTomb ? Date.parse(localTomb.deletedAt || 0) : 0;
            if (tombTs && tombTs > remTs) {
              // Local delete is newer — push delete
              return;
            }
            if (!localEntry) {
              delete this.meta.tombstones[row.id];
              this.state[row.collection].push(rec);
              localActive.set(row.id, { collection: row.collection, record: rec });
              pulledCount++;
            } else if (remTs > Date.parse(localEntry.record.updatedAt || 0)) {
              const arr = this.state[localEntry.collection];
              const idx = arr.findIndex((r) => r.id === row.id);
              if (idx !== -1) arr[idx] = rec;
              localActive.set(row.id, { collection: row.collection, record: rec });
              pulledCount++;
            }
          }
        });

        // 4. Collect local changes newer than remote to push
        localActive.forEach(({ collection, record }, id) => {
          const rem = remoteMap.get(id);
          const locTs = Date.parse(record.updatedAt || 0);
          const remTs = rem ? Date.parse(rem.updated_at || 0) : 0;
          if (!rem || locTs > remTs || (rem.deleted_at && locTs > Date.parse(rem.deleted_at))) {
            toPush.push({
              id,
              user_id: this.meta.cloud.userId,
              collection,
              payload: record,
              updated_at: record.updatedAt || nowIso(),
              deleted_at: null
            });
          }
        });

        Object.keys(this.meta.tombstones).forEach((id) => {
          const t = this.meta.tombstones[id];
          const rem = remoteMap.get(id);
          const delTs = Date.parse(t.deletedAt || 0);
          if (rem && !rem.deleted_at && delTs >= Date.parse(rem.updated_at || 0)) {
            toPush.push({
              id,
              user_id: this.meta.cloud.userId,
              collection: t.collection,
              payload: {},
              updated_at: t.deletedAt,
              deleted_at: t.deletedAt
            });
          }
        });

        // 5. Upsert pushes in batches of 100
        for (let i = 0; i < toPush.length; i += 100) {
          const batch = toPush.slice(i, i + 100);
          const postRes = await fetch(`${this.meta.cloud.url}/rest/v1/unicorn_records?on_conflict=id`, {
            method: 'POST',
            headers: Object.assign({}, headers, {
              Prefer: 'resolution=merge-duplicates,return=minimal'
            }),
            body: JSON.stringify(batch)
          });
          if (!postRes.ok) {
            const errJson = await postRes.json().catch(() => ({}));
            throw new Error(errJson.message || `Cloud push failed (${postRes.status}).`);
          }
        }

        // Keep newest first in each collection
        COLLECTIONS.forEach((k) => {
          this.state[k].sort((a, b) => Date.parse(b.createdAt || b.updatedAt || 0) - Date.parse(a.createdAt || a.updatedAt || 0));
        });

        this.meta.lastSyncedAt = nowIso();
        this.meta.lastSyncError = null;
        await this.save();
        return { pushed: toPush.length, pulled: pulledCount };
      } catch (err) {
        this.meta.lastSyncError = err.message || 'Cloud sync failed.';
        await this.saveMeta();
        throw err;
      }
    }
  };

  window.UnicornDB = UnicornDB;
})();
