import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { DriveFile, DriveResponse } from '../models/drive-file';
import { firstValueFrom, Observable, switchMap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DriveService {
  private readonly httpClient = inject(HttpClient)
  constructor() {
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
