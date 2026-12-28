from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from src.utils.settings import settings
from typing import List


conf = ConnectionConfig(
    MAIL_USERNAME = "arghanilmukherjee00@gmail.com",
    MAIL_PASSWORD = settings.APP_PASSWORD,
    MAIL_FROM = "arghanilmukherjee00@gmail.com",
    MAIL_PORT = 587,
    MAIL_SERVER = "smtp.gmail.com",
    MAIL_FROM_NAME="DevSync",
    MAIL_STARTTLS = True,
    MAIL_SSL_TLS = False, 
    USE_CREDENTIALS = True,
    VALIDATE_CERTS = True
)


async def send_email(emails: List[str]):
    html = """<p>Hi! Thanks for register. Our team will connect you soon.</p> """

    message = MessageSchema(
        subject="Registration Confirmation",
        recipients=emails,
        body=html,
        subtype=MessageType.html)

    fm = FastMail(conf)
    await fm.send_message(message)
    print({"message": "email has been sent"})
