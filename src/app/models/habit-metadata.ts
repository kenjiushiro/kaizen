export type HabitType = 'Positive' | 'Negative' | 'Control';
export type FieldType = 'String' | 'Number' | 'Boolean' | string[];

export interface HabitMetadata {
  name: string;
  type: HabitType;
  fieldType: FieldType;
}
