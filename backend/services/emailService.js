const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  
  async sendEmail(to, subject, html, text = '') {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to,
        subject,
        text,
        html
      };
      
      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent to ${to}: ${info.messageId}`);
      return info;
    } catch (error) {
      logger.error('Email sending failed:', error);
      throw error;
    }
  }
  
  async sendWelcomeEmail(user) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #4F46E5;">Welcome to MoneyApp! 🎉</h1>
        <p>Hi ${user.username},</p>
        <p>Thank you for joining MoneyApp. Your account has been successfully created with ₹1000 welcome bonus!</p>
        <p>You can now start sending and receiving money instantly.</p>
        <div style="background-color: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0;">Your Account Details:</h3>
          <p><strong>Username:</strong> ${user.username}</p>
          <p><strong>Account ID:</strong> ${user._id}</p>
          <p><strong>Balance:</strong> ₹${user.balance}</p>
        </div>
        <p>If you have any questions, feel free to contact our support team.</p>
        <p>Happy transacting! 🚀</p>
        <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
        <p style="color: #6B7280; font-size: 12px;">This is an automated message, please do not reply.</p>
      </div>
    `;
    
    return this.sendEmail(user.email, 'Welcome to MoneyApp!', html);
  }
  
  async sendOTPEmail(email, otp, purpose) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #4F46E5;">Your OTP Code</h1>
        <p>You requested an OTP for ${purpose}.</p>
        <div style="background-color: #F3F4F6; padding: 20px; text-align: center; font-size: 32px; letter-spacing: 5px; border-radius: 8px; margin: 20px 0;">
          <strong>${otp}</strong>
        </div>
        <p>This OTP will expire in 10 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
        <p style="color: #6B7280; font-size: 12px;">For security reasons, never share this OTP with anyone.</p>
      </div>
    `;
    
    return this.sendEmail(email, `Your ${purpose} OTP`, html);
  }
  
  async sendTransferNotification(user, transaction) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #4F46E5;">Transaction ${transaction.status === 'completed' ? 'Successful' : 'Failed'}</h1>
        <p>Hi ${user.username},</p>
        <p>Your transaction has been ${transaction.status}.</p>
        <div style="background-color: #F3F4F6; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0;">Transaction Details:</h3>
          <p><strong>Amount:</strong> ₹${transaction.amount}</p>
          <p><strong>To:</strong> ${transaction.to}</p>
          <p><strong>Transaction ID:</strong> ${transaction.transactionId}</p>
          <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Balance:</strong> ₹${transaction.balanceAfter}</p>
        </div>
        <p>Thank you for using MoneyApp!</p>
      </div>
    `;
    
    return this.sendEmail(user.email, `Transaction ${transaction.status}`, html);
  }
}

module.exports = new EmailService();