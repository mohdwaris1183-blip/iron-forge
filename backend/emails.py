"""Resend email helpers for IronForge transactional sends."""
import os
import asyncio
import logging
import resend

logger = logging.getLogger("ironforge.emails")


async def send_email(to: str, subject: str, html: str) -> bool:
    api_key = os.environ.get("RESEND_API_KEY", "").strip()
    sender = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
    if not api_key:
        logger.warning("RESEND_API_KEY not set — skipping send to %s", to)
        return False
    resend.api_key = api_key
    params = {"from": sender, "to": [to], "subject": subject, "html": html}
    try:
        result = await asyncio.to_thread(resend.Emails.send, params)
        logger.info("Resend sent id=%s to=%s", result.get("id"), to)
        return True
    except Exception as e:
        logger.error("Resend send failed to=%s err=%s", to, e)
        return False


def _wrap(body_html: str, preheader: str = "") -> str:
    return f"""<!doctype html>
<html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width\">
<title>IronForge</title></head>
<body style=\"margin:0;padding:0;background:#0A0A0A;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#ffffff;\">
<span style=\"display:none;font-size:1px;line-height:1px;color:#0A0A0A;\">{preheader}</span>
<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background:#0A0A0A;padding:40px 0;\">
  <tr><td align=\"center\">
    <table role=\"presentation\" width=\"560\" cellpadding=\"0\" cellspacing=\"0\" style=\"max-width:560px;background:#0F0F0F;border:1px solid #1f1f1f;\">
      <tr><td style=\"padding:28px 32px;border-bottom:1px solid #1f1f1f;\">
        <span style=\"font-family:Oswald,Arial,sans-serif;font-weight:700;font-size:22px;letter-spacing:2px;color:#ffffff;text-transform:uppercase;\">
          IRON<span style=\"color:#0066FF;\">FORGE</span>
        </span>
      </td></tr>
      <tr><td style=\"padding:32px;color:#e5e5e5;font-size:15px;line-height:1.7;\">
        {body_html}
      </td></tr>
      <tr><td style=\"padding:20px 32px;border-top:1px solid #1f1f1f;color:#71717a;font-size:12px;\">
        IronForge Athletics · 312 Forge Street · Brooklyn, NY 11201 · +1 (212) 555-0114
      </td></tr>
    </table>
  </td></tr>
</table></body></html>"""


def contact_autoreply_html(first_name: str) -> str:
    body = f"""
    <p style=\"font-family:Oswald,Arial,sans-serif;font-size:24px;letter-spacing:1px;text-transform:uppercase;margin:0 0 8px 0;color:#ffffff;\">We got your message</p>
    <p style=\"margin:0 0 20px 0;color:#a1a1aa;font-size:13px;letter-spacing:2px;text-transform:uppercase;\">Reply within 24 hours, guaranteed</p>
    <p>Hey {first_name or 'athlete'},</p>
    <p>Thanks for reaching out to IronForge. A real coach will personally reply within 24 hours (usually faster).</p>
    <p>While you wait, a few useful links:</p>
    <ul style=\"padding-left:20px;color:#d4d4d8;\">
      <li>📍 Visit anytime — 312 Forge Street, Brooklyn, NY</li>
      <li>📅 Browse the live schedule</li>
      <li>💪 Claim a free day pass at the front desk</li>
    </ul>
    <p style=\"margin-top:28px;\">
      <a href=\"https://fitpulse-pro-21.preview.emergentagent.com/membership\" style=\"display:inline-block;background:#0066FF;color:#ffffff;text-decoration:none;padding:14px 28px;font-family:Oswald,Arial,sans-serif;font-weight:700;letter-spacing:2px;text-transform:uppercase;font-size:13px;\">
        Claim Free Day Pass
      </a>
    </p>
    <p style=\"margin-top:32px;color:#a1a1aa;\">Talk soon,<br><strong style=\"color:#ffffff;\">The IronForge Team</strong></p>
    """
    return _wrap(body, preheader="We got your message — a coach will reply within 24 hours.")


def newsletter_welcome_html() -> str:
    body = """
    <p style=\"font-family:Oswald,Arial,sans-serif;font-size:24px;letter-spacing:1px;text-transform:uppercase;margin:0 0 8px 0;color:#ffffff;\">Welcome to The Briefing</p>
    <p style=\"margin:0 0 20px 0;color:#a1a1aa;font-size:13px;letter-spacing:2px;text-transform:uppercase;\">Programming insights · Member stories · Offers</p>
    <p>You're in. Every other week we'll send a short, useful briefing covering:</p>
    <ul style=\"padding-left:20px;color:#d4d4d8;\">
      <li>One training principle our coaches are obsessing over</li>
      <li>A member transformation worth studying</li>
      <li>Quiet member-only offers and event invites</li>
    </ul>
    <p>No fluff, no daily spam. Reply anytime if you have a question — a real coach reads it.</p>
    <p style=\"margin-top:28px;\">
      <a href=\"https://fitpulse-pro-21.preview.emergentagent.com/classes\" style=\"display:inline-block;background:#0066FF;color:#ffffff;text-decoration:none;padding:14px 28px;font-family:Oswald,Arial,sans-serif;font-weight:700;letter-spacing:2px;text-transform:uppercase;font-size:13px;\">
        Browse Classes
      </a>
    </p>
    <p style=\"margin-top:32px;color:#a1a1aa;\">Train hard,<br><strong style=\"color:#ffffff;\">The IronForge Team</strong></p>
    """
    return _wrap(body, preheader="Welcome to the IronForge briefing.")


def booking_confirmation_html(first_name: str, class_name: str, day: str, time: str, trainer: str) -> str:
    body = f"""
    <p style=\"font-family:Oswald,Arial,sans-serif;font-size:24px;letter-spacing:1px;text-transform:uppercase;margin:0 0 8px 0;color:#ffffff;\">Booking confirmed</p>
    <p style=\"margin:0 0 20px 0;color:#a1a1aa;font-size:13px;letter-spacing:2px;text-transform:uppercase;\">{day} · {time}</p>
    <p>Hey {first_name or 'athlete'},</p>
    <p>You're locked in for <strong style=\"color:#ffffff;\">{class_name}</strong> with {trainer}.</p>
    <table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;margin:20px 0;border:1px solid #1f1f1f;\">
      <tr><td style=\"padding:14px;border-bottom:1px solid #1f1f1f;\"><span style=\"color:#71717a;font-size:11px;letter-spacing:2px;text-transform:uppercase;\">Class</span><br><strong>{class_name}</strong></td></tr>
      <tr><td style=\"padding:14px;border-bottom:1px solid #1f1f1f;\"><span style=\"color:#71717a;font-size:11px;letter-spacing:2px;text-transform:uppercase;\">When</span><br><strong>{day} · {time}</strong></td></tr>
      <tr><td style=\"padding:14px;\"><span style=\"color:#71717a;font-size:11px;letter-spacing:2px;text-transform:uppercase;\">Coach</span><br><strong>{trainer}</strong></td></tr>
    </table>
    <p style=\"color:#a1a1aa;font-size:13px;\">Arrive 10 minutes early to warm up. Need to cancel? Manage it from your dashboard.</p>
    """
    return _wrap(body, preheader=f"Booked: {class_name} on {day} at {time}")
