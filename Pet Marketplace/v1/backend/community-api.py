from typing import List, Optional
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_

from app.core.database import get_db
from app.api.deps import get_current_user, PaginationParams
from app.models.community import Post, Comment, Like, Tag, Event
from app.models.breeder import User
from app.schemas.community import (
    PostCreate, PostUpdate, PostResponse,
    CommentCreate, CommentResponse,
    EventCreate, EventResponse,
    TrendingTopic
)

router = APIRouter()


@router.get("/posts", response_model=List[PostResponse])
async def get_community_posts(
    category: Optional[str] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
    trending: bool = False,
    pagination: PaginationParams = Depends(),
    db: Session = Depends(get_db)
):
    """Get community posts with filters"""
    query = db.query(Post).filter(Post.is_active == True)
    
    # Filter by category
    if category:
        query = query.filter(Post.category == category)
    
    # Filter by tag
    if tag:
        query = query.join(Post.tags).filter(Tag.name == tag)
    
    # Search in title and content
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                Post.title.ilike(search_term),
                Post.content.ilike(search_term)
            )
        )
    
    # Get trending posts (most engagement in last 7 days)
    if trending:
        week_ago = datetime.utcnow() - timedelta(days=7)
        query = query.filter(Post.created_at >= week_ago)
        query = query.order_by(
            (Post.likes_count + Post.comments_count * 2 + Post.shares_count * 3).desc()
        )
    else:
        # Default ordering by creation date
        query = query.order_by(Post.created_at.desc())
    
    # Apply pagination
    posts = query.offset(pagination.skip).limit(pagination.limit).all()
    
    return posts


@router.post("/posts", response_model=PostResponse)
async def create_post(
    post_data: PostCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new community post"""
    # Create post
    post = Post(
        author_id=current_user.id,
        **post_data.dict(exclude={"tags", "images"})
    )
    
    # Handle tags
    if post_data.tags:
        for tag_name in post_data.tags:
            # Get or create tag
            tag = db.query(Tag).filter(Tag.name == tag_name.lower()).first()
            if not tag:
                tag = Tag(name=tag_name.lower())
                db.add(tag)
            post.tags.append(tag)
    
    db.add(post)
    db.commit()
    db.refresh(post)
    
    return post


@router.get("/posts/{post_id}", response_model=PostResponse)
async def get_post(
    post_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific post"""
    post = db.query(Post).filter(
        Post.id == post_id,
        Post.is_active == True
    ).first()
    
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    # Increment view count
    post.views_count += 1
    db.commit()
    
    return post


@router.put("/posts/{post_id}", response_model=PostResponse)
async def update_post(
    post_id: int,
    post_update: PostUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a post (author only)"""
    post = db.query(Post).filter(
        Post.id == post_id,
        Post.author_id == current_user.id
    ).first()
    
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found or you don't have permission"
        )
    
    update_data = post_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        if field != "tags":
            setattr(post, field, value)
    
    # Update tags if provided
    if "tags" in update_data and update_data["tags"] is not None:
        post.tags.clear()
        for tag_name in update_data["tags"]:
            tag = db.query(Tag).filter(Tag.name == tag_name.lower()).first()
            if not tag:
                tag = Tag(name=tag_name.lower())
                db.add(tag)
            post.tags.append(tag)
    
    post.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(post)
    
    return post


@router.delete("/posts/{post_id}")
async def delete_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a post (soft delete)"""
    post = db.query(Post).filter(
        Post.id == post_id,
        Post.author_id == current_user.id
    ).first()
    
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found or you don't have permission"
        )
    
    post.is_active = False
    db.commit()
    
    return {"message": "Post deleted successfully"}


@router.post("/posts/{post_id}/like")
async def toggle_like(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Toggle like on a post"""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    # Check if already liked
    like = db.query(Like).filter(
        Like.post_id == post_id,
        Like.user_id == current_user.id
    ).first()
    
    if like:
        # Unlike
        db.delete(like)
        post.likes_count -= 1
        liked = False
    else:
        # Like
        like = Like(post_id=post_id, user_id=current_user.id)
        db.add(like)
        post.likes_count += 1
        liked = True
    
    db.commit()
    
    return {
        "liked": liked,
        "likes_count": post.likes_count
    }


@router.post("/posts/{post_id}/share")
async def share_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Record a share action"""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    post.shares_count += 1
    db.commit()
    
    return {"shares_count": post.shares_count}


@router.get("/posts/{post_id}/comments", response_model=List[CommentResponse])
async def get_post_comments(
    post_id: int,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """Get comments for a post"""
    comments = db.query(Comment).filter(
        Comment.post_id == post_id,
        Comment.is_active == True
    ).order_by(Comment.created_at.desc()).offset(skip).limit(limit).all()
    
    return comments


@router.post("/posts/{post_id}/comments", response_model=CommentResponse)
async def create_comment(
    post_id: int,
    comment_data: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add a comment to a post"""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    comment = Comment(
        post_id=post_id,
        author_id=current_user.id,
        content=comment_data.content,
        parent_id=comment_data.parent_id
    )
    
    db.add(comment)
    post.comments_count += 1
    db.commit()
    db.refresh(comment)
    
    return comment


@router.get("/trending", response_model=List[TrendingTopic])
async def get_trending_topics(
    days: int = 7,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get trending topics based on recent activity"""
    since_date = datetime.utcnow() - timedelta(days=days)
    
    # Query to get most used tags in recent posts
    trending = db.query(
        Tag.name,
        func.count(Post.id).label('post_count')
    ).join(
        Post.tags
    ).filter(
        Post.created_at >= since_date,
        Post.is_active == True
    ).group_by(
        Tag.name
    ).order_by(
        func.count(Post.id).desc()
    ).limit(limit).all()
    
    return [
        TrendingTopic(tag=f"#{topic[0]}", posts=topic[1])
        for topic in trending
    ]


@router.get("/events", response_model=List[EventResponse])
async def get_upcoming_events(
    location: Optional[str] = None,
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get upcoming community events"""
    query = db.query(Event).filter(
        Event.date >= datetime.utcnow(),
        Event.is_active == True
    )
    
    if location:
        query = query.filter(Event.location.ilike(f"%{location}%"))
    
    events = query.order_by(Event.date.asc()).offset(skip).limit(limit).all()
    
    return events


@router.post("/events", response_model=EventResponse)
async def create_event(
    event_data: EventCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new community event (verified users only)"""
    if not current_user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only verified users can create events"
        )
    
    event = Event(
        organizer_id=current_user.id,
        **event_data.dict()
    )
    
    db.add(event)
    db.commit()
    db.refresh(event)
    
    return event


@router.post("/events/{event_id}/attend")
async def toggle_event_attendance(
    event_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Toggle attendance for an event"""
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Check if already attending
    if current_user in event.attendees:
        event.attendees.remove(current_user)
        attending = False
    else:
        event.attendees.append(current_user)
        attending = True
    
    db.commit()
    
    return {
        "attending": attending,
        "attendees_count": len(event.attendees)
    }


@router.get("/contributors")
async def get_expert_contributors(
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get top expert contributors"""
    # Get users with most helpful posts
    contributors = db.query(
        User,
        func.count(Post.id).label('post_count'),
        func.sum(Post.likes_count).label('total_likes')
    ).join(
        Post, Post.author_id == User.id
    ).filter(
        User.is_verified == True,
        Post.is_active == True
    ).group_by(
        User.id
    ).order_by(
        (func.count(Post.id) + func.sum(Post.likes_count)).desc()
    ).limit(limit).all()
    
    return [
        {
            "id": user.id,
            "name": user.name,
            "avatar": user.avatar,
            "role": user.role,
            "posts": post_count,
            "total_likes": total_likes or 0
        }
        for user, post_count, total_likes in contributors
    ]


@router.post("/posts/{post_id}/report")
async def report_post(
    post_id: int,
    reason: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Report a post for moderation"""
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    # TODO: Implement report system
    
    return {"message": "Post reported successfully"}