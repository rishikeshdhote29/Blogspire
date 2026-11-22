const mongoose = require('mongoose');

const connectDB = async () => {
    const { default: chalk } = await import('chalk');
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URL;

    if (!mongoUri) {
        console.error(chalk.bold.red('MongoDB URI is missing.'));
        console.error(chalk.red('Set MONGO_URI or MONGODB_URL before starting the server.'));
        return;
    }

    try {
        const options = {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
            family: 4,
            retryWrites: true,
            w: 'majority'
        };

        console.log(chalk.yellow('Attempting to connect to MongoDB...'));
        await mongoose.connect(mongoUri, options);
        console.log(chalk.bold.green('MongoDB connected successfully.'));
    } catch (error) {
        console.error(chalk.bold.red('MongoDB connection failed.'));
        console.error(chalk.red(error.message));
         throw error;
   
    }
};

module.exports = connectDB;