// The logged-in user's own profile. Fields are listed by hand so that
// passwordHash can never leak.
const toPrivateUser = (user) => ({
    id: user.id,
    phone: user.phone,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    province: user.province,
    experienceLevel: user.experienceLevel,
    language: user.language,
    role: user.role,
    interests: user.interests.map(({ type, name }) => ({ type, name })),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
});

module.exports = { toPrivateUser };
