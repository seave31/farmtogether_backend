// DTO: the JSON shape the mobile app receives. Fields are listed by hand so that
// passwordHash and status can never leak.
const privateUser = (user) => ({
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

// Response after register or login: the user plus their new tokens.
const session = ({ user, accessToken, refreshToken }) => ({
    user: privateUser(user),
    accessToken,
    refreshToken,
});

module.exports = { privateUser, session };
