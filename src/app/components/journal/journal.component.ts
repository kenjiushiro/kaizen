import { Component, inject, OnInit, signal } from '@angular/core';
import { SheetsService } from '../../services/sheets.service';
import { getCurrentMonthSheetName, getSheetName, indexToA1, ReservedSheets, reservedSheets, rowToHabitMetadata } from '../../shared/utils';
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


  toggleCheckbox(rowIdx: number, colIdx: number, value: string) {
    const range = indexToA1(rowIdx, colIdx)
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

  getHabitColor(habit?: HabitMetadata, accent: boolean = false) {
    let color;
    switch (habit?.type) {
      case 'Positive':
        color = environment.journal.backgroundColors.positive;
        break;
      case 'Negative':
        color = environment.journal.backgroundColors.negative;
        break;
      case 'Control':
        color = environment.journal.backgroundColors.control;
        break;
      default:
        color = environment.journal.backgroundColors.header;
        break;
    }
    if (accent) {
      return {
        red: color.red - 0.1,
        green: color.green - 0.1,
        blue: color.blue - 0.1,
      }
    }
    return color;
  }

  getMonthInitialData(month: number, year: number): Cell[] {
    const daysInMonth = this.daysInMonth(month, year);
    const dia: Cell = {
      value: 'Dia',
      row: 0,
      column: 0,
      backgroundColor: this.getHabitColor(undefined, true),
      textFormat: { bold: true, ...environment.journal.baseTextFormat }
    }

    const header = [dia, ...Array.from({ length: daysInMonth }, (_, col) => ({
      value: `${col + 1}`,
      row: 0,
      column: col + 1,
      backgroundColor: this.getHabitColor(undefined),
      textFormat: environment.journal.baseTextFormat
    }))];


    const table: Cell[] = [
      ...this.habitMetadata().map((habit, row) =>
        [{
          value: habit.name,
          row: row + 1,
          column: 0,
          backgroundColor: this.getHabitColor(habit, true),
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
