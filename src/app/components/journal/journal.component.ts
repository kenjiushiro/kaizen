import { Component, inject, OnInit, signal } from '@angular/core';
import { SheetsService } from '../../services/sheets.service';
import { getCurrentMonthSheetName, getSheetName, ReservedSheets, reservedSheets, rowToHabitMetadata } from '../../shared/utils';
import { FieldType, HabitMetadata } from '../../models/habit-metadata';
import { Cell, Spreadsheet } from '../../models/sheets';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { GapiService } from '../../services/gapi.service';
import environment from '../../../environments/environment';

@Component({
  selector: 'app-journal',
  imports: [ButtonModule, CheckboxModule, FormsModule, SelectModule, InputNumberModule],
  providers: [],
  templateUrl: './journal.component.html',
  styleUrl: './journal.component.scss'
})
export class JournalComponent implements OnInit {
  private readonly sheetsService = inject(SheetsService);
  private readonly gapiService = inject(GapiService);
  currentSheet = '';
  month: number = 0;
  year: number = 0;

  sheets = signal<string[]>([]);
  rows = signal<string[][]>([]);
  habitMetadata = signal<HabitMetadata[]>([]);
  spreadsheet = signal<Spreadsheet | null>(null);

  async ngOnInit() {
    await this.gapiService.ready()

    await this.loadSpreadsheet();
    await this.fetchConfig();
    await this.fetchJournal(getCurrentMonthSheetName());
  }

  private async loadSpreadsheet() {
    const ss = await this.sheetsService.getSpreadsheet(environment.journal.journalSpreadsheetName);

    this.spreadsheet.set(ss);

    this.sheets.set(
      ss.sheets
        .filter(reservedSheets)
        .map(s => s.properties.title)
    );
    return ss;
  }

  async fetchJournal(month: string) {
    const ss = this.spreadsheet();
    if (!ss) return;

    this.currentSheet = month;

    const sheet = await this.sheetsService.getSheet(ss, month);

    if (month === getCurrentMonthSheetName()) {
      sheet.values = sheet.values.map(row => row.slice(0, new Date().getDate() + 1));
    }
    this.rows.set(sheet.values);
  }

  async fetchConfig() {
    const ss = this.spreadsheet();
    if (!ss) return;

    const sheet = await this.sheetsService.getSheet(ss, ReservedSheets.CONFIG);

    this.habitMetadata.set(
      sheet.values.map(rowToHabitMetadata)
    );
  }

  indexToA1(row: number, col: number): string {
    let column = "";
    col += 1;

    while (col > 0) {
      const mod = (col - 1) % 26;
      column = String.fromCharCode(65 + mod) + column;
      col = Math.floor((col - mod) / 26);
    }
    const rowNum = row + 1;
    return `${column}${rowNum}`;
  }

  toggleCheckbox(rowIdx: number, colIdx: number, value: string) {
    console.log({ value })
    const range = this.indexToA1(rowIdx, colIdx)
    this.sheetsService.writeRange(this.spreadsheet() as Spreadsheet, this.currentSheet, range, [['TRUE']])
      .then(result => console.log({ result }))
  }

  rowIs(row: string[], fieldType: FieldType) {
    return this.habitMetadata().find(h => h.name === row[0])?.fieldType === fieldType
  }

  getRowOptions(row: string[]) {
    return this.habitMetadata().find(h => h.name === row[0])?.options;
  }

  initializeMonthSheet(month: number, year: number) {
    const data = this.getMonthInitialData(month, year);
    const sheetName = getSheetName(month, year);
    const columns = this.daysInMonth(month, year) + 1;
    const rows = this.habitMetadata().length + 1;
    this.sheetsService.createSheet(this.spreadsheet() as Spreadsheet, sheetName, rows, columns)
      .then(_ =>
        this.loadSpreadsheet()
      )
      .then(_ =>
        this.sheetsService.updateRange(this.spreadsheet() as Spreadsheet, sheetName, data)
      );
  }

  daysInMonth(month: number, year: number) {
    return new Date(year, month + 1, 0).getDate();
  }

  getHabitDefaultValue(habit: HabitMetadata) {
    return habit.fieldType === 'Boolean' ? false
      : habit.fieldType === 'Number' ? '0'
        : '';
  }

  getHabitColor(habit: HabitMetadata) {
    if (habit.type === 'Positive')
      return environment.journal.backgroundColors.positive;
    if (habit.type === 'Negative')
      return environment.journal.backgroundColors.negative;
    if (habit.type === 'Control')
      return environment.journal.backgroundColors.control;
    return environment.journal.backgroundColors.header;

  }

  getMonthInitialData(month: number, year: number): Cell[] {
    const daysInMonth = this.daysInMonth(month, year);
    const dia: Cell = {
      value: 'Dia',
      row: 0,
      column: 0,
      backgroundColor: environment.journal.backgroundColors.header,
      textFormat: { bold: true, ...environment.journal.baseTextFormat }
    }

    const header = [dia, ...Array.from({ length: daysInMonth }, (_, col) => ({
      value: `${col + 1}`,
      row: 0,
      column: col + 1,
      backgroundColor: environment.journal.backgroundColors.header,
      textFormat: environment.journal.baseTextFormat
    }))];


    const table: Cell[] = [
      ...this.habitMetadata().map((habit, row) =>
        [{
          value: habit.name,
          row: row + 1,
          column: 0,
          backgroundColor: this.getHabitColor(habit),
          textFormat: { bold: true, fontFamily: 'Oswald', fontSize: 11 }
        }, ...Array.from({ length: daysInMonth }, (_, column) => ({
          value: this.getHabitDefaultValue(habit),
          row: row + 1,
          column: column + 1,
          backgroundColor: this.getHabitColor(habit),
          cellMask: habit.fieldType,
          options: habit.options,
          textFormat: { fontFamily: 'Oswald', fontSize: 11 }
        }))]
      )
    ].flat();
    return [...header, ...table];
  }

  test() {
    this.initializeMonthSheet(this.month - 1, this.year);
  }
}
