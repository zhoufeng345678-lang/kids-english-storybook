import { type Level } from '@/lib/story';

export const LEVEL_OPTIONS: readonly { value: Level; label: string }[] = [
  { value: 'primary-low', label: '小学低段' },
  { value: 'primary-mid', label: '小学中段' },
  { value: 'primary-high', label: '小学高段' },
];
