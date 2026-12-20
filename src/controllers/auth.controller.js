// Controller: reads the request, calls the service, sends the response.
// The body has already been checked by the validate middleware.
const authService = require('../services/auth.service');
const userDto = require('../dtos/user.dto');

async function register(req, res) {
    const result = await authService.register(req.body);
    res.status(201).json({ data: userDto.session(result) });
}

async function login(req, res) {
    const result = await authService.login(req.body);
    res.json({ data: userDto.session(result) });
}

async function refresh(req, res) {
    const tokens = await authService.refresh(req.body.refreshToken);
    res.json({ data: tokens });
}

async function logout(req, res) {
    await authService.logout(req.body.refreshToken);
    res.status(204).end();
}

module.exports = { register, login, refresh, logout };
