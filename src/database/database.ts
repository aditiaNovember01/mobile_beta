import SQLite, {SQLiteDatabase} from 'react-native-sqlite-storage';

// Enable promise mode
SQLite.enablePromise(true);

const database_name = 'KeuanganDB.db';
const database_version = '1.0';
const database_displayname = 'Keuangan Database';
const database_size = 200000;

export class DatabaseService {
  private db: SQLiteDatabase | null = null;

  async initDB(): Promise<SQLiteDatabase> {
    try {
      this.db = await SQLite.openDatabase({
        name: database_name,
        location: 'default',
      });

      await this.createTables();
      return this.db;
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const kasTableQuery = `
      CREATE TABLE IF NOT EXISTS kas (
        id2220026 INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id2220026 INTEGER NOT NULL,
        tanggal2220026 TEXT NOT NULL,
        uang2220026 REAL NOT NULL,
        keterangan2220026 TEXT NOT NULL,
        gambar2220026 TEXT,
        status2220026 TEXT NOT NULL CHECK(status2220026 IN ('masuk', 'keluar'))
      );
    `;

    const usersTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id2220026 INTEGER PRIMARY KEY AUTOINCREMENT,
        username2220026 TEXT NOT NULL UNIQUE,
        email2220026 TEXT NOT NULL UNIQUE,
        password2220026 TEXT NOT NULL,
        nama2220026 TEXT NOT NULL
      );
    `;

    try {
      await this.db.executeSql(usersTableQuery);
      await this.db.executeSql(kasTableQuery);
      
      // Migration: Add user_id2220026 column if it doesn't exist
      try {
        const tableInfo = await this.db.executeSql(`PRAGMA table_info(kas);`);
        const columns = tableInfo[0].rows;
        let hasUserId = false;
        
        for (let i = 0; i < columns.length; i++) {
          const col = columns.item(i);
          if (col.name === 'user_id2220026') {
            hasUserId = true;
            break;
          }
        }
        
        if (!hasUserId) {
          await this.db.executeSql(`
            ALTER TABLE kas ADD COLUMN user_id2220026 INTEGER;
          `);
          // Delete existing records without user_id (they're not valid anymore)
          await this.db.executeSql(`
            DELETE FROM kas WHERE user_id2220026 IS NULL;
          `);
          console.log('Migration: Added user_id2220026 column and cleaned up old data');
        }
      } catch (migrationError) {
        // Table might not exist yet, which is fine
        console.log('Migration check completed');
      }
      
      console.log('Tables created successfully');
    } catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
  }

  async getDB(): Promise<SQLiteDatabase> {
    if (!this.db) {
      return await this.initDB();
    }
    return this.db;
  }

  async addTransaction(transaction: {
    user_id2220026: number;
    tanggal2220026: string;
    uang2220026: number;
    keterangan2220026: string;
    gambar2220026: string | null;
    status2220026: 'masuk' | 'keluar';
  }): Promise<number> {
    const db = await this.getDB();
    const query = `
      INSERT INTO kas (user_id2220026, tanggal2220026, uang2220026, keterangan2220026, gambar2220026, status2220026)
      VALUES (?, ?, ?, ?, ?, ?);
    `;

    try {
      const result = await db.executeSql(query, [
        transaction.user_id2220026,
        transaction.tanggal2220026,
        transaction.uang2220026,
        transaction.keterangan2220026,
        transaction.gambar2220026 || null,
        transaction.status2220026,
      ]);

      const insertId = result[0].insertId;
      return insertId;
    } catch (error) {
      console.error('Error adding transaction:', error);
      throw error;
    }
  }

  async getAllTransactions(userId: number): Promise<any[]> {
    const db = await this.getDB();
    const query = `SELECT * FROM kas WHERE user_id2220026 = ? ORDER BY tanggal2220026 DESC, id2220026 DESC;`;

    try {
      const results = await db.executeSql(query, [userId]);
      const rows = results[0].rows;
      const transactions = [];

      for (let i = 0; i < rows.length; i++) {
        transactions.push(rows.item(i));
      }

      return transactions;
    } catch (error) {
      console.error('Error getting transactions:', error);
      throw error;
    }
  }

  async getTransactionById(id: number, userId: number): Promise<any | null> {
    const db = await this.getDB();
    const query = `SELECT * FROM kas WHERE id2220026 = ? AND user_id2220026 = ?;`;

    try {
      const results = await db.executeSql(query, [id, userId]);
      if (results[0].rows.length > 0) {
        return results[0].rows.item(0);
      }
      return null;
    } catch (error) {
      console.error('Error getting transaction:', error);
      throw error;
    }
  }

  async updateTransaction(
    id: number,
    userId: number,
    transaction: {
      tanggal2220026: string;
      uang2220026: number;
      keterangan2220026: string;
      gambar2220026: string | null;
      status2220026: 'masuk' | 'keluar';
    }
  ): Promise<void> {
    const db = await this.getDB();
    const query = `
      UPDATE kas 
      SET tanggal2220026 = ?, uang2220026 = ?, keterangan2220026 = ?, gambar2220026 = ?, status2220026 = ?
      WHERE id2220026 = ? AND user_id2220026 = ?;
    `;

    try {
      await db.executeSql(query, [
        transaction.tanggal2220026,
        transaction.uang2220026,
        transaction.keterangan2220026,
        transaction.gambar2220026 || null,
        transaction.status2220026,
        id,
        userId,
      ]);
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  }

  async deleteTransaction(id: number, userId: number): Promise<void> {
    const db = await this.getDB();
    const query = `DELETE FROM kas WHERE id2220026 = ? AND user_id2220026 = ?;`;

    try {
      await db.executeSql(query, [id, userId]);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  async getBalance(userId: number): Promise<number> {
    const db = await this.getDB();
    const query = `
      SELECT 
        SUM(CASE WHEN status2220026 = 'masuk' THEN uang2220026 ELSE 0 END) as total_masuk,
        SUM(CASE WHEN status2220026 = 'keluar' THEN uang2220026 ELSE 0 END) as total_keluar
      FROM kas
      WHERE user_id2220026 = ?;
    `;

    try {
      const results = await db.executeSql(query, [userId]);
      const row = results[0].rows.item(0);
      const totalMasuk = row.total_masuk || 0;
      const totalKeluar = row.total_keluar || 0;
      return totalMasuk - totalKeluar;
    } catch (error) {
      console.error('Error getting balance:', error);
      throw error;
    }
  }

  async getBalanceDetails(userId: number): Promise<{
    totalMasuk: number;
    totalKeluar: number;
    saldo: number;
  }> {
    const db = await this.getDB();
    const query = `
      SELECT 
        COALESCE(SUM(CASE WHEN status2220026 = 'masuk' THEN uang2220026 ELSE 0 END), 0) as total_masuk,
        COALESCE(SUM(CASE WHEN status2220026 = 'keluar' THEN uang2220026 ELSE 0 END), 0) as total_keluar
      FROM kas
      WHERE user_id2220026 = ?;
    `;

    try {
      const results = await db.executeSql(query, [userId]);
      const row = results[0].rows.item(0);
      const totalMasuk = row.total_masuk || 0;
      const totalKeluar = row.total_keluar || 0;
      const saldo = totalMasuk - totalKeluar;
      
      return {
        totalMasuk,
        totalKeluar,
        saldo,
      };
    } catch (error) {
      console.error('Error getting balance details:', error);
      throw error;
    }
  }

  // User methods
  async registerUser(user: {
    username2220026: string;
    email2220026: string;
    password2220026: string;
    nama2220026: string;
  }): Promise<number> {
    const db = await this.getDB();
    const query = `
      INSERT INTO users (username2220026, email2220026, password2220026, nama2220026)
      VALUES (?, ?, ?, ?);
    `;

    try {
      const result = await db.executeSql(query, [
        user.username2220026,
        user.email2220026,
        user.password2220026,
        user.nama2220026,
      ]);

      return result[0].insertId;
    } catch (error) {
      console.error('Error registering user:', error);
      throw error;
    }
  }

  async getUserByUsername(username: string): Promise<any | null> {
    const db = await this.getDB();
    const query = `SELECT * FROM users WHERE username2220026 = ?;`;

    try {
      const results = await db.executeSql(query, [username]);
      if (results[0].rows.length > 0) {
        return results[0].rows.item(0);
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<any | null> {
    const db = await this.getDB();
    const query = `SELECT * FROM users WHERE email2220026 = ?;`;

    try {
      const results = await db.executeSql(query, [email]);
      if (results[0].rows.length > 0) {
        return results[0].rows.item(0);
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  }

  async getUserById(id: number): Promise<any | null> {
    const db = await this.getDB();
    const query = `SELECT id2220026, username2220026, email2220026, nama2220026 FROM users WHERE id2220026 = ?;`;

    try {
      const results = await db.executeSql(query, [id]);
      if (results[0].rows.length > 0) {
        return results[0].rows.item(0);
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      throw error;
    }
  }
}

export const databaseService = new DatabaseService();

