const path = require('path');
const cnf = require(path.join(__dirname, '..', 'Config.js'));

function sendLoginResult(res, token) {
    res.set('Cache-Control', 'no-store');
    if (typeof token !== 'string' || token.length === 0) {
        return res.status(400).json({ status: 'error', message: 'Missing login token.' });
    }
    return res.json({
        status: 'success',
        message: 'Account Validated.',
        token,
        url: '',
        accountType: 'growtopia'
    });
}

module.exports = (app) => {
    app.all('/player/login/dashboard', (req, res) =>
        res.render('growtopia/DashboardView', { cnf }));

    app.post('/player/growid/login/validate', (req, res) =>
        sendLoginResult(res, req.body?.data));

    app.post('/player/growid/checktoken', (req, res) =>
        res.set('Cache-Control', 'no-store').redirect(307, '/player/growid/validate/checktoken'));

    app.post('/player/growid/validate/checktoken', (req, res) =>
        sendLoginResult(res, req.body?.refreshToken));
};
