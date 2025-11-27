export type HabitType = 'Positive' | 'Negative' | 'Control';
export type FieldType = 'String' | 'Number' | 'Boolean' | 'Select';

export interface HabitMetadata {
  name: string;
  type: HabitType;
  fieldType: FieldType;
  options?: string[];
}
