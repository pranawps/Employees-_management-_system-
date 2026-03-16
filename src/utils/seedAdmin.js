const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL || 'admin@ems.com';
  const rawPassword = process.env.ADMIN_PASSWORD || 'admin123';

  const existing = await Admin.findOne({ email: email.toLowerCase() });
  if (existing) {
    return;
  }

  const password = await bcrypt.hash(rawPassword, 10);
  await Admin.create({ email: email.toLowerCase(), password });
  console.log(`Default admin created: ${email}`);
};

module.exports = seedAdmin;
