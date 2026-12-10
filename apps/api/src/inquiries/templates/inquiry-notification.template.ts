export interface InquiryNotificationData {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  organization: string | null;
  serviceTitle: string | null;
  message: string;
  preferredContact: 'EMAIL' | 'PHONE';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function createInquiryNotification(
  inquiry: InquiryNotificationData,
  adminUrl: string,
) {
  const preferredContact =
    inquiry.preferredContact === 'PHONE' ? 'Phone' : 'Email';

  const details = [
    ['Name', inquiry.name],
    ['Email', inquiry.email],
    ['Phone', inquiry.phone ?? 'Not provided'],
    ['Organization', inquiry.organization ?? 'Not provided'],
    ['Service', inquiry.serviceTitle ?? 'Not specified'],
    ['Preferred contact', preferredContact],
  ];

  const subject = 'New website inquiry | Tailored Transformations';

  const text = [
    'You have received a new website inquiry.',
    '',
    ...details.map(([label, value]) => `${label}: ${value}`),
    '',
    'Message:',
    inquiry.message,
    '',
    `View inquiry: ${adminUrl}`,
    '',
    'Reply directly to this email to contact the sender.',
  ].join('\n');

  const rows = details
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:10px 12px;color:#64748b;
                     border-bottom:1px solid #e5e7eb;
                     vertical-align:top;width:35%;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:10px 12px;color:#1f2937;
                     border-bottom:1px solid #e5e7eb;
                     overflow-wrap:anywhere;">
            ${escapeHtml(value)}
          </td>
        </tr>
      `,
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport"
              content="width=device-width, initial-scale=1">
        <title>New website inquiry</title>
      </head>
      <body style="margin:0;padding:24px 12px;
                   background:#f5f5f4;
                   font-family:Arial,sans-serif;
                   color:#1f2937;">
        <table role="presentation" width="100%"
               cellspacing="0" cellpadding="0"
               style="max-width:600px;margin:0 auto;
                      background:#ffffff;
                      border:1px solid #e5e7eb;
                      border-radius:8px;">
          <tr>
            <td style="padding:28px;background:#233b35;
                       color:#ffffff;">
              <h1 style="margin:0;font-size:24px;">
                Tailored Transformations
              </h1>
              <p style="margin:8px 0 0;font-size:14px;
                        color:#d3e2dc;">
                Website inquiry notification
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:28px;">
              <h2 style="margin:0 0 12px;font-size:22px;">
                You've received a new inquiry.
              </h2>

              <p style="line-height:1.6;margin:0 0 24px;">
                Someone has reached out through the
                Tailored Transformations website.
              </p>

              <table width="100%" cellspacing="0" cellpadding="0"
                     style="font-size:14px;line-height:1.5;">
                ${rows}
              </table>

              <h3 style="margin:28px 0 12px;font-size:17px;">
                Message
              </h3>

              <div style="padding:16px;background:#f5f5f4;
                          border-radius:6px;line-height:1.6;
                          overflow-wrap:anywhere;">
                ${escapeHtml(inquiry.message).replace(/\r\n|\r|\n/g, '<br>')}
              </div>

              <div style="margin:28px 0;text-align:center;">
                <a href="${escapeHtml(adminUrl)}"
                   style="display:inline-block;
                          padding:14px 24px;
                          background:#233b35;color:#ffffff;
                          border-radius:6px;
                          text-decoration:none;font-weight:bold;">
                  View inquiry in admin portal
                </a>
              </div>

              <p style="font-size:14px;line-height:1.6;">
                You can also reply directly to this email
                to contact the sender.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 28px;background:#f9fafb;
                       border-top:1px solid #e5e7eb;
                       color:#64748b;font-size:12px;
                       line-height:1.5;">
              This notification was automatically generated
              by the Tailored Transformations website.
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  return { subject, text, html };
}
