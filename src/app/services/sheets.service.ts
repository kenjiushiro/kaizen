import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SheetData, Spreadsheet } from '../models/sheets';

@Injectable({
  providedIn: 'root'
})
export class SheetsService {
  private readonly httpClient = inject(HttpClient)
  constructor() { }

  getSpreadsheet(spreadsheetId: string): Observable<Spreadsheet> {
    return this.httpClient.get<Spreadsheet>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`);
  }

  getSheet(spreadsheet: Spreadsheet, sheetName: string): Observable<SheetData> {
    return this.httpClient.get<SheetData>(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.spreadsheetId}/values/'${sheetName}'`);
  }
}
