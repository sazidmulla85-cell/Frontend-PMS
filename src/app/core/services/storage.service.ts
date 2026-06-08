import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly storage = sessionStorage;

  getItem<T>(key: string): T | null {
    const sessionValue = this.storage.getItem(key);

    if (sessionValue) {
      try {
        return JSON.parse(sessionValue) as T;
      } catch {
        this.storage.removeItem(key);
      }
    }

    const legacyValue = localStorage.getItem(key);

    if (!legacyValue) {
      return null;
    }

    try {
      const parsed = JSON.parse(legacyValue) as T;
      this.storage.setItem(key, JSON.stringify(parsed));
      localStorage.removeItem(key);
      return parsed;
    } catch {
      localStorage.removeItem(key);
      return null;
    }
  }

  setItem<T>(key: string, value: T): void {
    this.storage.setItem(key, JSON.stringify(value));
    localStorage.removeItem(key);
  }

  removeItem(key: string): void {
    this.storage.removeItem(key);
    localStorage.removeItem(key);
  }
}
