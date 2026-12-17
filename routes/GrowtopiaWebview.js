const path = require('path');
const express = require('express');

const cnf = require(path.join(__dirname, '..', 'Config.js'));

const AUTH_API = process.env.AUTH_API_URL;

async function authenticate(endpoint, payload, res) {
    if (!AUTH_API) {
        return res.status(503).json({
            status: 'error',
            message: 'Authentication server not configured.'
        });
    }

    try {
        const response = await fetch(
            `${AUTH_API.replace(/\/+$/, '')}/${endpoint}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(10000)
            }
        );

        const result = await response.json();

        if (
            !response.ok ||
            result.status !== 'success' ||
            typeof result.token !== 'string' ||
            !result.token
        ) {
            return res.status(401).json({
                status: 'error',
                message: 'Authentication failed.'
            });
        }

        return res.json({
            status: 'success',
            message: 'Account Validated.',
            token: result.token,
            url: '',
            accountType: 'growtopia'
        });

    } catch (error) {
        console.error('[AUTH] Request failed');

        return res.status(502).json({
            status: 'error',
            message: 'Authentication server unavailable.'
        });
    }
}

module.exports = (app) => {
    app.use(express.urlencoded({
        extended: true,
        limit: '16kb'
    }));

    app.use(express.json({
        limit: '16kb'
    }));

    app.all('/player/login/dashboard', (req, res) => {
        res.set('Cache-Control', 'no-store');

        console.log('[DASHBOARD]', req.method);

        return res.render('growtopia/DashboardView', {
            cnf
        });
    });

    app.post('/player/growid/login/validate', async (req, res) => {
        res.set('Cache-Control', 'no-store');

        const { growId, password } = req.body || {};

        console.log('[LOGIN]', {
            hasUsername: Boolean(growId),
            hasPassword: Boolean(password)
        });

        if (
            typeof growId !== 'string' ||
            typeof password !== 'string' ||
            !growId.trim() ||
            !password
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Missing username or password.'
            });
        }

        return authenticate('login', {
            username: growId.trim(),
            password
        }, res);
    });

    async function checkToken(req, res) {
        res.set('Cache-Control', 'no-store');

        const { refreshToken } = req.body || {};

        if (
            typeof refreshToken !== 'string' ||
            !refreshToken
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Missing refresh token.'
            });
        }

        return authenticate('checktoken', {
            refreshToken
        }, res);
    }

    app.post(
        '/player/growid/checktoken',
        checkToken
    );

    app.post(
        '/player/growid/validate/checktoken',
        checkToken
    );
};
