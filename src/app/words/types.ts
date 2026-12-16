export interface WordCardDto {
  id: string;
  word: string;
  translation: string | null;
  phonetic: string | null;
  example: string | null;
  group: string | null;
}
