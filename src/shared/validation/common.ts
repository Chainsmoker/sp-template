interface PasswordStrengthResult {
	isStrong: boolean;
	score: number;
	feedback: string[];
}

export function validatePasswordStrength(password: string): PasswordStrengthResult {
	const feedback: string[] = [];
	let score = 0;

	if (password.length >= 8) score++;
	else feedback.push('Password must be at least 8 characters.');

	if (password.length >= 12) score++;

	if (/[a-z]/.test(password)) score++;
	else feedback.push('Add lowercase letters.');

	if (/[A-Z]/.test(password)) score++;
	else feedback.push('Add uppercase letters.');

	if (/\d/.test(password)) score++;
	else feedback.push('Add numbers.');

	if (/[^a-zA-Z\d]/.test(password)) score++;
	else feedback.push('Add special characters for extra security.');

	return {
		isStrong: score >= 4,
		score,
		feedback,
	};
}
