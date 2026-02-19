import os
import shutil
import secrets 
from datetime import datetime, timedelta
from typing import Optional, List
from fastapi import FastAPI, HTTPException, Depends, APIRouter, UploadFile, File, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlmodel import SQLModel, Field, Session, create_engine, select
from sqlalchemy import func 
from passlib.context import CryptContext
from argon2 import PasswordHasher 
from jose import JWTError, jwt
from pydantic import BaseModel
import uvicorn

SECRET_KEY = "xxxxxxxxxxxxxxxxx" #这里写自己的随机秘钥
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7 

ph = PasswordHasher()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/token")

sqlite_file_name = "blog.db"
sqlite_url = f"sqlite:///{sqlite_file_name}"
engine = create_engine(sqlite_url, connect_args={"check_same_thread": False})

UPLOAD_DIR = "uploads"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# 数据库模型 
class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(index=True, unique=True)
    email: str = Field(index=True, unique=True)
    hashed_password: str
    avatar: str = Field(default="/default-avatar.png") 
    is_admin: bool = Field(default=False) 
    backup_codes: Optional[str] = None    
    title: Optional[str] = Field(default=None) 
    created_at: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M:%S"))

class CommentReply(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    content: str
    user_id: int = Field(foreign_key="user.id")
    comment_id: int = Field(foreign_key="comment.id")
    created_at: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M:%S"))

class Comment(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    content: str
    user_id: int = Field(foreign_key="user.id")
    likes: int = Field(default=0)
    created_at: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M:%S"))

class Thought(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    content: str = Field(max_length=500)
    created_at: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M:%S"))

class Post(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str
    content: str 
    tags: Optional[str] = None
    likes: int = Field(default=0)
    created_at: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M:%S"))

class Profile(SQLModel, table=True):
    id: int = Field(default=1, primary_key=True)
    name: str = "Blog Owner"  
    avatar: str = "/default-avatar.png"
    bio: str = "This is a cool blog." 
    bilibili: Optional[str] = ""
    github: Optional[str] = ""

class FriendLink(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    icon: str
    url: str
    description: Optional[str] = ""
    created_at: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d %H:%M:%S"))

# 响应模型
class DashboardStats(BaseModel):
    post_count: int
    thought_count: int
    comment_count: int
    user_count: int
    friend_count: int

class ReplyRead(BaseModel):
    id: int
    content: str
    created_at: str
    user_name: str
    user_avatar: str
    user_title: Optional[str] = None
    is_admin: bool = False 

class CommentRead(BaseModel):
    id: int
    content: str
    created_at: str
    user_name: str
    user_avatar: str
    user_title: Optional[str] = None
    is_admin: bool = False 
    likes: int
    replies: List[ReplyRead] = []

class UserRegister(BaseModel):
    username: str
    email: str
    password: str

class UserUpdate(BaseModel):
    username: Optional[str] = None
    password: Optional[str] = None
    avatar: Optional[str] = None

class AdminUpdateUser(BaseModel):
    avatar: Optional[str] = None
    title: Optional[str] = None

class Token(BaseModel):
    access_token: str
    token_type: str

class CommentCreate(BaseModel):
    content: str

class ReplyCreate(BaseModel):
    content: str

# 辅助函数 
def verify_password(plain_password, hashed_password):
    try: return ph.verify(hashed_password, plain_password)
    except: return False

def get_password_hash(password):
    return ph.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_session():
    with Session(engine) as session:
        yield session

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        if not session.get(Profile, 1):
            session.add(Profile(id=1))
            session.commit()

async def get_current_user(token: str = Depends(oauth2_scheme), session: Session = Depends(get_session)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None: raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = session.exec(select(User).where(User.username == username)).first()
    if user is None: raise credentials_exception
    return user

#路由
app = FastAPI()
#这里添加自己的域名（示例如下）
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://aaa.bbb.top",  #1
    "https://aaa.bbb.top"  #2
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins, 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

#Nginx 发过来的 /api/xxx
router = APIRouter(prefix="/api")

@router.post("/upload")
async def upload_image(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    file_location = f"{UPLOAD_DIR}/{file.filename}"
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    return {"url": f"/uploads/{file.filename}"}

# 统计接口
@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权访问")

    post_count = session.exec(select(func.count(Post.id))).one()
    thought_count = session.exec(select(func.count(Thought.id))).one()
    comment_count = session.exec(select(func.count(Comment.id))).one()
    user_count = session.exec(select(func.count(User.id)).where(User.is_admin == False)).one()
    friend_count = session.exec(select(func.count(FriendLink.id))).one()

    return {
        "post_count": post_count,
        "thought_count": thought_count,
        "comment_count": comment_count,
        "user_count": user_count,
        "friend_count": friend_count
    }

#Auth

@router.post("/auth/admin/register")
def register_admin(user_data: UserRegister, session: Session = Depends(get_session)):
    existing_admin = session.exec(select(User).where(User.is_admin == True)).first()
    if existing_admin:
        raise HTTPException(status_code=400, detail="系统管理员已存在，请直接登录")

    codes = [secrets.token_hex(4) for _ in range(5)]
    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=get_password_hash(user_data.password),
        avatar="/default-avatar.png",
        is_admin=True, 
        backup_codes=",".join(codes),
        title="Admin"
    )
    session.add(new_user); session.commit()
    return {"msg": "管理员注册成功", "backup_codes": codes}

@router.post("/auth/register")
def register_guest(user_data: UserRegister, session: Session = Depends(get_session)):
    if session.exec(select(User).where(User.username == user_data.username)).first():
        raise HTTPException(status_code=400, detail="用户名已存在")
        
    new_user = User(
        username=user_data.username,
        email=user_data.email,
        hashed_password=get_password_hash(user_data.password),
        avatar="/default-avatar.png",
        is_admin=False, 
        backup_codes=None,
        title="萌新"
    )
    session.add(new_user); session.commit()
    return {"msg": "注册成功"}

@router.post("/auth/token", response_model=Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.username == form_data.username)).first()
    if not user: raise HTTPException(status_code=400, detail="用户不存在")
    
    is_valid = False
    if verify_password(form_data.password, user.hashed_password):
        is_valid = True
    elif user.is_admin and user.backup_codes:
        current_codes = user.backup_codes.split(",")
        if form_data.password in current_codes:
            is_valid = True
            current_codes.remove(form_data.password)
            user.backup_codes = ",".join(current_codes)
            session.add(user); session.commit()

    if not is_valid:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="密码或备用码错误", headers={"WWW-Authenticate": "Bearer"})
    
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/auth/me")
def read_users_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "avatar": current_user.avatar,
        "is_admin": current_user.is_admin,
        "title": current_user.title
    }

@router.post("/auth/update")
def update_user_profile(data: UserUpdate, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if data.username:
        existing = session.exec(select(User).where(User.username == data.username)).first()
        if existing and existing.id != current_user.id: raise HTTPException(status_code=400, detail="用户名已存在")
        current_user.username = data.username
    if data.password: current_user.hashed_password = get_password_hash(data.password)
    if data.avatar: current_user.avatar = data.avatar
    session.add(current_user); session.commit(); session.refresh(current_user)
    return current_user

#游客管理
@router.get("/users")
def get_all_users(current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin: raise HTTPException(status_code=403, detail="无权访问")
    users = session.exec(select(User).where(User.is_admin == False)).all()
    return users

@router.put("/users/{user_id}")
def update_user_by_admin(user_id: int, data: AdminUpdateUser, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin: raise HTTPException(status_code=403, detail="无权访问")
    target_user = session.get(User, user_id)
    if not target_user: raise HTTPException(status_code=404, detail="用户不存在")
    if data.avatar: target_user.avatar = data.avatar
    if data.title is not None: target_user.title = data.title
    session.add(target_user); session.commit()
    return {"ok": True}

#留言板

@router.get("/comments", response_model=List[CommentRead])
def get_comments(session: Session = Depends(get_session)):
    comments = session.exec(select(Comment).order_by(Comment.id.desc())).all()
    result = []
    for c in comments:
        user = session.get(User, c.user_id)
        u_name = user.username if user else "未知用户"
        u_avatar = user.avatar if user else "/default-avatar.png"
        u_title = user.title if user else None
        u_is_admin = user.is_admin if user else False 

        replies = session.exec(select(CommentReply).where(CommentReply.comment_id == c.id).order_by(CommentReply.id)).all()
        replies_data = []
        for r in replies:
            r_user = session.get(User, r.user_id)
            replies_data.append(ReplyRead(
                id=r.id,
                content=r.content,
                created_at=r.created_at,
                user_name=r_user.username if r_user else "未知用户",
                user_avatar=r_user.avatar if r_user else "/default-avatar.png",
                user_title=r_user.title if r_user else None,
                is_admin=r_user.is_admin if r_user else False 
            ))
        result.append(CommentRead(
            id=c.id,
            content=c.content,
            created_at=c.created_at,
            user_name=u_name,
            user_avatar=u_avatar,
            user_title=u_title,
            is_admin=u_is_admin,
            likes=c.likes,
            replies=replies_data
        ))
    return result

@router.post("/comments")
def create_comment(data: CommentCreate, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    new_comment = Comment(content=data.content, user_id=current_user.id)
    session.add(new_comment); session.commit()
    return {"msg": "留言成功"}

@router.post("/comments/{comment_id}/like")
def like_comment(comment_id: int, session: Session = Depends(get_session)):
    c = session.get(Comment, comment_id)
    if c: c.likes += 1; session.add(c); session.commit()
    return {"ok": True, "likes": c.likes}

@router.post("/comments/{comment_id}/reply")
def reply_comment(comment_id: int, data: ReplyCreate, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    c = session.get(Comment, comment_id)
    if not c: raise HTTPException(status_code=404, detail="留言不存在")
    new_reply = CommentReply(content=data.content, user_id=current_user.id, comment_id=comment_id)
    session.add(new_reply); session.commit()
    return {"msg": "回复成功"}

@router.delete("/comments/{comment_id}")
def delete_comment(comment_id: int, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权删除评论")
        
    replies = session.exec(select(CommentReply).where(CommentReply.comment_id == comment_id)).all()
    for r in replies: session.delete(r)
    comment = session.get(Comment, comment_id)
    if not comment: raise HTTPException(status_code=404, detail="留言不存在")
    session.delete(comment); session.commit()
    return {"ok": True}

@router.delete("/comments/reply/{reply_id}")
def delete_reply(reply_id: int, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权删除回复")

    reply = session.get(CommentReply, reply_id)
    if not reply: raise HTTPException(status_code=404, detail="回复不存在")
    session.delete(reply); session.commit()
    return {"ok": True}

#其他
@router.get("/friends", response_model=List[FriendLink])
def get_friends(session: Session = Depends(get_session)):
    return session.exec(select(FriendLink).order_by(FriendLink.id)).all()

@router.post("/friends")
def create_friend(link: FriendLink, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权操作")
    session.add(link); session.commit()
    return link

@router.delete("/friends/{id}")
def delete_friend(id: int, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权操作")
    link = session.get(FriendLink, id)
    if link: session.delete(link); session.commit()
    return {"ok": True}

@router.get("/profile", response_model=Profile)
def get_profile(session: Session = Depends(get_session)):
    p = session.get(Profile, 1)
    if not p: p = Profile(id=1); session.add(p); session.commit()
    return p

@router.post("/profile")
def update_profile(data: Profile, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权操作")
    p = session.get(Profile, 1); 
    if not p: p = Profile(id=1)
    p.name = data.name; p.avatar = data.avatar; p.bio = data.bio; p.bilibili = data.bilibili; p.github = data.github
    session.add(p); session.commit()
    return p

@router.get("/posts", response_model=List[Post])
def read_posts(session: Session = Depends(get_session)):
    return session.exec(select(Post).order_by(Post.id.desc())).all()

@router.get("/posts/{post_id}", response_model=Post)
def read_post(post_id: int, session: Session = Depends(get_session)):
    return session.get(Post, post_id)

@router.post("/posts")
def create_post(post: Post, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权操作")
    session.add(post); session.commit()
    return post

@router.delete("/posts/{post_id}")
def delete_post(post_id: int, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权操作")
    post = session.get(Post, post_id)
    if not post: raise HTTPException(status_code=404, detail="文章不存在")
    session.delete(post); session.commit()
    return {"ok": True}

@router.put("/posts/{post_id}")
def update_post(post_id: int, post_data: Post, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权操作")
    post = session.get(Post, post_id)
    if not post: raise HTTPException(status_code=404, detail="文章不存在")
    post.title = post_data.title
    post.content = post_data.content
    post.tags = post_data.tags
    session.add(post); session.commit()
    return post

@router.post("/posts/{post_id}/like")
def like_post(post_id: int, session: Session = Depends(get_session)):
    p = session.get(Post, post_id)
    if p: p.likes += 1; session.add(p); session.commit()
    return p

@router.get("/thoughts", response_model=List[Thought])
def read_thoughts(session: Session = Depends(get_session)):
    return session.exec(select(Thought).order_by(Thought.id.desc())).all()

@router.post("/thoughts")
def create_thought(t: Thought, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权操作")
    session.add(t); session.commit()
    return t

@router.delete("/thoughts/{id}")
def delete_thought(id: int, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="无权操作")
    t = session.get(Thought, id)
    if t: session.delete(t); session.commit()
    return {"ok": True}

app.include_router(router)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

#本地测试后台命令
#uvicorn main:app --reload