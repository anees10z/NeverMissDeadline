import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT || 587),
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export const sendReminderEmail = async ({ to, task }) => {
  const timeZone = task.timeZone || "UTC";
  const deadline = new Date(task.deadline).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone
  });
  const reminderTime = new Date(task.reminderTime).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone
  });

  return transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to,
    subject: `Reminder: ${task.title}`,
    text: [
      `Hello,`,
      ``,
      `This is a reminder for your task: ${task.title}`,
      ``,
      `Description: ${task.description || "No description provided."}`,
      `Reminder time: ${reminderTime}`,
      `Deadline: ${deadline}`,
      ``,
      `Please complete your task before the deadline.`,
      ``,
      `Never Miss Deadline`
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#222">
        <h2>Task Reminder 🔔</h2>
        <p>Hello,</p>
        <p>This is a reminder for your task:</p>
        <h3>${escapeHTML(task.title)}</h3>
        <p>${escapeHTML(task.description || "No description provided.")}</p>
        <p><strong>Reminder time:</strong> ${escapeHTML(reminderTime)}</p>
        <p><strong>Deadline:</strong> ${escapeHTML(deadline)}</p>
        <p>Please complete your task before the deadline.</p>
        <hr>
        <p>Never Miss Deadline</p>
      </div>
    `
  });
};

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

export const verifyEmailConnection = () => transporter.verify();
