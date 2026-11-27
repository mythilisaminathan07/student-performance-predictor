require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const examRecordsRouter = require('./routes/examRecords');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

app.use('/api/exam-records', examRecordsRouter);
app.use('/api/auth', require('./routes/auth'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));