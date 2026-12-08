require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const HUBS = [
  { name: 'Anand Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Nadiad Hub', city: 'Nadiad', pincode: '387001', isOperational: false },
];

const USERS = [
  {
    name: 'Aarav Patel',
    email: 'customer@swiftparcel.test',
    phone: '9876543210',
    role: 'customer',
  },
  {
    name: 'Rohan Mehta',
    email: 'agent@swiftparcel.test',
    phone: '9876543211',
    role: 'agent',
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  for (const hubData of HUBS) {
    const existingHub = await Hub.findOne({ pincode: hubData.pincode });
    if (!existingHub) {
      await Hub.create(hubData);
      console.log(`Inserted hub: ${hubData.name}`);
    } else {
      console.log(`Hub already exists: ${hubData.name}`);
    }
  }

  const hashedPassword = await bcrypt.hash('Pass@123', 10);
  for (const userData of USERS) {
    const existingUser = await Customer.findOne({ email: userData.email });
    if (!existingUser) {
      await Customer.create({ ...userData, password: hashedPassword });
      console.log(`Inserted ${userData.role}: ${userData.email}`);
    } else {
      console.log(`User already exists: ${userData.email}`);
    }
  }

  await mongoose.disconnect();
  console.log('Seeding complete');
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
