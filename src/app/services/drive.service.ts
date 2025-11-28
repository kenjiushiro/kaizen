import { HttpClient } from '@angular/common/http';
import { inject, Injectable, OnInit } from '@angular/core';
import { DriveFile, DriveResponse } from '../models/drive-file';
import { firstValueFrom, Observable, switchMap } from 'rxjs';
import { GapiService } from './gapi.service';

@Injectable({
  providedIn: 'root'
})
export class DriveService implements OnInit {
  private readonly httpClient = inject(HttpClient)
  private readonly gapiService = inject(GapiService);

  async ngOnInit() {
    console.log('drive oninit')
    await this.gapiService.ready();
  }

  createFile(filename: string) {
  }

  getFiles(filename: string): Promise<DriveFile> {
    return firstValueFrom(this.httpClient
      .get<DriveResponse>(`https://www.googleapis.com/drive/v3/files?q=name%3D'${filename}'`)
      .pipe(switchMap(x => x.files))
    );
  }
}
