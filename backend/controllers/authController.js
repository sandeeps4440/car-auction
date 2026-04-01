const db = require('../database');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

function generateToken(user) {
  return jwt.sign(
    { id: user.id, isAdmin: user.is_admin },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
}

const register = (req, res) => {
  const { username, email, password, is_admin } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const userRole = is_admin ? 1 : 0;

  db.run(
    'INSERT INTO users (username, email, password, is_admin) VALUES (?, ?, ?, ?)',
    [username, email, hashedPassword, userRole],
    function (err) {
      if (err) {
        return res.status(400).json({ error: 'Username or email already exists' });
      }

      const user = { 
        id: this.lastID, 
        username, 
        email, 
        is_admin: userRole
      };
      const token = generateToken(user);

      res.status(201).json({
        message: 'User registered successfully',
        token,
        user
      });
    }
  );
};

const login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user);
    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email, is_admin: user.is_admin }
    });
  });
};

const getProfile = (req, res) => {
  db.get('SELECT id, username, email, is_admin FROM users WHERE id = ?', [req.userId], (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  });
};

module.exports = { register, login, getProfile };
