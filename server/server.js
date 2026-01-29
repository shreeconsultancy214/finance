import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './utils/db.js';
import authRoutes from './routes/authRoutes.js';
dotenv.config();


const app = express();
const PORT = process.env.PORT || 3000;


// connect to database
// await connectDB();

// middlewares
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);

// test route
app.get('/', (req, res) => {
  res.send('Server is running smoothly :)');
});

// api routes
app.use('/api/auth', authRoutes);


// start server and connect to DB
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server is running on PORT ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();