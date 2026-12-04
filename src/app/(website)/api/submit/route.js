import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['zip', 'rar'];

const esc = (s = '') =>
    String(s).replace(
        /[&<>"']/g,
        (c) =>
            ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;',
            })[c]
    );

const bad = (msg, status = 400) =>
    NextResponse.json({ error: msg }, { status });

export async function POST(request) {
    let data;
    try {
        data = await request.formData();
    } catch {
        return bad('درخواست نامعتبر است');
    }

    if (data.get('website')) return NextResponse.json({ ok: true });

    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const title = String(data.get('title') || '').trim();
    const category = String(data.get('category') || '').trim();
    const studentId = String(data.get('studentId') || '').trim();
    const summary = String(data.get('summary') || '').trim();
    const file = data.get('file');

    if (!name || !title || !category || !/^\S+@\S+\.\S+$/.test(email)) {
        return bad('اطلاعات فرم ناقص است');
    }
    if (!file || typeof file === 'string')
        return bad('فایل مقاله ارسال نشده است');

    const ext = file.name.split('.').pop().toLowerCase();
    if (!ALLOWED.includes(ext)) return bad('فرمت فایل مجاز نیست');
    if (file.size > MAX_BYTES) return bad('حجم فایل زیاد است', 413);

    const buffer = Buffer.from(await file.arrayBuffer());

    try {
        const { _, error } = await resend.emails.send({
            from: `"Prandtl Journal" <noreply@prandtljournal.ir>`,
            to: process.env.MAIL_TO,
            replyTo: email,
            subject: `مقاله جدید: ${title}`,
            attachments: [{ filename: file.name, content: buffer }],
            html: `
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<body style="margin:0;padding:0;background-color:#f5f7fb;font-family:Tahoma,'Segoe UI',Arial,sans-serif;color:#0f2342;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" dir="rtl" style="background-color:#f5f7fb;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="height:4px;background-color:#d4a336;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="background-color:#0f2342;padding:24px 28px;text-align:right;">
              <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#1e3458;border:1px solid #d4a336;color:#fef08a;font-size:11px;font-weight:bold;">
                مقاله جدید
              </span>
              <h1 style="margin:12px 0 0;font-size:20px;line-height:1.5;color:#ffffff;font-weight:bold;">
                نشریه علمی پرانتل
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px 12px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-right:4px solid #d4a336;border-radius:10px;">
                <tr>
                  <td style="padding:16px 18px;text-align:right;">
                    <span style="display:inline-block;margin-bottom:8px;padding:3px 10px;border-radius:999px;background-color:#fef9c3;border:1px solid #eab308;color:#0f2342;font-size:11px;font-weight:bold;">
                      ${esc(category) || 'عمومی'}
                    </span>
                    <h2 style="margin:0;font-size:17px;line-height:1.7;color:#0f2342;font-weight:bold;">
                      ${esc(title)}
                    </h2>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:10px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
                <tr>
                  <td style="padding:11px 0;border-bottom:1px solid #eef2f6;font-size:13px;color:#64748b;width:125px;">نام نویسنده</td>
                  <td style="padding:11px 0;border-bottom:1px solid #eef2f6;font-size:14px;color:#0f2342;font-weight:bold;">${esc(name)}</td>
                </tr>
                <tr>
                  <td style="padding:11px 0;border-bottom:1px solid #eef2f6;font-size:13px;color:#64748b;">شماره دانشجویی</td>
                  <td style="padding:11px 0;border-bottom:1px solid #eef2f6;font-size:14px;color:#0f2342;"><span dir="ltr" style="display:inline-block;">${esc(studentId) || '—'}</span></td>
                </tr>
                <tr>
                  <td style="padding:11px 0;border-bottom:1px solid #eef2f6;font-size:13px;color:#64748b;">ایمیل</td>
                  <td style="padding:11px 0;border-bottom:1px solid #eef2f6;font-size:14px;">
                    <a href="mailto:${esc(email)}" dir="ltr" style="color:#1d4ed8;text-decoration:none;font-weight:bold;display:inline-block;">${esc(email)}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:10px 28px 24px;">
              <p style="margin:0 0 8px;font-size:13px;font-weight:bold;color:#0f2342;">چکیده مقاله</p>
              <div style="padding:14px 16px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:13px;line-height:2;color:#334155;text-align:right;">
                ${esc(summary).replace(/\n/g, '<br>') || '—'}
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
        });

        if (error) {
            console.error('mail error:', error);
            return bad('ارسال ایمیل انجام نشد', 500);
        }
    } catch (err) {
        console.error('mail error:', err);
        return bad('ارسال ایمیل انجام نشد', 500);
    }

    return NextResponse.json({ ok: true });
}
