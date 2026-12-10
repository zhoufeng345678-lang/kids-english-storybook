import { z } from 'zod';

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, '用户名至少 3 个字符')
    .max(30, '用户名最多 30 个字符')
    .regex(/^[a-zA-Z0-9_一-龥]+$/, '用户名只能包含字母、数字、下划线或中文'),
  password: z.string().min(6, '密码至少 6 个字符').max(100, '密码最多 100 个字符'),
});

export const loginSchema = z.object({
  username: z.string().trim().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
});

export const wordSchema = z.object({
  word: z.string().trim().min(1, '单词不能为空').max(50, '单词最多 50 个字符'),
  translation: z.string().trim().max(100).optional(),
  phonetic: z.string().trim().max(50).optional(),
  example: z.string().trim().max(200).optional(),
  group: z.string().trim().max(50).optional(),
});

export const generateStorySchema = z.object({
  wordIds: z.array(z.string().min(1)).min(3, '至少选择 3 个单词').max(5, '最多选择 5 个单词'),
  level: z.enum(['primary-low', 'primary-mid', 'primary-high']),
  pageCount: z.number().int().min(5, '页数最少 5 页').max(10, '页数最多 10 页'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type WordInput = z.infer<typeof wordSchema>;
export type GenerateStoryInput = z.infer<typeof generateStorySchema>;
