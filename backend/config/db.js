const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  const options = {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
  };

  try {
    await mongoose.connect(uri, options);
    const host = mongoose.connection.host;
    console.log(`✅ MongoDB Connected: ${host}`);
  } catch (error) {
    console.error('❌ MongoDB Atlas Connection Failed:', error.message);
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔧 FIX: Whitelist your IP in MongoDB Atlas');
    console.log('   1. Go to https://cloud.mongodb.com');
    console.log('   2. Click "Network Access" in left sidebar');
    console.log('   3. Click "+ ADD IP ADDRESS"');
    console.log('   4. Click "ALLOW ACCESS FROM ANYWHERE" (0.0.0.0/0)');
    console.log('   5. Click Confirm → wait 30 seconds → restart server');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('🔄 Trying local MongoDB fallback (mongodb://localhost:27017/medipredict)...');

    try {
      await mongoose.connect('mongodb://localhost:27017/medipredict', options);
      console.log('✅ Connected to LOCAL MongoDB successfully!');
      console.log('💡 Using local database. Data will be stored on this machine.');
    } catch (localErr) {
      console.error('❌ Local MongoDB also failed:', localErr.message);
      console.log('');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('💡 OPTION A: Fix Atlas IP whitelist (see above)');
      console.log('💡 OPTION B: Install MongoDB locally:');
      console.log('   https://www.mongodb.com/try/download/community');
      console.log('   Then run: mongod --dbpath C:/data/db');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('');
      console.log('⚠️  Server will continue running but DB features will not work.');
    }
  }
};

module.exports = connectDB;
