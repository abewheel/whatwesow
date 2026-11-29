import { parseState, type GameState } from "../game/state";

export async function openSaveStore(namespace: string) {
  let connection: Promise<IDBDatabase> | undefined;
  function connect() {
    if (connection) return connection;
    const opening = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(`whatwesow-${namespace}`, 1);
      request.onupgradeneeded = () => request.result.createObjectStore("saves");
      request.onsuccess = () => {
        const db = request.result;
        db.onclose = () => {
          if (connection === opening) connection = undefined;
        };
        db.onversionchange = () => {
          db.close();
          if (connection === opening) connection = undefined;
        };
        resolve(db);
      };
      request.onerror = () => reject(request.error);
    }).catch((error: unknown) => {
      if (connection === opening) connection = undefined;
      throw error;
    });
    connection = opening;
    return opening;
  }

  async function transaction(mode: IDBTransactionMode) {
    const opening = connect();
    const db = await opening;
    try {
      return db.transaction("saves", mode);
    } catch (error) {
      // A suspended tab may resume with a closing connection. Opening a new
      // transaction is safe to retry here because no write was started.
      if (
        !(error instanceof DOMException) ||
        error.name !== "InvalidStateError"
      )
        throw error;
      db.close();
      if (connection === opening) connection = undefined;
      return (await connect()).transaction("saves", mode);
    }
  }

  await connect();
  async function readRaw(): Promise<unknown> {
    const tx = await transaction("readonly");
    return new Promise((resolve, reject) => {
      const request = tx.objectStore("saves").get("current");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  return {
    readRaw,
    async load(): Promise<GameState | undefined> {
      const value = await readRaw();
      return value === undefined ? undefined : parseState(value);
    },
    async save(state: GameState) {
      const valid = parseState(state);
      const tx = await transaction("readwrite");
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () =>
          reject(tx.error ?? new Error("Could not save your farm."));
        tx.onabort = () =>
          reject(tx.error ?? new Error("The save was interrupted. Try again."));
        tx.objectStore("saves").put(valid, "current");
      });
    },
  };
}
