"""
Email service for sending password reset links.
Uses Python's built-in smtplib with Gmail SMTP TLS.
"""
import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.config import settings

logger = logging.getLogger(__name__)


def send_password_reset_email(to_email: str, reset_token: str) -> bool:
    """
    Sends a beautifully formatted password-reset email.
    Returns True on success, False on failure.
    """
    reset_link = f"{settings.FRONTEND_URL}/reset-password?token={reset_token}"

    # ── Build HTML email ──────────────────────────────────────────────
    html_body = f"""
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#4f46e5;padding:24px 32px;">
        <h1 style="color:#fff;margin:0;font-size:22px;letter-spacing:0.5px;">🔐 Password Reset Request</h1>
        <p style="color:#c7d2fe;margin:6px 0 0;font-size:13px;">AI Skill Gap Analyzer — Placement Readiness Platform</p>
      </div>
      <div style="padding:32px;">
        <p style="font-size:15px;color:#374151;">Hello,</p>
        <p style="font-size:15px;color:#374151;">We received a request to reset the password for your account associated with <strong>{to_email}</strong>.</p>
        <p style="font-size:15px;color:#374151;">Click the button below to set a new password. This link expires in <strong>15 minutes</strong>.</p>
        <div style="text-align:center;margin:32px 0;">
          <a href="{reset_link}"
             style="background:#4f46e5;color:#fff;text-decoration:none;padding:14px 36px;border-radius:8px;font-size:16px;font-weight:bold;display:inline-block;">
            Reset My Password
          </a>
        </div>
        <p style="font-size:13px;color:#6b7280;">Or paste this link in your browser:</p>
        <p style="font-size:12px;color:#4f46e5;word-break:break-all;">{reset_link}</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;"/>
        <p style="font-size:12px;color:#9ca3af;">
          If you did not request a password reset, you can safely ignore this email.
          Your password will remain unchanged.
        </p>
      </div>
      <div style="background:#f9fafb;padding:16px 32px;text-align:center;">
        <p style="font-size:12px;color:#9ca3af;margin:0;">AI Prep — Placement Readiness Platform © 2025</p>
      </div>
    </div>
    """

    plain_body = (
        f"Password Reset — AI Prep\n\n"
        f"Click the link below to reset your password (expires in 15 minutes):\n\n"
        f"{reset_link}\n\n"
        f"If you did not request this, ignore this email."
    )

    msg = MIMEMultipart("alternative")
    msg["Subject"] = "🔐 Reset Your Password — AI Prep"
    msg["From"]    = f"AI Prep Platform <{settings.SMTP_USER}>"
    msg["To"]      = to_email
    msg.attach(MIMEText(plain_body, "plain"))
    msg.attach(MIMEText(html_body, "html"))

    # ── Send via Gmail SMTP TLS ───────────────────────────────────────
    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(settings.SMTP_USER, to_email, msg.as_string())
        logger.info(f"Password reset email sent to {to_email}")
        return True
    except smtplib.SMTPAuthenticationError:
        logger.error("SMTP Authentication failed. Check SMTP_USER and SMTP_PASSWORD in .env")
        return False
    except Exception as e:
        logger.error(f"Failed to send email: {e}")
        return False
