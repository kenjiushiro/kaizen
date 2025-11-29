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
import { JournalService } from '../../services/journal.service';
import { ConfigService } from '../../services/config.service';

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

  currentSheet = '';
  month: number = 0;
  year: number = 0;

  sheets = signal<string[]>([]);
  rows = signal<string[][]>([]);
  spreadsheet = signal<Spreadsheet | null>(null);

  async ngOnInit() {
    await this.gapiService.ready();

    this.journalService.loadSpreadsheet().then(ss => {
      this.spreadsheet.set(ss);
      this.sheets.set(
        ss.sheets
          .filter(reservedSheets)
          .map(s => s.properties.title)
      );
    })

    await this.fetchJournal(getCurrentMonthSheetName());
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

  async test() {
    await this.journalService.initializeMonthSheet(this.month - 1, this.year);
  }
}
