const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // 自动创建所有模型的索引
    const models = [
      require('./models/User'),
      require('./models/Course'),
      require('./models/Task'),
      require('./models/Goal'),
      require('./models/FocusRecord'),
      require('./models/Tag'),
      require('./models/ClassroomMemory')
    ];

    for (const model of models) {
      await model.createIndexes();
    }
    console.log('✅ 数据库索引已创建');
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;