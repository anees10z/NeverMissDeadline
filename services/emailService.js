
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

  const escapeHTML = value =>
    String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);

  const response = await fetch(
    "https://api.brevo.com/v3/smtp/email",
    {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        sender: {
          name: process.env.EMAIL_SENDER_NAME || "Never Miss Deadline",
          email: process.env.EMAIL_FROM
        },
        to: [{ email: to }],
        subject: `Reminder: ${task.title}`,
        textContent: [
          "Hello,",
          "",
          `This is a reminder for your task: ${task.title}`,
          `Description: ${task.description || "No description provided."}`,
          `Reminder time: ${reminderTime}`,
          `Deadline: ${deadline}`,
          "",
          "Please complete your task before the deadline.",
          "Never Miss Deadline"
        ].join("\n"),
        htmlContent: `
          <div style="font-family:Arial,sans-serif;padding:24px">
            <h2>Task Reminder 🔔</h2>
            <h3>${escapeHTML(task.title)}</h3>
            <p>${escapeHTML(task.description || "No description provided.")}</p>
            <p><b>Reminder time:</b> ${escapeHTML(reminderTime)}</p>
            <p><b>Deadline:</b> ${escapeHTML(deadline)}</p>
            <p>Please complete your task before the deadline.</p>
            <hr>
            <p>Never Miss Deadline</p>
          </div>
        `
      })
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Brevo API error (${response.status}): ${error}`);
  }

  return response.json();
};
