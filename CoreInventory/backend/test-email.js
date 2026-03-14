require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

console.log('Using Email User:', process.env.EMAIL_USER);
console.log('Testing connection...');

transporter.verify(function (error, success) {
  if (error) {
    console.log('Connection Error:', error);
  } else {
    console.log('Server is ready to take our messages');
    
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // Send to self for testing
      subject: 'CoreInventory Test Email',
      text: 'If you see this, the Gmail SMTP integration is working correctly!',
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        return console.log('Send Error:', error);
      }
      console.log('Message sent: %s', info.messageId);
    });
  }
});
