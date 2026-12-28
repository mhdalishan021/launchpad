import { LaunchpadData } from './models';

/** Starter content shown on first run. Everything here is deletable. */
export const SEED_DATA: LaunchpadData = {
  version: 2,
  categories: [
    { id: 'ai', name: 'AI' },
    { id: 'social', name: 'Social Media' },
    { id: 'office', name: 'Office' },
  ],
  shortcuts: [
    { id: 'seed-chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com', categoryIds: ['ai'], createdAt: 1 },
    { id: 'seed-claude', name: 'Claude', url: 'https://claude.ai', categoryIds: ['ai'], createdAt: 2 },
    { id: 'seed-midjourney', name: 'Midjourney', url: 'https://www.midjourney.com', categoryIds: ['ai'], createdAt: 3 },
    { id: 'seed-youtube', name: 'YouTube', url: 'https://www.youtube.com', categoryIds: ['social'], createdAt: 4 },
    { id: 'seed-x', name: 'Twitter', url: 'https://x.com', categoryIds: ['social'], createdAt: 5 },
    { id: 'seed-instagram', name: 'Instagram', url: 'https://www.instagram.com', categoryIds: ['social'], createdAt: 6 },
    { id: 'seed-docs', name: 'Google Docs', url: 'https://docs.google.com', categoryIds: ['office'], createdAt: 7 },
    { id: 'seed-gmail', name: 'Gmail', url: 'https://mail.google.com', categoryIds: ['office'], createdAt: 8 },
    { id: 'seed-sheets', name: 'Google Sheets', url: 'https://sheets.google.com', categoryIds: ['office'], createdAt: 9 },
    { id: 'seed-github', name: 'GitHub', url: 'https://github.com', categoryIds: ['office'], createdAt: 10 },
  ],
};
