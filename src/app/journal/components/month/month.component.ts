import { Component, inject, input, OnInit, signal } from '@angular/core';
import { indexToA1 } from '../../../shared/utils';
import { JournalService } from '../../services/journal.service';
import { ConfigService } from '../../services/config.service';
import { SheetsService } from '../../../google/services/sheets.service';
import { GapiService } from '../../../google/services/gapi.service';
import { ActivatedRoute } from '@angular/router';
import { Spreadsheet } from '../../../google/models/sheets';
import { FieldType, HabitMetadata } from '../../models/habit-metadata';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
  selector: 'app-month',
  imports: [ButtonModule, CheckboxModule, FormsModule, SelectModule, InputNumberModule, MonthComponent],
  templateUrl: './month.component.html',
  styleUrl: './month.component.scss'
})
export class MonthComponent implements OnInit {
  readonly configService = inject(ConfigService);
  private readonly gapiService = inject(GapiService);
  private readonly sheetsService = inject(SheetsService);

  async ngOnInit() {
    await this.gapiService.ready();
    this.habits.set(await this.configService.habits());
  }

  rows = input<string[][]>([]);
  currentSheet = '';

  spreadsheet = signal<Spreadsheet | null>(null);
  habits = signal<HabitMetadata[]>([]);

  toggleCheckbox(rowIdx: number, colIdx: number, value: string) {
    const range = indexToA1(rowIdx, colIdx)
    this.sheetsService.writeRange(this.spreadsheet() as Spreadsheet, this.currentSheet, range, [['TRUE']])
      .then(result => console.log({ result }))
  }

  public rowIs(row: string[], fieldType: FieldType) {
    return this.habits().find(h => h.name === row[0])?.fieldType === fieldType
  }

  public getRowOptions(row: string[]) {
    return this.habits().find(h => h.name === row[0])?.options;
  }
}
