// Controller: reads the request, calls the service, sends the response.
// req.user is set by the requireAuth middleware.
const userService = require('../services/user.service');
const userDto = require('../dtos/user.dto');

function getMe(req, res) {
    res.json({ data: userDto.privateUser(req.user) });
}

async function updateMe(req, res) {
    const user = await userService.updateProfile(req.user.id, req.body);
    res.json({ data: userDto.privateUser(user) });
}

async function changePassword(req, res) {
    const tokens = await userService.changePassword(req.user, req.body);
    res.json({ data: tokens });
}

async function deleteMe(req, res) {
    await userService.deleteAccount(req.user, req.body);
    res.status(204).end();
}

module.exports = { getMe, updateMe, changePassword, deleteMe };
