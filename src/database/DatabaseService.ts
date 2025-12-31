import { Capacitor } from '@capacitor/core';
import { Transaction, Balance } from '../types';

const DB_NAME = 'gastos_db';

class DatabaseService {
  private platform: string;
  private initialized: boolean = false;
  
  // Para móvil (Android/iOS)
  private sqlite: any = null;
  private db: any = null;
  
  // Para web (sql.js)
  private webDb: any = null;

  constructor() {
    this.platform = Capacitor.getPlatform();
  }

  async init(): Promise<void> {
    if (this.initialized) return;

    try {
      console.log(`🔧 Inicializando DB en: ${this.platform}`);

      if (this.platform === 'web') {
        await this.initWebDatabase();
      } else {
        await this.initNativeDatabase();
      }

      await this.createTables();
      this.initialized = true;
      console.log('✅ DatabaseService listo');

    } catch (error) {
      console.error('❌ Error inicializando DB:', error);
      throw error;
    }
  }

  // ============ WEB con sql.js ============
  private async initWebDatabase(): Promise<void> {
    // Cargar sql.js desde CDN
    if (!(window as any).initSqlJs) {
      await this.loadScript('https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/sql-wasm.js');
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    const SQL = await (window as any).initSqlJs({
      locateFile: (file: string) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
    });

    // Intentar cargar DB existente de localStorage
    const savedDb = localStorage.getItem(DB_NAME);
    if (savedDb) {
      try {
        const uint8Array = new Uint8Array(JSON.parse(savedDb));
        this.webDb = new SQL.Database(uint8Array);
        console.log('✅ DB web cargada desde localStorage');
      } catch (e) {
        this.webDb = new SQL.Database();
        console.log('✅ Nueva DB web creada');
      }
    } else {
      this.webDb = new SQL.Database();
      console.log('✅ Nueva DB web creada');
    }
  }

  private loadScript(src: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve();
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  private saveWebDatabase(): void {
    if (this.webDb && this.platform === 'web') {
      try {
        const data = this.webDb.export();
        const arr = Array.from(data);
        localStorage.setItem(DB_NAME, JSON.stringify(arr));
      } catch (e) {
        console.error('Error guardando DB:', e);
      }
    }
  }

  // ============ NATIVO con Capacitor SQLite ============
  private async initNativeDatabase(): Promise<void> {
    const { CapacitorSQLite, SQLiteConnection } = await import('@capacitor-community/sqlite');
    
    this.sqlite = new SQLiteConnection(CapacitorSQLite);

    const retCC = (await this.sqlite.checkConnectionsConsistency()).result;
    const isConn = (await this.sqlite.isConnection(DB_NAME, false)).result;

    if (retCC && isConn) {
      this.db = await this.sqlite.retrieveConnection(DB_NAME, false);
    } else {
      this.db = await this.sqlite.createConnection(
        DB_NAME,
        false,
        'no-encryption',
        1,
        false
      );
    }

    await this.db.open();
    console.log('✅ DB nativa abierta');
  }

  // ============ CREAR TABLAS ============
  private async createTables(): Promise<void> {
    const query = `
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        description TEXT,
        date TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `;

    if (this.platform === 'web') {
      this.webDb?.run(query);
      this.saveWebDatabase();
    } else {
      await this.db?.execute(query);
    }
  }

  // ============ CRUD ============
  async addTransaction(transaction: Transaction): Promise<number> {
    const query = `
      INSERT INTO transactions (type, amount, category, description, date)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const params = [
      transaction.type,
      transaction.amount,
      transaction.category,
      transaction.description || '',
      transaction.date
    ];

    if (this.platform === 'web') {
      this.webDb?.run(query, params);
      this.saveWebDatabase();
      const result = this.webDb?.exec('SELECT last_insert_rowid() as id');
      return result?.[0]?.values?.[0]?.[0] || 0;
    } else {
      const result = await this.db?.run(query, params);
      return result?.changes?.lastId || 0;
    }
  }

  async updateTransaction(transaction: Transaction): Promise<void> {
    const query = `
      UPDATE transactions 
      SET type = ?, amount = ?, category = ?, description = ?, date = ?
      WHERE id = ?
    `;
    
    const params = [
      transaction.type,
      transaction.amount,
      transaction.category,
      transaction.description || '',
      transaction.date,
      transaction.id
    ];

    if (this.platform === 'web') {
      this.webDb?.run(query, params);
      this.saveWebDatabase();
    } else {
      await this.db?.run(query, params);
    }
  }

  async deleteTransaction(id: number): Promise<void> {
    if (this.platform === 'web') {
      this.webDb?.run('DELETE FROM transactions WHERE id = ?', [id]);
      this.saveWebDatabase();
    } else {
      await this.db?.run('DELETE FROM transactions WHERE id = ?', [id]);
    }
  }

  async getTransactions(): Promise<Transaction[]> {
    const query = 'SELECT * FROM transactions ORDER BY date DESC, id DESC';
    
    if (this.platform === 'web') {
      return this.webExec(query);
    } else {
      const result = await this.db?.query(query);
      return result?.values || [];
    }
  }

  async getTransactionById(id: number): Promise<Transaction | null> {
    const query = `SELECT * FROM transactions WHERE id = ${id}`;
    
    if (this.platform === 'web') {
      const results = this.webExec(query);
      return results[0] || null;
    } else {
      const result = await this.db?.query('SELECT * FROM transactions WHERE id = ?', [id]);
      return result?.values?.[0] || null;
    }
  }

  async getTransactionsByDateRange(startDate: string, endDate: string): Promise<Transaction[]> {
    if (this.platform === 'web') {
      const query = `SELECT * FROM transactions WHERE date BETWEEN '${startDate}' AND '${endDate}' ORDER BY date DESC, id DESC`;
      return this.webExec(query);
    } else {
      const result = await this.db?.query(
        `SELECT * FROM transactions WHERE date BETWEEN ? AND ? ORDER BY date DESC, id DESC`,
        [startDate, endDate]
      );
      return result?.values || [];
    }
  }

  async getBalance(): Promise<Balance> {
    if (this.platform === 'web') {
      const incomeResult = this.webExec(`SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'income'`);
      const expenseResult = this.webExec(`SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'expense'`);
      
      return {
        income: Number(incomeResult[0]?.total) || 0,
        expense: Number(expenseResult[0]?.total) || 0
      };
    } else {
      const incomeResult = await this.db?.query(`SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'income'`);
      const expenseResult = await this.db?.query(`SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE type = 'expense'`);

      return {
        income: incomeResult?.values?.[0]?.total || 0,
        expense: expenseResult?.values?.[0]?.total || 0
      };
    }
  }

  async getExpensesByCategory(): Promise<{ category: string; total: number }[]> {
    const query = `SELECT category, SUM(amount) as total FROM transactions WHERE type = 'expense' GROUP BY category ORDER BY total DESC`;
    
    if (this.platform === 'web') {
      return this.webExec(query);
    } else {
      const result = await this.db?.query(query);
      return result?.values || [];
    }
  }

  async getMonthlyTotals(year: number): Promise<{ month: number; income: number; expense: number }[]> {
    const query = `
      SELECT 
        CAST(strftime('%m', date) AS INTEGER) as month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
      FROM transactions 
      WHERE strftime('%Y', date) = '${year}'
      GROUP BY month
      ORDER BY month
    `;
    
    if (this.platform === 'web') {
      return this.webExec(query);
    } else {
      const result = await this.db?.query(
        query.replace(`'${year}'`, '?'),
        [year.toString()]
      );
      return result?.values || [];
    }
  }

  // Helper para web
  private webExec(query: string): any[] {
    if (!this.webDb) return [];
    
    try {
      const result = this.webDb.exec(query);
      if (!result || !result[0]) return [];
      
      const columns = result[0].columns;
      return result[0].values.map((row: any[]) => {
        const obj: any = {};
        columns.forEach((col: string, i: number) => {
          obj[col] = row[i];
        });
        return obj;
      });
    } catch (e) {
      console.error('Error en query:', e);
      return [];
    }
  }
}

export const databaseService = new DatabaseService();