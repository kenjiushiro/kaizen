import { inject, Injectable, OnInit } from '@angular/core';
import { DriveFile } from '../models/drive-file';
import { GapiService } from './gapi.service';

@Injectable({
  providedIn: 'root'
})
export class DriveService implements OnInit {
  private readonly gapiService = inject(GapiService);

  async ngOnInit() {
    await this.gapiService.ready();
  }

  async createFile(filename: string, mimeType: string) {
    return await this.gapiService.drive()
      .then(drive =>
        drive.files.create({
          resource: {
            name: filename,
            mimeType: mimeType
          }
        })
      )
  }

  async getFiles(filename: string): Promise<DriveFile> {
    return await this.gapiService.drive()
      .then(drive =>
        drive.files.list({
          q: `name='${filename}'`
        }))
      .then((response: any) => response.result.files[0])
  }
}
