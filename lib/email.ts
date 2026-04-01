import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export async function sendReminderEmail({
  tenantName,
  tenantEmail,
  officeName,
  endDate,
  daysBefore,
}: {
  tenantName: string;
  tenantEmail: string;
  officeName: string;
  endDate: Date;
  daysBefore: number;
}) {
  const formattedDate = new Date(endDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const subject = `Rental Reminder: ${officeName} lease expires in ${daysBefore} days`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #0057B8 0%, #003D82 100%); padding: 32px; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">Tech Park Prishtina</h1>
        <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0;">Office Rental Management</p>
      </div>
      <div style="padding: 32px; background: #ffffff; border: 1px solid #e5e7eb;">
        <h2 style="color: #111827; margin-top: 0;">Rental Expiry Reminder</h2>
        <p style="color: #374151;">Dear <strong>${tenantName}</strong>,</p>
        <p style="color: #374151;">This is a reminder that your rental agreement for <strong>${officeName}</strong> at Tech Park Prishtina is expiring in <strong style="color: #0057B8;">${daysBefore} days</strong>.</p>
        <div style="background: #F0F7FF; border-left: 4px solid #0057B8; padding: 16px; margin: 24px 0; border-radius: 4px;">
          <p style="margin: 0; color: #374151;"><strong>Office:</strong> ${officeName}</p>
          <p style="margin: 8px 0 0; color: #374151;"><strong>Lease End Date:</strong> ${formattedDate}</p>
        </div>
        <p style="color: #374151;">Please contact us to renew your agreement or arrange for a handover.</p>
        <p style="color: #374151;">
          <strong>Tech Park Prishtina</strong><br/>
          Email: techpark@stikk.org<br/>
          Phone: +383 48 21 05 55<br/>
          Address: Bërnicë e Poshtme, Pristina 10000, Kosovo
        </p>
      </div>
      <div style="padding: 16px; background: #F9FAFB; text-align: center; border: 1px solid #e5e7eb; border-top: none;">
        <p style="color: #9CA3AF; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} Tech Park Prishtina — STIKK. All rights reserved.</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"Tech Park Prishtina" <${process.env.GMAIL_USER}>`,
    to: tenantEmail,
    cc: process.env.ADMIN_EMAIL,
    subject,
    html,
  });
}
