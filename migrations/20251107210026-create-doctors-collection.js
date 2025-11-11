import bcrypt from 'bcrypt';

export default {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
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
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    await db.collection('doctors').deleteOne({ email: 'Johnsonq21ws@example.com' });
  }
};
