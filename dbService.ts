
import { Book, User, UserRole } from './types';

const DB_NAME = 'BRBOOks_DB';
const BOOK_STORE = 'books';
const USER_STORE = 'users';
const DB_VERSION = 2;

export class DBService {
  private static instance: IDBDatabase | null = null;

  private static async getDB(): Promise<IDBDatabase> {
    if (this.instance) return this.instance;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(BOOK_STORE)) {
          db.createObjectStore(BOOK_STORE, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(USER_STORE)) {
          const userStore = db.createObjectStore(USER_STORE, { keyPath: 'id' });
          userStore.createIndex('email', 'email', { unique: true });
        }
      };

      request.onsuccess = (event) => {
        this.instance = (event.target as IDBOpenDBRequest).result;
        resolve(this.instance);
      };

      request.onerror = (event) => {
        reject('Erro IndexedDB: ' + (event.target as IDBOpenDBRequest).error);
      };
    });
  }

  // --- MÉTODOS DE LIVROS ---
  static async saveBook(book: Book): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(BOOK_STORE, 'readwrite');
      transaction.objectStore(BOOK_STORE).put(book);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject('Erro ao salvar livro');
    });
  }

  static async getAllBooks(): Promise<Book[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const request = db.transaction(BOOK_STORE, 'readonly').objectStore(BOOK_STORE).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject('Erro ao buscar livros');
    });
  }

  static async deleteBook(id: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const request = db.transaction(BOOK_STORE, 'readwrite').objectStore(BOOK_STORE).delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject('Erro ao excluir livro');
    });
  }

  // --- MÉTODOS DE USUÁRIOS ---
  static async saveUser(user: User): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(USER_STORE, 'readwrite');
      transaction.objectStore(USER_STORE).put(user);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject('Erro ao salvar usuário');
    });
  }

  static async getAllUsers(): Promise<User[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const request = db.transaction(USER_STORE, 'readonly').objectStore(USER_STORE).getAll();
      request.onsuccess = () => resolve(request.result);
    });
  }

  static async getUserByEmail(email: string): Promise<User | null> {
    const db = await this.getDB();
    return new Promise((resolve) => {
      const index = db.transaction(USER_STORE, 'readonly').objectStore(USER_STORE).index('email');
      const request = index.get(email);
      request.onsuccess = () => resolve(request.result || null);
    });
  }
}
