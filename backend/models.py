from sqlalchemy import Column, Integer, String, Text, DateTime
from database import Base
import datetime


class BlogPost(Base): 
    __tablename__ = "posts"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True) 
    content = Column(Text) 
    created_at = Column(DateTime, default=datetime.datetime.now) 

    tags = Column(String, default="") 
    created_at = Column(DateTime, default=datetime.datetime.now)