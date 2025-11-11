import bcrypt from 'bcrypt';

export default {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    // Insert sample doctor
    const hashedPassword = await bcrypt.hash('securePass123', 10);
    await db.collection('doctors').insertOne({
      name: 'John Doe',
      specialty: 'General',
      description: 'A sample doctor',
      experienceYears: 5,
      email: 'Johnsonq21ws@example.com',
      password: hashedPassword,
      image: null
    });

    // Insert sample user
    const userHashedPassword = await bcrypt.hash('userPass123', 10);
    await db.collection('users').insertOne({
      name: 'Jane Smith',
      email: 'user@example.com',
      password: userHashedPassword,
      role: 'user'
    });

    // Insert sample admin
    const adminHashedPassword = await bcrypt.hash('adminPass123', 10);
    await db.collection('users').insertOne({
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminHashedPassword,
      role: 'admin'
    });
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    // Remove sample data
    await db.collection('doctors').deleteOne({ email: 'Johnsonq21ws@example.com' });
    await db.collection('users').deleteOne({ email: 'user@example.com' });
    await db.collection('users').deleteOne({ email: 'admin@example.com' });
  }
};
