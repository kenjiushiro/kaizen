import { AfterContentInit, AfterViewInit, Component, inject, OnInit, signal } from '@angular/core';
import { DriveService } from '../../services/drive.service';
import { SheetsService } from '../../services/sheets.service';
import { getCurrentMonthSheetName, getSheetName, ReservedSheets, reservedSheets, rowToHabitMetadata } from '../../shared/utils';
import { FieldType, HabitMetadata } from '../../models/habit-metadata';
import { Spreadsheet } from '../../models/sheets';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { GapiService } from '../../services/gapi.service';

declare var gapi: any;

@Component({
  selector: 'app-journal',
  imports: [ButtonModule, CheckboxModule, FormsModule, SelectModule],
  providers: [],
  templateUrl: './journal.component.html',
  styleUrl: './journal.component.scss'
})
export class JournalComponent implements OnInit {
  private readonly driveService = inject(DriveService);
  private readonly sheetsService = inject(SheetsService);
  private readonly gapiService = inject(GapiService);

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
    const file = await this.driveService.getFiles('Bullet Journal');
    const ss = await this.sheetsService.getSpreadsheet(file.id);

    this.spreadsheet.set(ss);

    this.sheets.set(
      ss.sheets
        .filter(reservedSheets)
        .map(s => s.properties.title)
    );
  }

  async fetchJournal(month: string) {
    const ss = this.spreadsheet();
    if (!ss) return;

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
    console.log(rowIdx, colIdx, value)
  }

  rowIs(row: string[], fieldType: FieldType) {
    return this.habitMetadata().find(h => h.name === row[0])?.fieldType === fieldType
  }

  getRowOptions(row: string[]) {
    return this.habitMetadata().find(h => h.name === row[0])?.options;
  }

  createMonthJournalSheet(month: number, year: number) {
    this.sheetsService.createSheet(this.spreadsheet() as Spreadsheet, getSheetName(month, year))
      .then(sheet => {
        const data = this.initializeMonthJournalData(month, year);
        this.sheetsService.writeRange(this.spreadsheet() as Spreadsheet, sheet.properties.title, 'A1:B1', data)
      });
  }

  daysInMonth(month: number, year: number) {
    return new Date(year, month, 0).getDate();
  }

  getHabitDefaultValue(habit: HabitMetadata) {
    return habit.fieldType === 'Boolean' ? 'FALSE'
      : habit.fieldType === 'Number' ? '0'
        : '';
  }

  initializeMonthJournalData(month: number, year: number) {
    const length = this.daysInMonth(month, year);
    return [
      ['Dia', ...Array.from({ length: length }, (_, i) => `${i + 1}`)],
      ...this.habitMetadata().map(habit =>
        [habit.name, ...Array.from({ length: length }, (_, i) => this.getHabitDefaultValue(habit))]
      )
    ];
  }

  test() {
    // this.sheetsService.writeRange(this.spreadsheet() as Spreadsheet, 'Somename', 'A1', [['' + this.a++]])
    this.sheetsService.createSheet(this.spreadsheet() as Spreadsheet, 'Somename3')
    // this.createMonthJournalSheet(0, 2025)
    // const data = this.initializeMonthJournalData(11, 2025);
    // this.sheetsService.writeRange(this.spreadsheet() as Spreadsheet, 'Somename', 'A1', data)
  }
}
