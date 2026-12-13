const path = require('path');
const cnf = require(path.join(__dirname, '..', 'Config.js'));

function sendLoginResult(res, token) {
    res.set('Cache-Control', 'no-store');
    if (typeof token !== 'string' || token.length === 0) {
        return res.status(400).json({ status: 'error', message: 'Missing login token.' });
    }
    const result = {
        status: 'success',
        message: 'Account Validated.',
        token,
        url: '',
        accountType: 'growtopia'
    };
    const body = JSON.stringify(result).replace(/[<>&]/g, char =>
        '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'));
    return res.type('html').send(body);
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
