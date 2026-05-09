import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../../data');
const DB_FILE = path.join(DATA_DIR, 'history.json');

export class JsonDB {
  constructor() {
    this.data = { history: [] };
  }

  /**
   * Initializes the database. Creates the directory or file if it doesn't exist.
   */
  async init() {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      try {
        const fileContent = await fs.readFile(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
      } catch (err) {
        if (err.code === 'ENOENT') {
          // File doesn't exist, create it with initial data
          await this.save();
        } else {
          throw err;
        }
      }
    } catch (error) {
      console.error('Database initialization error:', error);
    }
  }

  /**
   * Writes data to the file
   */
  async save() {
    try {
      await fs.writeFile(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Failed to save to database:', error);
    }
  }

  /**
   * Adds a new statistic record. Keeps only the last 100 records to prevent infinite growth.
   * @param {Object} record
   */
  async addRecord(record) {
    this.data.history.push({
      timestamp: new Date().toISOString(),
      ...record
    });

    // Keep only the last 100 entries to prevent infinite growth
    if (this.data.history.length > 100) {
      this.data.history.shift();
    }

    await this.save();
  }

  getHistory() {
    return this.data.history;
  }
}

export const db = new JsonDB();
