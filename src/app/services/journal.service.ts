import { inject, Injectable, signal } from '@angular/core';
import { SheetsService } from '../google/services/sheets.service';
import environment from '../../environments/environment';
import { getSheetName } from '../shared/utils';
import { Cell, Spreadsheet } from '../google/models/sheets';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class JournalService {
  private readonly sheetsService = inject(SheetsService);
  private readonly configService = inject(ConfigService);

  private readonly journalSpreadsheet = signal<Spreadsheet | null>(null);

  constructor() { }

  private async loadSpreadsheet() {
    return await this.sheetsService
      .getSpreadsheet(environment.journal.journalSpreadsheetName)
      .then(journalSpreadsheet => {
        this.journalSpreadsheet.set(journalSpreadsheet);
        return journalSpreadsheet;
      });
  }

  public async getSpreadsheet(forceRefresh: boolean = false) {
    if (!this.journalSpreadsheet() || forceRefresh) {
      await this.loadSpreadsheet()
    }
    return this.journalSpreadsheet()
  }

  daysInMonth(month: number, year: number) {
    return new Date(year, month, 0).getDate();
  }

  async getMonthInitialData(month: number, year: number): Promise<Cell[]> {
    const daysInMonth = this.daysInMonth(month, year);
    const dia: Cell = {
      value: 'Dia',
      row: 0,
      column: 0,
      backgroundColor: this.configService.getHabitColor(undefined, true),
      textFormat: { bold: true, ...environment.journal.baseTextFormat }
    }

    const header = [dia, ...Array.from({ length: daysInMonth }, (_, col) => ({
      value: `${col + 1}`,
      row: 0,
      column: col + 1,
      backgroundColor: this.configService.getHabitColor(undefined),
      textFormat: environment.journal.baseTextFormat
    }))];

    const habits = await this.configService.habits();

    const table: Cell[] = [
      ...habits.map((habit, row) =>
        [{
          value: habit.name,
          row: row + 1,
          column: 0,
          backgroundColor: this.configService.getHabitColor(habit, true),
          textFormat: { bold: true, fontFamily: 'Oswald', fontSize: 11 }
        }, ...Array.from({ length: daysInMonth }, (_, column) => ({
          value: this.configService.getHabitDefaultValue(habit),
          row: row + 1,
          column: column + 1,
          backgroundColor: this.configService.getHabitColor(habit),
          cellMask: habit.fieldType,
          options: habit.options,
          textFormat: { fontFamily: 'Oswald', fontSize: 11 }
        }))]
      )
    ].flat();
    return [...header, ...table];
  }

  async initializeMonthSheet(month: number, year: number) {
    const spreadsheet = this.journalSpreadsheet()
    if (!spreadsheet) {
      return;
    }
    const data = await this.getMonthInitialData(month, year);
    const sheetName = getSheetName(month, year);
    const columns = this.daysInMonth(month, year) + 1;
    const rows = (await this.configService.habits(true)).length + 1;
    console.log('Creating journal sheet')
    console.log({ data })
    console.log({ sheetName })
    console.log({ columns })
    console.log({ rows })
    this.sheetsService.createSheet(spreadsheet, sheetName, rows, columns)
      .then(_ =>
        this.getSpreadsheet(true)
      )
      .then(_ =>
        this.sheetsService.addSheetMetadata(spreadsheet, sheetName, [{
          metadataKey: 'month',
          metadataValue: '' + month,
        }, {
          metadataKey: 'year',
          metadataValue: '' + year
        }])
      )
      .then(_ =>
        this.sheetsService.updateRange(spreadsheet, sheetName, data)
      );
  }
}
