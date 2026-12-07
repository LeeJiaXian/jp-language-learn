// IndexedDB：學習紀錄（progress，以項目 ID 為 key）與設定等雜項（meta）。
const DB_NAME = 'jp-language-learn';
const DB_VERSION = 1;

const promisify = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

export async function openDb() {
  const req = indexedDB.open(DB_NAME, DB_VERSION);
  req.onupgradeneeded = () => {
    const db = req.result;
    if (!db.objectStoreNames.contains('progress')) db.createObjectStore('progress', { keyPath: 'id' });
    if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
  };
  const db = await promisify(req);

  const tx = (stores, mode, fn) => new Promise((resolve, reject) => {
    const t = db.transaction(stores, mode);
    const result = fn(t);
    t.oncomplete = () => resolve(result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });

  return {
    async allProgress() {
      return promisify(db.transaction('progress').objectStore('progress').getAll());
    },
    putProgress(record) {
      return tx(['progress'], 'readwrite', (t) => t.objectStore('progress').put(record));
    },
    async getMeta(key) {
      return promisify(db.transaction('meta').objectStore('meta').get(key));
    },
    setMeta(key, value) {
      return tx(['meta'], 'readwrite', (t) => t.objectStore('meta').put(value, key));
    },
    /** 還原備份：在同一個交易裡清空並整份寫入 */
    replaceAll({ progress, meta }) {
      return tx(['progress', 'meta'], 'readwrite', (t) => {
        const ps = t.objectStore('progress');
        ps.clear();
        for (const p of progress) ps.put(p);
        const ms = t.objectStore('meta');
        for (const [k, v] of Object.entries(meta)) ms.put(v, k);
      });
    },
  };
}
