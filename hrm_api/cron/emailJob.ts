// cron/emailJob.ts
import cron from 'node-cron';
import nodemailer from 'nodemailer';

// Set up nodemailer transporter (use your actual email service credentials)
export const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
            user: 'smartboy7458@gmail.com',
            pass: 'idmx hdhe zuhg hhyl'
      }
});

// Define the cron job
cron.schedule('0 0 * * 0)', async () => { //every sunday at midnight
      // Runs every day at 9:00 AM
      console.log('Running daily email job...');

      try {
            await transporter.sendMail({
                  from: '"My App" <smartboy078@gmail.com>',
                  to: 'brijesh.kumar@beganto.com',
                  subject: 'Daily Update',
                  text: 'This is your scheduled email from our cron job!',
            });

            console.log('Email sent successfully');
      } catch (error) {
            console.error('Error sending email:', error);
      }
});
