# backend/app/api/v1/websocket.py
from typing import Dict, List, Any
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query
from sqlalchemy.orm import Session
import json
import asyncio
from datetime import datetime

from app.api import deps
from app.core.websocket import ConnectionManager

router = APIRouter()
manager = ConnectionManager()


@router.websocket("/ws/{user_type}/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    user_type: str,
    user_id: int,
    token: str = Query(...)
):
    """WebSocket endpoint for real-time communication"""
    # Validate token
    try:
        # In production, validate JWT token here
        await manager.connect(websocket, user_type, user_id)
        
        # Send initial connection message
        await manager.send_personal_message(
            {
                "type": "connection",
                "status": "connected",
                "timestamp": datetime.utcnow().isoformat()
            },
            websocket
        )
        
        # Keep connection alive
        try:
            while True:
                # Receive message from client
                data = await websocket.receive_text()
                message = json.loads(data)
                
                # Handle different message types
                await handle_message(message, user_type, user_id, websocket)
                
        except WebSocketDisconnect:
            manager.disconnect(websocket, user_type, user_id)
            
            # Notify others about disconnection if needed
            if user_type == "breeder":
                await manager.broadcast_to_group(
                    "admin",
                    {
                        "type": "breeder_offline",
                        "breeder_id": user_id,
                        "timestamp": datetime.utcnow().isoformat()
                    }
                )
                
    except Exception as e:
        await websocket.close(code=1008, reason=str(e))


async def handle_message(
    message: Dict[str, Any],
    user_type: str,
    user_id: int,
    websocket: WebSocket
):
    """Handle different types of WebSocket messages"""
    message_type = message.get("type")
    
    if message_type == "ping":
        # Simple ping/pong for keeping connection alive
        await manager.send_personal_message(
            {"type": "pong", "timestamp": datetime.utcnow().isoformat()},
            websocket
        )
    
    elif message_type == "chat_message":
        # Handle chat messages between users
        recipient_type = message.get("recipient_type")
        recipient_id = message.get("recipient_id")
        content = message.get("content")
        
        chat_message = {
            "type": "chat_message",
            "sender_type": user_type,
            "sender_id": user_id,
            "content": content,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Send to recipient if online
        await manager.send_to_user(recipient_type, recipient_id, chat_message)
        
        # Send confirmation to sender
        await manager.send_personal_message(
            {
                "type": "message_sent",
                "message_id": message.get("id"),
                "timestamp": datetime.utcnow().isoformat()
            },
            websocket
        )
    
    elif message_type == "typing":
        # Handle typing indicators
        recipient_type = message.get("recipient_type")
        recipient_id = message.get("recipient_id")
        
        await manager.send_to_user(
            recipient_type,
            recipient_id,
            {
                "type": "typing",
                "sender_type": user_type,
                "sender_id": user_id,
                "is_typing": message.get("is_typing", True)
            }
        )
    
    elif message_type == "order_update" and user_type in ["breeder", "seller"]:
        # Handle order status updates
        order_id = message.get("order_id")
        status = message.get("status")
        buyer_id = message.get("buyer_id")
        
        # Notify buyer
        await manager.send_to_user(
            "buyer",
            buyer_id,
            {
                "type": "order_update",
                "order_id": order_id,
                "status": status,
                "timestamp": datetime.utcnow().isoformat()
            }
        )
        
        # Notify admins
        await manager.broadcast_to_group(
            "admin",
            {
                "type": "order_update",
                "order_id": order_id,
                "status": status,
                "user_type": user_type,
                "user_id": user_id,
                "timestamp": datetime.utcnow().isoformat()
            }
        )
    
    elif message_type == "price_update" and user_type in ["breeder", "seller"]:
        # Handle price updates for items
        item_type = message.get("item_type")  # pet or product
        item_id = message.get("item_id")
        old_price = message.get("old_price")
        new_price = message.get("new_price")
        
        # Broadcast to all connected buyers
        await manager.broadcast_to_group(
            "buyer",
            {
                "type": "price_update",
                "item_type": item_type,
                "item_id": item_id,
                "old_price": old_price,
                "new_price": new_price,
                "timestamp": datetime.utcnow().isoformat()
            }
        )
    
    elif message_type == "inquiry" and user_type == "buyer":
        # Handle buyer inquiries
        item_type = message.get("item_type")
        item_id = message.get("item_id")
        breeder_id = message.get("breeder_id")
        seller_id = message.get("seller_id")
        inquiry_text = message.get("text")
        
        inquiry_data = {
            "type": "new_inquiry",
            "buyer_id": user_id,
            "item_type": item_type,
            "item_id": item_id,
            "text": inquiry_text,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Send to breeder or seller
        if breeder_id:
            await manager.send_to_user("breeder", breeder_id, inquiry_data)
        elif seller_id:
            await manager.send_to_user("seller", seller_id, inquiry_data)


# Notification endpoints
@router.post("/notify/order-status")
async def notify_order_status(
    order_id: int,
    status: str,
    buyer_id: int,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_user)
):
    """Send order status notification"""
    notification = {
        "type": "order_status_change",
        "order_id": order_id,
        "status": status,
        "timestamp": datetime.utcnow().isoformat()
    }
    
    await manager.send_to_user("buyer", buyer_id, notification)
    
    return {"message": "Notification sent"}


@router.post("/notify/payment-received")
async def notify_payment_received(
    order_id: int,
    amount: float,
    user_type: str,
    user_id: int,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_admin_user)
):
    """Notify user about payment received"""
    notification = {
        "type": "payment_received",
        "order_id": order_id,
        "amount": amount,
        "timestamp": datetime.utcnow().isoformat()
    }
    
    await manager.send_to_user(user_type, user_id, notification)
    
    return {"message": "Payment notification sent"}


@router.post("/notify/license-status")
async def notify_license_status(
    breeder_id: int,
    status: str,
    reason: str = None,
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_admin_user)
):
    """Notify breeder about license status change"""
    notification = {
        "type": "license_status_change",
        "status": status,
        "reason": reason,
        "timestamp": datetime.utcnow().isoformat()
    }
    
    await manager.send_to_user("breeder", breeder_id, notification)
    
    return {"message": "License notification sent"}


@router.post("/broadcast/announcement")
async def broadcast_announcement(
    message: str,
    user_types: List[str],
    db: Session = Depends(deps.get_db),
    current_user = Depends(deps.get_current_admin_user)
):
    """Broadcast announcement to specific user types"""
    announcement = {
        "type": "announcement",
        "message": message,
        "timestamp": datetime.utcnow().isoformat()
    }
    
    for user_type in user_types:
        await manager.broadcast_to_group(user_type, announcement)
    
    return {"message": f"Announcement sent to {', '.join(user_types)}"}


# WebSocket connection manager implementation
# backend/app/core/websocket.py
from typing import Dict, List, Set
from fastapi import WebSocket
import json


class ConnectionManager:
    def __init__(self):
        # Store active connections by user type and user id
        self.active_connections: Dict[str, Dict[int, WebSocket]] = {
            "buyer": {},
            "breeder": {},
            "seller": {},
            "admin": {}
        }
        
        # Store user presence
        self.online_users: Dict[str, Set[int]] = {
            "buyer": set(),
            "breeder": set(),
            "seller": set(),
            "admin": set()
        }
    
    async def connect(self, websocket: WebSocket, user_type: str, user_id: int):
        """Accept new connection"""
        await websocket.accept()
        
        if user_type not in self.active_connections:
            self.active_connections[user_type] = {}
            self.online_users[user_type] = set()
        
        self.active_connections[user_type][user_id] = websocket
        self.online_users[user_type].add(user_id)
        
        # Notify others about new user online
        await self.broadcast_user_status(user_type, user_id, "online")
    
    def disconnect(self, websocket: WebSocket, user_type: str, user_id: int):
        """Remove connection"""
        if user_type in self.active_connections:
            if user_id in self.active_connections[user_type]:
                del self.active_connections[user_type][user_id]
                self.online_users[user_type].discard(user_id)
                
                # Notify others about user offline
                asyncio.create_task(
                    self.broadcast_user_status(user_type, user_id, "offline")
                )
    
    async def send_personal_message(self, message: dict, websocket: WebSocket):
        """Send message to specific websocket"""
        await websocket.send_text(json.dumps(message))
    
    async def send_to_user(self, user_type: str, user_id: int, message: dict):
        """Send message to specific user if online"""
        if (user_type in self.active_connections and 
            user_id in self.active_connections[user_type]):
            websocket = self.active_connections[user_type][user_id]
            await websocket.send_text(json.dumps(message))
    
    async def broadcast_to_group(self, user_type: str, message: dict):
        """Broadcast message to all users of a specific type"""
        if user_type in self.active_connections:
            disconnected = []
            
            for user_id, websocket in self.active_connections[user_type].items():
                try:
                    await websocket.send_text(json.dumps(message))
                except:
                    disconnected.append(user_id)
            
            # Clean up disconnected connections
            for user_id in disconnected:
                self.disconnect(websocket, user_type, user_id)
    
    async def broadcast_user_status(self, user_type: str, user_id: int, status: str):
        """Broadcast user online/offline status"""
        status_message = {
            "type": "user_status",
            "user_type": user_type,
            "user_id": user_id,
            "status": status,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Notify all admins
        await self.broadcast_to_group("admin", status_message)
        
        # Notify relevant users based on type
        if user_type == "breeder":
            # Notify buyers who might be interested
            await self.broadcast_to_group("buyer", status_message)
        elif user_type == "buyer":
            # Notify breeders and sellers
            await self.broadcast_to_group("breeder", status_message)
            await self.broadcast_to_group("seller", status_message)
    
    def get_online_users(self, user_type: str = None) -> Dict[str, List[int]]:
        """Get list of online users"""
        if user_type:
            return {user_type: list(self.online_users.get(user_type, set()))}
        
        return {
            user_type: list(users)
            for user_type, users in self.online_users.items()
        }