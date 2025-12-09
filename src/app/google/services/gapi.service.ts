import { Injectable } from '@angular/core';

declare var gapi: any;

@Injectable({ providedIn: 'root' })
export class GapiService {
  private initialized = false;
  private initPromise: Promise<void> | null = null;

  init(token: string): Promise<void> {
    if (this.initialized) return this.initPromise!;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise((resolve, reject) => {
      gapi.load('client', async () => {
        try {
          const SHEETS_DOC = 'https://sheets.googleapis.com/$discovery/rest?version=v4';
          const DRIVE_DOC = 'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest';

          await gapi.client.init({
            discoveryDocs: [SHEETS_DOC, DRIVE_DOC],
          });

          if (token)
            gapi.client.setToken({ access_token: token });

          this.initialized = true;
          resolve();
        } catch (err) {
          reject(err);
        }
      });
    });

    return this.initPromise;
  }

  ready(): Promise<void> {
    return this.initPromise ?? Promise.reject('Gapi not initialized');
  }

  async sheets() {
    await this.initPromise;
    return gapi.client.sheets;
  }

  async drive() {
    await this.initPromise;
    return gapi.client.drive;
  }
}
