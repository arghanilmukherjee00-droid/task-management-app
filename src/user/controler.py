from fastapi import HTTPException, status, Request, BackgroundTasks
from src.user.dtos import UserSchema, LoginSchema
from sqlalchemy.orm import Session
from src.user.models import UserModel
from pwdlib import PasswordHash
from src.utils.settings import settings
from datetime import datetime, timedelta, timezone
import jwt
from jwt import InvalidTokenError
from src.utils.mail import send_email

password_hash = PasswordHash.recommended()

def get_password_hash(password):
    return password_hash.hash(password)

def verify_password(plain_password, hashed_password):
    return password_hash.verify(plain_password, hashed_password)

async def register(body: UserSchema, db: Session, bg_task: BackgroundTasks):
    email = body.email.strip().lower()

    is_user = db.query(UserModel).filter(UserModel.username == body.username).first()

    if is_user :
        raise HTTPException(400, detail="Username already exists..")
    

    is_user = db.query(UserModel).filter(UserModel.email == email).first()
    
    if is_user :
        raise HTTPException(400, detail="Email address already exists..")
    

    is_user = db.query(UserModel).filter(UserModel.mobile == body.mobile).first()
    
    if is_user :
        raise HTTPException(400, detail="Mobile number already exists..")

    hash_password = get_password_hash(body.password)

    new_user = UserModel(
        name = body.name,
        username = body.username,
        hash_password = hash_password,
        email = body.email,
        mobile = body.mobile
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    bg_task.add_task(send_email, [new_user.email])
    
    return new_user


def login_user(body: LoginSchema, db: Session):
    user = db.query(UserModel).filter(UserModel.username == body.username).first()

    if (not user) or (not verify_password(body.password, user.hash_password)):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Username Or Password") 

    exp_time = datetime.now(timezone.utc) + timedelta(hours=settings.EXP_TIME)
    print(exp_time)

    token = jwt.encode({"_id": user.id, "exp": exp_time}, settings.SECRET_KEY, settings.ALGORITHM)   
    
    return {"token": token}


def is_authenticated(request: Request, db: Session):
    try:

        token = request.headers.get("authorization")

        if not token:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="You are unauthorized")

        token = token.split(" ")[-1]
        data = jwt.decode(token, settings.SECRET_KEY, settings.ALGORITHM)


        user_id = data.get("_id")
        
        user = db.query(UserModel).filter(UserModel.id == user_id).first()

        if not user:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="You are unauthorized")

        return user

    except InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="You are unauthorized")
