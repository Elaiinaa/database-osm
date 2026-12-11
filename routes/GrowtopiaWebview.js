const path = require('path');
const cnf = require(path.join(__dirname, '..', 'Config.js'));

module.exports = (app) => {

    function disableCache(res) {
        res.set({
            'Cache-Control': 'no-store, no-cache, must-revalidate, private',
            'Pragma': 'no-cache',
            'Expires': '0'
        });
    }

    function sendResponse(res, token) {
        disableCache(res);

  return res.status(200)
    .type("text/html")
    .send(JSON.stringify({
        status: "success",
        message: "Account Validated.",
        token: token,
        url: "",
        accountType: "growtopia"
    }));
    }

    function sendError(res, message) {
        disableCache(res);

        return res.status(400).json({
            status: "error",
            message: message,
            token: "",
            url: "",
            accountType: "growtopia"
        });
    }

    // Dashboard login
    app.all('/player/login/dashboard', (req, res) => {
        disableCache(res);

        return res.render('growtopia/DashboardView', {
            cnf: cnf
        });
    });

    // Login validation
    app.all('/player/growid/login/validate', (req, res) => {
        try {
            const data = req.query.data || req.body?.data;

            if (typeof data !== 'string' || !data.trim()) {
                return sendError(res, "Missing login data.");
            }

            return sendResponse(res, data);

        } catch (error) {
            console.error('[LOGIN] Request failed');

            return sendError(res, "Unable to process login.");
        }
    });

    // Token check
    app.all('/player/growid/checktoken', (req, res) => {
        try {
            const refreshToken =
                req.body?.refreshToken ||
                req.query?.refreshToken;

            if (
                typeof refreshToken !== 'string' ||
                !refreshToken.trim() ||
                refreshToken === 'undefined' ||
                refreshToken === 'null'
            ) {
                return sendError(res, "Missing refresh token.");
            }

            return sendResponse(res, refreshToken);

        } catch (error) {
            console.error('[TOKEN] Request failed');

            return sendError(res, "Unable to process token.");
        }
    });
};
