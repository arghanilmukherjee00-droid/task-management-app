from pydantic import BaseModel, EmailStr

class UserSchema(BaseModel):
    name : str
    username : str 
    password : str 
    email : EmailStr 
    mobile : str  


class UserResponseSchema(BaseModel):
    name : str
    username : str  
    email : str 
    mobile : str  
    id : int 


class LoginSchema(BaseModel):
    username : str 
    password : str 