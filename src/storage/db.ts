import { LabReport, ReportTemplate, StudentProfile } from '../types/report';

const DB_NAME = 'labwrite_db';
const DB_VERSION = 1;

const STORES = {
  REPORTS: 'reports',
  PROFILES: 'profiles',
  TEMPLATES: 'templates',
  TITLES: 'experiment_titles',
} as const;

export interface ExperimentTitleRecord {
  id: string;
  title: string;
  lastUsedAt: string;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this environment.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.REPORTS)) {
        db.createObjectStore(STORES.REPORTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.PROFILES)) {
        db.createObjectStore(STORES.PROFILES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.TEMPLATES)) {
        db.createObjectStore(STORES.TEMPLATES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.TITLES)) {
        db.createObjectStore(STORES.TITLES, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getAll<T>(storeName: string): Promise<T[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result as T[]);
    req.onerror = () => reject(req.error);
  });
}

async function getById<T>(storeName: string, id: string): Promise<T | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function putItem<T>(storeName: string, item: T): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.put(item);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

async function deleteItem(storeName: string, id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export const storage = {
  // Reports
  async listReports(): Promise<LabReport[]> {
    const items = await getAll<LabReport>(STORES.REPORTS);
    return items.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  },

  async getReport(id: string): Promise<LabReport | undefined> {
    return getById<LabReport>(STORES.REPORTS, id);
  },

  async saveReport(report: LabReport): Promise<void> {
    await putItem(STORES.REPORTS, {
      ...report,
      updatedAt: new Date().toISOString(),
    });
  },

  async deleteReport(id: string): Promise<void> {
    await deleteItem(STORES.REPORTS, id);
  },

  // Student Profile
  async getStudentProfile(): Promise<StudentProfile | undefined> {
    return getById<StudentProfile>(STORES.PROFILES, 'default-profile');
  },

  async saveStudentProfile(profile: Omit<StudentProfile, 'id' | 'updatedAt'>): Promise<StudentProfile> {
    const record: StudentProfile = {
      ...profile,
      id: 'default-profile',
      updatedAt: new Date().toISOString(),
    };
    await putItem(STORES.PROFILES, record);
    return record;
  },

  // Custom Templates
  async listCustomTemplates(): Promise<ReportTemplate[]> {
    const items = await getAll<ReportTemplate>(STORES.TEMPLATES);
    return items.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async saveCustomTemplate(template: ReportTemplate): Promise<void> {
    await putItem(STORES.TEMPLATES, template);
  },

  async deleteCustomTemplate(id: string): Promise<void> {
    await deleteItem(STORES.TEMPLATES, id);
  },

  // Experiment Title Library
  async listExperimentTitles(): Promise<ExperimentTitleRecord[]> {
    const items = await getAll<ExperimentTitleRecord>(STORES.TITLES);
    return items.sort(
      (a, b) => new Date(b.lastUsedAt).getTime() - new Date(a.lastUsedAt).getTime()
    );
  },

  async rememberExperimentTitle(title: string): Promise<void> {
    const trimmed = title.trim();
    if (!trimmed) return;
    const id = trimmed.toLowerCase().replace(/\s+/g, '-');
    await putItem<ExperimentTitleRecord>(STORES.TITLES, {
      id,
      title: trimmed,
      lastUsedAt: new Date().toISOString(),
    });
  },

  // Export / Import JSON
  exportReportJson(report: LabReport): string {
    return JSON.stringify(
      {
        app: 'LabWrite',
        version: 1,
        exportedAt: new Date().toISOString(),
        report,
      },
      null,
      2
    );
  },

  parseImportedReportJson(raw: string): LabReport {
    const parsed = JSON.parse(raw);
    const candidate: LabReport = parsed.report ?? parsed;
    if (
      !candidate ||
      typeof candidate.experimentTitle !== 'string' ||
      !Array.isArray(candidate.sections) ||
      !candidate.studentInfo
    ) {
      throw new Error('Invalid LabWrite report JSON file.');
    }
    return {
      ...candidate,
      id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      updatedAt: new Date().toISOString(),
    };
  },
};
