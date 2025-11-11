export default {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    // Create indexes for doctors collection
    await db.collection('doctors').createIndex({ email: 1 }, { unique: true });
    await db.collection('doctors').createIndex({ specialty: 1 });

    // Create indexes for users collection
    await db.collection('users').createIndex({ email: 1 }, { unique: true });

    // Create indexes for appointments collection
    await db.collection('appointments').createIndex({ user: 1 });
    await db.collection('appointments').createIndex({ doctor: 1 });
    await db.collection('appointments').createIndex({ date: 1 });
    await db.collection('appointments').createIndex({ status: 1 });
  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    // Drop indexes for doctors collection
    await db.collection('doctors').dropIndex({ email: 1 });
    await db.collection('doctors').dropIndex({ specialty: 1 });

    // Drop indexes for users collection
    await db.collection('users').dropIndex({ email: 1 });

    // Drop indexes for appointments collection
    await db.collection('appointments').dropIndex({ user: 1 });
    await db.collection('appointments').dropIndex({ doctor: 1 });
    await db.collection('appointments').dropIndex({ date: 1 });
    await db.collection('appointments').dropIndex({ status: 1 });
  }
};
