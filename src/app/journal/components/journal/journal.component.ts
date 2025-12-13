import { Component, inject, OnInit, signal } from '@angular/core';
import { SheetsService } from '../../../google/services/sheets.service';
import { getCurrentMonthSheetName, getSheetName, indexToA1, reservedSheets } from '../../../shared/utils';
import { Spreadsheet } from '../../../google/models/sheets';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { GapiService } from '../../../google/services/gapi.service';
import { ActivatedRoute } from '@angular/router';
import { JournalService } from '../../services/journal.service';
import { ConfigService } from '../../services/config.service';
import { FieldType, HabitMetadata } from '../../models/habit-metadata';

@Component({
  selector: 'app-journal',
  imports: [ButtonModule, CheckboxModule, FormsModule, SelectModule, InputNumberModule],
  providers: [],
  templateUrl: './journal.component.html',
  styleUrl: './journal.component.scss'
})
export class JournalComponent implements OnInit {
  private readonly journalService = inject(JournalService);
  readonly configService = inject(ConfigService);
  private readonly sheetsService = inject(SheetsService);
  private readonly gapiService = inject(GapiService);
  private readonly route = inject(ActivatedRoute);

  month: number = parseInt(this.route.snapshot.paramMap.get('month')!);
  year: number = parseInt(this.route.snapshot.paramMap.get('year')!);

  currentSheet = '';

  rows = signal<string[][]>([]);
  spreadsheet = signal<Spreadsheet | null>(null);
  habits = signal<HabitMetadata[]>([]);

  async ngOnInit() {
    await this.gapiService.ready();

    this.journalService.getSpreadsheet()
      .then(ss => this.spreadsheet.set(ss)
      ).then(_ => this.fetchJournal(getCurrentMonthSheetName()));

    this.route.params.subscribe(params => {
      const year = params['year'];
      const month = params['month'];
      if (year && month) {
        this.fetchJournal(getSheetName(month, year));
      }
    })
    this.habits.set(await this.configService.habits());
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

  toggleCheckbox(rowIdx: number, colIdx: number, value: string) {
    const range = indexToA1(rowIdx, colIdx)
    this.sheetsService.writeRange(this.spreadsheet() as Spreadsheet, this.currentSheet, range, [['TRUE']])
      .then(result => console.log({ result }))
  }

  async createSheet() {
    this.journalService.initializeMonthSheet(this.month, this.year);
  }

  public rowIs(row: string[], fieldType: FieldType) {
    return this.habits().find(h => h.name === row[0])?.fieldType === fieldType
  }

  public getRowOptions(row: string[]) {
    return this.habits().find(h => h.name === row[0])?.options;
  }
}
