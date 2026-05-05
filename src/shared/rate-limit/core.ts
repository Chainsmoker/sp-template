export const rateLimitPresets = {
	auth: { max: 5, timeWindow: '1 minute' },
	read: { max: 100, timeWindow: '1 minute' },
	write: { max: 20, timeWindow: '1 minute' },
	search: { max: 30, timeWindow: '1 minute' },
	sensitive: { max: 15, timeWindow: '1 minute' },
	upload: { max: 3, timeWindow: '5 minutes' },
	contact: { max: 3, timeWindow: '5 minutes' },
} as const;

export type RateLimitPreset = keyof typeof rateLimitPresets;
