import { openDB, deleteDB, wrap, unwrap } from 'idb';

class indexdbService {
  version = 2;

  name = 'stefsdb';

  public async clear(): Promise<void> {
    const d = await this.db();
    try {
      const tx = d.transaction(['Login', 'Cache', 'Kennung'], 'readwrite');
      await Promise.all([
        tx.objectStore('Login').clear(),
        tx.objectStore('Cache').clear(),
        tx.objectStore('Kennung').clear(),
        tx.done,
      ]);
    } finally {
      d.close();
    }
  }

  public deleteDB() {
    return indexedDB.deleteDatabase(this.name);
  }

  public db() {
    if (!('indexedDB' in window)) {
      throw new Error('Browser does not support IndexedDB');
    }

    const db0 = openDB(this.name, this.version, {
      upgrade(o, n, t) {
        for (const name of ['Login', 'Cache', 'Kennung']) {
          if (!o.objectStoreNames.contains(name)) {
            o.createObjectStore(name, {
              keyPath: 'base_id',
              autoIncrement: false,
            });
          }
        }
      },
    });

    return db0;
  }
}

export const indedbService = new indexdbService();

/*

const dbPromise = _ => {
  if (!('indexedDB' in window)) {
    throw new Error('Browser does not support IndexedDB')
  }

  return openDB('VueTodoDB', 1, upgradeDb => {
    if (!upgradeDb.objectStoreNames.contains('todos')) {
      upgradeDb.createObjectStore('todos')
    }

    if (!upgradeDb.objectStoreNames.contains('completed')) {
      upgradeDb.createObjectStore('completed')
    }
  })
}

const checkStorage = async storeName => {
  try {
    const db = await dbPromise(null)
    const tx = db.transaction(storeName, 'readonly')
    const store = tx.objectStore(storeName)

    return store.get(storeName)
  } catch (error) {
    return error
  }
}

const saveToStorage = async (storeName, tasks) => {
  try {
    const db = await dbPromise()
    const tx = db.transaction(storeName, 'readwrite')
    const store = tx.objectStore(storeName)

    store.put(tasks, storeName)

    return tx.complete
  } catch (error) {
    return error
  }
}

export default {
  checkStorage,
  saveToStorage
}
*/
