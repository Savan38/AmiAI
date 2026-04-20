const { z } = require('zod');

const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax'
};

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['student', 'faculty', 'admin', 'superadmin']).optional()
});
const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  semester: z.coerce.number().int().min(1).max(12),
  enrollmentNo: z.string().optional(),
  phone: z.string().optional(),
  department: z.string().min(2)
});

const forgotSchema = z.object({ email: z.string().email() });
const resetSchema = z.object({ token: z.string().min(8), password: z.string().min(8) });

const setTokens = (res, accessToken, refreshToken) => {
  res.cookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
};

const clearTokens = (res) => {
  res.clearCookie('refreshToken', cookieOptions);
};

const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, 'Validation failed', parsed.error.flatten());

  const data = await authService.login(parsed.data);
  setTokens(res, data.accessToken, data.refreshToken);
  res.json({
    success: true,
    data: {
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken
    }
  });
});

const register = asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, 'Validation failed', parsed.error.flatten());

  const data = await authService.register({ ...parsed.data, role: 'student' });
  setTokens(res, data.accessToken, data.refreshToken);
  res.status(201).json({
    success: true,
    data: {
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken
    }
  });
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  if (process.env.NODE_ENV !== 'production') {
    console.log('[AUTH] refresh token from cookie present:', Boolean(token));
  }
  const data = await authService.rotateRefresh(token);
  setTokens(res, data.accessToken, data.refreshToken);
  res.json({
    success: true,
    data: {
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken
    }
  });
});

const logout = asyncHandler(async (req, res) => {
  if (req.user) await authService.logout(req.user._id);
  clearTokens(res);
  res.json({ success: true, message: 'Logged out successfully' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const parsed = forgotSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, 'Validation failed', parsed.error.flatten());

  await authService.forgotPassword(
    parsed.data.email,
    process.env.FRONTEND_ORIGIN || 'http://localhost:3000'
  );

  res.json({ success: true, message: 'If account exists, reset email has been sent' });
});

const resetPassword = asyncHandler(async (req, res) => {
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, 'Validation failed', parsed.error.flatten());

  await authService.resetPassword(parsed.data.token, parsed.data.password);
  clearTokens(res);
  res.json({ success: true, message: 'Password reset successful' });
});

module.exports = { login, register, refresh, logout, forgotPassword, resetPassword };
