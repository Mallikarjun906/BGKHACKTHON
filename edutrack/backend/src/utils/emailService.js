const nodemailer = require("nodemailer");

const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === "true",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"EduTrack AI" <noreply@edutrack.ai>',
      to, subject, text, html,
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Email error:", error.message);
    return { success: false, error: error.message };
  }
};

const sendInternshipCompletionEmail = async ({ mentorEmail, mentorName, studentName, studentId, company, role }) => {
  const subject = `Internship Completion — ${studentName} (${studentId})`;
  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:auto;background:#0f0f1a;color:#fff;border-radius:12px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px 40px">
        <h1 style="margin:0;font-size:22px">🎓 EduTrack AI</h1>
        <p style="margin:8px 0 0;opacity:.85">Internship Completion Notification</p>
      </div>
      <div style="padding:32px 40px">
        <p>Dear <strong>${mentorName}</strong>,</p>
        <p>Student <strong>${studentName}</strong> (ID: <strong>${studentId}</strong>) has successfully completed their internship at <strong>${company}</strong> as <strong>${role}</strong>.</p>
        <p>Please log in to review their reports and provide final feedback.</p>
        <a href="${process.env.CLIENT_URL}/mentor/dashboard" style="display:inline-block;background:#6366f1;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px">View Dashboard →</a>
      </div>
      <div style="padding:20px 40px;border-top:1px solid #222;font-size:12px;color:#666;text-align:center">EduTrack AI • Automated Notification</div>
    </div>`;
  return sendEmail({ to: mentorEmail, subject, html, text: `Student ${studentName} (${studentId}) completed internship at ${company}.` });
};

const sendWelcomeEmail = async ({ email, name, role, studentId }) => {
  const subject = `Welcome to EduTrack AI, ${name}! 🚀`;
  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:auto;background:#0f0f1a;color:#fff;border-radius:12px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px 40px">
        <h1 style="margin:0">🎓 EduTrack AI</h1><p style="margin:8px 0 0;opacity:.85">Welcome aboard!</p>
      </div>
      <div style="padding:32px 40px">
        <p>Hi <strong>${name}</strong>, your account is ready!</p>
        ${studentId ? `<p>Your Student ID: <strong style="font-size:20px;color:#818cf8">${studentId}</strong></p>` : ""}
        <a href="${process.env.CLIENT_URL}" style="display:inline-block;background:#6366f1;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px">Get Started →</a>
      </div>
    </div>`;
  return sendEmail({ to: email, subject, html });
};

const sendApprovalEmail = async ({ studentEmail, studentName, company, role, mentorName }) => {
  const subject = `Your Internship Has Been Approved! 🎉`;
  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:auto;background:#0f0f1a;color:#fff;border-radius:12px;overflow:hidden">
      <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px 40px">
        <h1 style="margin:0">🎓 EduTrack AI</h1>
      </div>
      <div style="padding:32px 40px">
        <p>Hi <strong>${studentName}</strong>,</p>
        <p>Your internship at <strong>${company}</strong> as <strong>${role}</strong> has been approved by <strong>${mentorName}</strong>!</p>
        <p>Start submitting your weekly reports to track progress.</p>
        <a href="${process.env.CLIENT_URL}/student/dashboard" style="display:inline-block;background:#6366f1;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:600;margin-top:16px">Go to Dashboard →</a>
      </div>
    </div>`;
  return sendEmail({ to: studentEmail, subject, html });
};

module.exports = { sendEmail, sendInternshipCompletionEmail, sendWelcomeEmail, sendApprovalEmail };
