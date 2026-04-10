from twilio.rest import Client
import os
import dotenv

dotenv.load_dotenv()

class TwilioManager:
    def __init__(self):
        self.account_sid = os.getenv("TWILIO_ACCOUNT_SID")
        self.auth_token = os.getenv("TWILIO_AUTH_TOKEN")
        self.phone_number = os.getenv("TWILIO_PHONE_NUMBER")
        self.client = Client(self.account_sid, self.auth_token)

    def send_message(self, phone_number: str, message: str) -> None:
        self.client.messages.create(
            body=message,
            from_=self.phone_number,
            to=phone_number
        )

twilio_manager = TwilioManager()