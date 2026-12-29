from pydantic import BaseModel, EmailStr, field_validator
import re

class UserSchema(BaseModel):
    name : str
    username : str 
    password : str 
    email : EmailStr 
    mobile : str  

    @field_validator("mobile")
    @classmethod
    def validate_mobile(cls, value: str) -> str:
        # Remove spaces, hyphens, or leading +91 / 91 if someone types them
        cleaned = re.sub(r"[\s\-()]", "", value)
        if cleaned.startswith("+91"):
            cleaned = cleaned[3:]
        elif len(cleaned) == 12 and cleaned.startswith("91"):
            cleaned = cleaned[2:]

        if not re.fullmatch(r"[6-9]\d{9}", cleaned):
            raise ValueError("Enter a valid 10-digit mobile number starting with 6-9")

        # Optional: reject all identical digits like 9999999999
        if len(set(cleaned)) == 1:
            raise ValueError("Invalid mobile number")

        return cleaned


class UserResponseSchema(BaseModel):
    name : str
    username : str  
    email : str 
    mobile : str  
    id : int 


class LoginSchema(BaseModel):
    username : str 
    password : str 