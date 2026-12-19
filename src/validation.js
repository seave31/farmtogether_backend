const { z } = require('zod');

// 012 345 678, 85512345678 and +855 12 345 678 all become +85512345678.
// Returns null when it is not a Cambodian number.
function normalizePhone(value) {
    if (typeof value !== 'string') return null;
    const match = value.replace(/[\s().-]/g, '').match(/^(?:\+?855|0)([1-9]\d{7,8})$/);
    return match ? `+855${match[1]}` : null;
}

const phone = z.string().transform((value, ctx) => {
    const normalized = normalizePhone(value);
    if (!normalized) {
        ctx.addIssue({ code: 'custom', message: 'Invalid Cambodian phone number' });
        return z.NEVER;
    }
    return normalized;
});

// bcrypt only uses the first 72 bytes, so longer passwords are refused.
const newPassword = z.string()
    .min(8, 'Password must be at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long');

const email = z.string().trim().toLowerCase().pipe(z.email()).nullable();
const fullName = z.string().trim().min(1).max(100);
const language = z.enum(['km', 'en']);

const interest = z.strictObject({
    type: z.enum(['crop', 'livestock']),
    name: z.string().trim().toLowerCase().min(1).max(50),
});

// strictObject refuses unknown fields, so nobody can send "role" or "status".
const registerSchema = z.strictObject({
    fullName,
    phone,
    password: newPassword,
    email: email.optional(),
    language: language.optional(),
});

const loginSchema = z.strictObject({ phone, password: z.string() });

const refreshSchema = z.strictObject({ refreshToken: z.string().min(1) });

const updateProfileSchema = z.strictObject({
    fullName,
    email,
    avatarUrl: z.url({ protocol: /^https?$/ }).max(500).nullable(),
    bio: z.string().trim().max(500).nullable(),
    province: z.string().trim().min(1).max(100).nullable(),
    experienceLevel: z.enum(['beginner', 'intermediate', 'experienced']).nullable(),
    language,
    interests: z.array(interest).max(30),
}).partial();

const changePasswordSchema = z.strictObject({ currentPassword: z.string(), newPassword });

const deleteAccountSchema = z.strictObject({ password: z.string() });

module.exports = {
    normalizePhone,
    registerSchema,
    loginSchema,
    refreshSchema,
    updateProfileSchema,
    changePasswordSchema,
    deleteAccountSchema,
};
