import nodemailer from 'nodemailer';

const createTransporter = () => nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendEmail(to, subject, text) {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'yourgmail@gmail.com') {
    console.log(`[EMAIL SKIPPED] To: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }
  const transporter = createTransporter();
  await transporter.sendMail({ from: `"MediConnect" <${process.env.EMAIL_USER}>`, to, subject, text });
}
