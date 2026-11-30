const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const {
  postLogin,
  postForgotPassword,
  postVerifyCode,
  postResetPassword,
  postChangePassword,
  postFirstPassword,
  putUpdateProfile,
} = require('./auth.controller');
const { requireAuth } = require('../../middlewares/auth.middleware');


// En los tests se desactiva: varias pruebas inician sesión seguidas.
const enTests = () => process.env.NODE_ENV === 'test';

// Máximo 5 intentos fallidos de login por IP cada 15 minutos — evita fuerza bruta.
// Los ingresos correctos no cuentan, así un usuario que entra varias veces no se bloquea.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  skip: enTests,
  message: { error: 'Demasiados intentos. Intenta de nuevo en unos minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Máximo 3 pedidos de código por IP cada 15 minutos — evita spamear correos.
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  skip: enTests,
  message: { error: 'Demasiados intentos. Intenta de nuevo en unos minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Máximo 10 intentos fallidos de código por IP cada 15 minutos — evita fuerza bruta
// sobre el código de 6 dígitos (1 millón de combinaciones posibles).
const verifyCodeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { error: 'Demasiados intentos. Intenta de nuevo en unos minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/login', loginLimiter, postLogin);
router.post('/forgot-password', forgotPasswordLimiter, postForgotPassword);
router.post('/verify-code', verifyCodeLimiter, postVerifyCode);
router.post('/reset-password', postResetPassword);
router.post('/change-password', requireAuth, postChangePassword); // requiere sesión activa, no correo/código
// Primer ingreso: solo con el token que trae la marca de contraseña temporal.
router.post('/first-password', requireAuth, postFirstPassword);
router.put('/update-profile', requireAuth, putUpdateProfile);

module.exports = router;

