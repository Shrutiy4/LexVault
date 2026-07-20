import jwt from 'jsonwebtoken';

// Signs a JWT and sets it as an httpOnly cookie — the token itself is never
// exposed to client-side JS, which mitigates XSS-based token theft.
const generateToken = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });

  res.cookie('jwt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });

  return token;
};

export default generateToken;
