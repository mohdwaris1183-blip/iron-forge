from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import logging
import uuid
import secrets
import bcrypt
import jwt
import asyncio
import resend
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Literal
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout,
    CheckoutSessionResponse,
    CheckoutStatusResponse,
    CheckoutSessionRequest,
)
from emails import send_email, contact_autoreply_html, newsletter_welcome_html, booking_confirmation_html

# ------------------------------------------------------------------
# Config & DB
# ------------------------------------------------------------------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_ALGORITHM = "HS256"
JWT_SECRET = os.environ['JWT_SECRET']

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("ironforge")

app = FastAPI(title="IronForge Gym API")
api = APIRouter(prefix="/api")


# ------------------------------------------------------------------
# Helpers
# ------------------------------------------------------------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(minutes=60 * 12),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=14),
        "type": "refresh",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def set_auth_cookies(response: Response, access_token: str, refresh_token: str):
    response.set_cookie("access_token", access_token, httponly=True, secure=True, samesite="none", max_age=60 * 60 * 12, path="/")
    response.set_cookie("refresh_token", refresh_token, httponly=True, secure=True, samesite="none", max_age=60 * 60 * 24 * 14, path="/")


def clear_auth_cookies(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ------------------------------------------------------------------
# Models
# ------------------------------------------------------------------
class UserOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    role: str = "member"
    membership_tier: Optional[str] = None
    created_at: str


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str = Field(min_length=1)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class BookingCreate(BaseModel):
    class_id: str
    schedule_day: str  # e.g. "Monday"
    schedule_time: str  # e.g. "06:00"


class NewsletterIn(BaseModel):
    email: EmailStr


class ContactIn(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = ""
    interest: Optional[str] = ""
    message: str


class CheckoutIn(BaseModel):
    tier: Literal["basic", "standard", "premium"]
    billing: Literal["monthly", "annual"]
    origin_url: str


# ------------------------------------------------------------------
# Membership packages (server-side fixed prices)
# ------------------------------------------------------------------
MEMBERSHIP_PACKAGES = {
    ("basic", "monthly"): {"amount": 29.00, "name": "Basic Monthly"},
    ("basic", "annual"): {"amount": 290.00, "name": "Basic Annual"},
    ("standard", "monthly"): {"amount": 59.00, "name": "Standard Monthly"},
    ("standard", "annual"): {"amount": 590.00, "name": "Standard Annual"},
    ("premium", "monthly"): {"amount": 99.00, "name": "Premium Monthly"},
    ("premium", "annual"): {"amount": 990.00, "name": "Premium Annual"},
}


# ------------------------------------------------------------------
# Seed Data
# ------------------------------------------------------------------
CLASSES_SEED = [
    {"id": "cls-hiit", "name": "HIIT Inferno", "category": "HIIT", "duration": 45, "intensity": 5,
     "trainer": "Marcus Steel", "description": "High-intensity interval training that burns up to 800 calories. Sprints, plyometrics and combat-grade conditioning.",
     "calories": 750, "image": "https://images.unsplash.com/photo-1605296867304-46d5465a13f1?crop=entropy&cs=srgb&fm=jpg&w=940"},
    {"id": "cls-strength", "name": "Iron Strength", "category": "Strength", "duration": 60, "intensity": 4,
     "trainer": "Elena Voss", "description": "Compound lifts and progressive overload. Build raw power with squats, deadlifts and presses under expert coaching.",
     "calories": 520, "image": "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?crop=entropy&cs=srgb&fm=jpg&w=940"},
    {"id": "cls-yoga", "name": "Power Yoga", "category": "Yoga", "duration": 60, "intensity": 2,
     "trainer": "Anika Rao", "description": "Vinyasa flow that builds flexibility, mobility and core stability. Recover stronger, move freer.",
     "calories": 320, "image": "https://images.unsplash.com/photo-1548690312-e3b507d8c110?crop=entropy&cs=srgb&fm=jpg&w=940"},
    {"id": "cls-boxing", "name": "Combat Boxing", "category": "Boxing", "duration": 50, "intensity": 5,
     "trainer": "Diego Cruz", "description": "Pad work, footwork and conditioning drills. Train like a fighter, leave like a champion.",
     "calories": 680, "image": "https://images.pexels.com/photos/10960029/pexels-photo-10960029.jpeg?auto=compress&cs=tinysrgb&w=940"},
    {"id": "cls-cardio", "name": "Endurance Cardio", "category": "Cardio", "duration": 45, "intensity": 3,
     "trainer": "Marcus Steel", "description": "Treadmill, rower and bike intervals that push your VO2 max higher every session.",
     "calories": 580, "image": "https://images.unsplash.com/photo-1637430308606-86576d8fef3c?crop=entropy&cs=srgb&fm=jpg&w=940"},
    {"id": "cls-mobility", "name": "Mobility Reset", "category": "Yoga", "duration": 30, "intensity": 1,
     "trainer": "Anika Rao", "description": "Targeted joint mobility, breathwork and active recovery. Essential between intense training days.",
     "calories": 180, "image": "https://images.pexels.com/photos/136404/pexels-photo-136404.jpeg?auto=compress&cs=tinysrgb&w=940"},
]

TRAINERS_SEED = [
    {"id": "tr-marcus", "name": "Marcus Steel", "specialty": ["HIIT", "Cardio"], "years": 12,
     "bio": "Former Olympic conditioning coach. Marcus has trained 3 national champions and over 400 transformation clients.",
     "image": "https://images.pexels.com/photos/3912944/pexels-photo-3912944.jpeg?auto=compress&cs=tinysrgb&w=940",
     "certifications": ["NSCA-CSCS", "Precision Nutrition L2", "FMS Level 2"]},
    {"id": "tr-elena", "name": "Elena Voss", "specialty": ["Strength", "Powerlifting"], "years": 9,
     "bio": "IPF Elite-classified powerlifter. Elena builds programs that turn beginners into competitive lifters within 18 months.",
     "image": "https://images.unsplash.com/photo-1548690312-e3b507d8c110?crop=entropy&cs=srgb&fm=jpg&w=940",
     "certifications": ["NASM-CPT", "USAW Level 2", "StrongFirst SFG"]},
    {"id": "tr-diego", "name": "Diego Cruz", "specialty": ["Boxing", "Combat"], "years": 14,
     "bio": "Two-time Golden Gloves winner. Diego brings ring-tested fundamentals to every member, no matter the skill level.",
     "image": "https://images.pexels.com/photos/10960029/pexels-photo-10960029.jpeg?auto=compress&cs=tinysrgb&w=940",
     "certifications": ["USA Boxing Coach", "ACE-CPT", "Krav Maga Level 3"]},
    {"id": "tr-anika", "name": "Anika Rao", "specialty": ["Yoga", "Mobility"], "years": 8,
     "bio": "E-RYT 500 certified instructor specializing in athlete mobility, breathwork and injury prevention protocols.",
     "image": "https://images.unsplash.com/photo-1704223523169-52feeed90365?crop=entropy&cs=srgb&fm=jpg&w=940",
     "certifications": ["E-RYT 500", "Yoga Tune Up", "Animal Flow L1"]},
]

BLOG_SEED = [
    {"id": "blog-1", "title": "The 5-Rep Protocol That Doubled My Squat", "category": "Workouts",
     "excerpt": "How progressive overload combined with weekly deload weeks produced a 180lb to 365lb squat in 14 months.",
     "read_time": 6, "author": "Elena Voss", "published_at": "2026-01-12",
     "image": "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?crop=entropy&cs=srgb&fm=jpg&w=940"},
    {"id": "blog-2", "title": "Fueling The Fight: Nutrition For Combat Athletes", "category": "Nutrition",
     "excerpt": "A pre-fight macronutrient framework battle-tested across 30+ amateur and pro boxing camps.",
     "read_time": 8, "author": "Diego Cruz", "published_at": "2026-01-20",
     "image": "https://images.pexels.com/photos/10960029/pexels-photo-10960029.jpeg?auto=compress&cs=tinysrgb&w=940"},
    {"id": "blog-3", "title": "Why Recovery Isn't Optional Anymore", "category": "Mental Health",
     "excerpt": "Sleep, mobility and parasympathetic activation are the real performance multipliers most lifters skip.",
     "read_time": 5, "author": "Anika Rao", "published_at": "2026-02-02",
     "image": "https://images.unsplash.com/photo-1548690312-e3b507d8c110?crop=entropy&cs=srgb&fm=jpg&w=940"},
    {"id": "blog-4", "title": "From 245lbs To Stage: Aaron's 11-Month Cut", "category": "Success Stories",
     "excerpt": "A member case study on patience, calorie cycling and the mindset shift that finally made fat loss stick.",
     "read_time": 7, "author": "Marcus Steel", "published_at": "2026-02-08",
     "image": "https://images.unsplash.com/photo-1637430308606-86576d8fef3c?crop=entropy&cs=srgb&fm=jpg&w=940"},
]


async def seed_database():
    # users (admin + sample member)
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@ironforge.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "IronForge@2026")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "name": "Admin",
            "role": "admin",
            "membership_tier": "premium",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_password)}})

    member_email = "member@ironforge.com"
    existing_member = await db.users.find_one({"email": member_email})
    if existing_member is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": member_email,
            "password_hash": hash_password("Member@2026"),
            "name": "Sample Member",
            "role": "member",
            "membership_tier": "standard",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })

    # classes
    if await db.classes.count_documents({}) == 0:
        await db.classes.insert_many([dict(c) for c in CLASSES_SEED])
    # trainers
    if await db.trainers.count_documents({}) == 0:
        await db.trainers.insert_many([dict(t) for t in TRAINERS_SEED])
    # blog
    if await db.blog.count_documents({}) == 0:
        await db.blog.insert_many([dict(b) for b in BLOG_SEED])

    # indexes
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.classes.create_index("id", unique=True)
    await db.trainers.create_index("id", unique=True)
    await db.blog.create_index("id", unique=True)
    await db.payment_transactions.create_index("session_id")


# ------------------------------------------------------------------
# Auth endpoints
# ------------------------------------------------------------------
@api.post("/auth/register")
async def register(body: RegisterIn, response: Response):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": email,
        "password_hash": hash_password(body.password),
        "name": body.name,
        "role": "member",
        "membership_tier": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user_doc)
    access = create_access_token(user_id, email)
    refresh = create_refresh_token(user_id)
    set_auth_cookies(response, access, refresh)
    user_doc.pop("password_hash", None)
    user_doc.pop("_id", None)
    return {"user": user_doc, "access_token": access}


@api.post("/auth/login")
async def login(body: LoginIn, response: Response):
    email = body.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    access = create_access_token(user["id"], email)
    refresh = create_refresh_token(user["id"])
    set_auth_cookies(response, access, refresh)
    user.pop("password_hash", None)
    user.pop("_id", None)
    return {"user": user, "access_token": access}


@api.post("/auth/logout")
async def logout(response: Response):
    clear_auth_cookies(response)
    return {"ok": True}


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user


@api.post("/auth/refresh")
async def refresh_token(request: Request, response: Response):
    rt = request.cookies.get("refresh_token")
    if not rt:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(rt, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        access = create_access_token(user["id"], user["email"])
        response.set_cookie("access_token", access, httponly=True, secure=True, samesite="none", max_age=60 * 60 * 12, path="/")
        return {"access_token": access}
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")


# ------------------------------------------------------------------
# Content endpoints
# ------------------------------------------------------------------
@api.get("/classes")
async def list_classes(category: Optional[str] = None):
    query = {}
    if category and category.lower() != "all":
        query["category"] = category
    items = await db.classes.find(query, {"_id": 0}).to_list(200)
    return items


@api.get("/trainers")
async def list_trainers():
    return await db.trainers.find({}, {"_id": 0}).to_list(200)


@api.get("/blog")
async def list_blog(category: Optional[str] = None):
    query = {}
    if category and category.lower() != "all":
        query["category"] = category
    return await db.blog.find(query, {"_id": 0}).sort("published_at", -1).to_list(200)


# Sample weekly schedule
WEEKLY_SCHEDULE = [
    {"day": "Monday", "slots": [
        {"time": "06:00", "class_id": "cls-hiit"},
        {"time": "09:00", "class_id": "cls-yoga"},
        {"time": "12:00", "class_id": "cls-strength"},
        {"time": "18:00", "class_id": "cls-boxing"},
    ]},
    {"day": "Tuesday", "slots": [
        {"time": "06:00", "class_id": "cls-cardio"},
        {"time": "10:00", "class_id": "cls-mobility"},
        {"time": "17:00", "class_id": "cls-strength"},
        {"time": "19:00", "class_id": "cls-hiit"},
    ]},
    {"day": "Wednesday", "slots": [
        {"time": "07:00", "class_id": "cls-yoga"},
        {"time": "12:00", "class_id": "cls-hiit"},
        {"time": "17:00", "class_id": "cls-boxing"},
        {"time": "20:00", "class_id": "cls-cardio"},
    ]},
    {"day": "Thursday", "slots": [
        {"time": "06:00", "class_id": "cls-strength"},
        {"time": "10:00", "class_id": "cls-mobility"},
        {"time": "17:00", "class_id": "cls-hiit"},
        {"time": "19:00", "class_id": "cls-yoga"},
    ]},
    {"day": "Friday", "slots": [
        {"time": "06:00", "class_id": "cls-hiit"},
        {"time": "09:00", "class_id": "cls-cardio"},
        {"time": "18:00", "class_id": "cls-boxing"},
        {"time": "20:00", "class_id": "cls-strength"},
    ]},
    {"day": "Saturday", "slots": [
        {"time": "08:00", "class_id": "cls-strength"},
        {"time": "10:00", "class_id": "cls-boxing"},
        {"time": "12:00", "class_id": "cls-yoga"},
    ]},
    {"day": "Sunday", "slots": [
        {"time": "09:00", "class_id": "cls-mobility"},
        {"time": "11:00", "class_id": "cls-cardio"},
    ]},
]


@api.get("/schedule")
async def get_schedule():
    classes = {c["id"]: c for c in await db.classes.find({}, {"_id": 0}).to_list(200)}
    enriched = []
    for day in WEEKLY_SCHEDULE:
        slots = []
        for s in day["slots"]:
            cls = classes.get(s["class_id"])
            if cls:
                slots.append({**s, "class": cls})
        enriched.append({"day": day["day"], "slots": slots})
    return enriched


# ------------------------------------------------------------------
# Bookings
# ------------------------------------------------------------------
@api.post("/bookings")
async def create_booking(body: BookingCreate, user: dict = Depends(get_current_user)):
    cls = await db.classes.find_one({"id": body.class_id}, {"_id": 0})
    if not cls:
        raise HTTPException(status_code=404, detail="Class not found")
    booking_id = str(uuid.uuid4())
    doc = {
        "id": booking_id,
        "user_id": user["id"],
        "user_email": user["email"],
        "class_id": body.class_id,
        "class_name": cls["name"],
        "schedule_day": body.schedule_day,
        "schedule_time": body.schedule_time,
        "status": "confirmed",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.bookings.insert_one(doc)
    doc.pop("_id", None)
    first = (user.get("name") or "").split(" ")[0]
    asyncio.create_task(send_email(
        user["email"],
        f"Booked: {cls['name']} · {body.schedule_day} {body.schedule_time}",
        booking_confirmation_html(first, cls["name"], body.schedule_day, body.schedule_time, cls.get("trainer", "your coach")),
    ))
    return doc


@api.get("/bookings/me")
async def my_bookings(user: dict = Depends(get_current_user)):
    items = await db.bookings.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return items


@api.delete("/bookings/{booking_id}")
async def cancel_booking(booking_id: str, user: dict = Depends(get_current_user)):
    res = await db.bookings.delete_one({"id": booking_id, "user_id": user["id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {"ok": True}


# ------------------------------------------------------------------
# Newsletter & Contact
# ------------------------------------------------------------------
@api.post("/newsletter")
async def newsletter(body: NewsletterIn):
    email_addr = body.email.lower()
    await db.newsletter.update_one(
        {"email": email_addr},
        {"$set": {"email": email_addr, "created_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True,
    )
    asyncio.create_task(send_email(email_addr, "Welcome to The IronForge Briefing", newsletter_welcome_html()))
    return {"ok": True, "message": "Welcome to the IronForge briefing."}


@api.post("/contact")
async def contact(body: ContactIn):
    doc = body.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.contact_messages.insert_one(doc)
    doc.pop("_id", None)
    first = (body.name or "").split(" ")[0]
    asyncio.create_task(send_email(body.email, "We got your message — IronForge", contact_autoreply_html(first)))
    return {"ok": True, "message": "Message received. A coach will reach out within 24 hours."}


# ------------------------------------------------------------------
# Stripe Checkout
# ------------------------------------------------------------------
@api.post("/checkout/session")
async def create_checkout(body: CheckoutIn, request: Request):
    pkg = MEMBERSHIP_PACKAGES.get((body.tier, body.billing))
    if not pkg:
        raise HTTPException(status_code=400, detail="Invalid package")

    api_key = os.environ.get("STRIPE_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Stripe not configured")

    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)

    origin = body.origin_url.rstrip("/")
    success_url = f"{origin}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin}/membership"

    # Try to attach authenticated user (optional)
    user_email = None
    token = request.cookies.get("access_token")
    if token:
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
            user_email = payload.get("email")
        except Exception:
            user_email = None

    metadata = {
        "tier": body.tier,
        "billing": body.billing,
        "package_name": pkg["name"],
    }
    if user_email:
        metadata["user_email"] = user_email

    checkout_req = CheckoutSessionRequest(
        amount=float(pkg["amount"]),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata=metadata,
    )
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_req)

    await db.payment_transactions.insert_one({
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "amount": float(pkg["amount"]),
        "currency": "usd",
        "tier": body.tier,
        "billing": body.billing,
        "user_email": user_email,
        "payment_status": "initiated",
        "status": "open",
        "metadata": metadata,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })

    return {"url": session.url, "session_id": session.session_id}


@api.get("/checkout/status/{session_id}")
async def checkout_status(session_id: str):
    api_key = os.environ.get("STRIPE_API_KEY")
    txn = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    already_processed = txn and txn.get("payment_status") == "paid"

    # Try to fetch live status from Stripe; if the wrapper can't see the session yet
    # (eager polling, propagation lag, or test-key visibility), fall back to the
    # cached row so the frontend can keep polling without 500s.
    try:
        stripe_checkout = StripeCheckout(api_key=api_key, webhook_url="")
        status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
        live = {
            "status": status.status,
            "payment_status": status.payment_status,
            "amount_total": status.amount_total,
            "currency": status.currency,
            "metadata": status.metadata,
        }
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {
                "payment_status": live["payment_status"],
                "status": live["status"],
                "amount_total": live["amount_total"],
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }},
        )

        if live["payment_status"] == "paid" and not already_processed and txn and txn.get("user_email"):
            await db.users.update_one(
                {"email": txn["user_email"]},
                {"$set": {"membership_tier": txn.get("tier"), "billing_cycle": txn.get("billing")}},
            )
        return live
    except Exception as e:
        logger.warning(f"Stripe status retrieve failed for {session_id}: {e}")
        if txn:
            return {
                "status": txn.get("status", "open"),
                "payment_status": txn.get("payment_status", "unpaid"),
                "amount_total": txn.get("amount_total", int(float(txn.get("amount", 0)) * 100)),
                "currency": txn.get("currency", "usd"),
                "metadata": txn.get("metadata", {}),
            }
        return {"status": "open", "payment_status": "unpaid", "amount_total": 0, "currency": "usd", "metadata": {}}


@api.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    api_key = os.environ.get("STRIPE_API_KEY")
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url="")
    try:
        resp = await stripe_checkout.handle_webhook(body, sig)
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"ok": False}

    await db.payment_transactions.update_one(
        {"session_id": resp.session_id},
        {"$set": {
            "payment_status": resp.payment_status,
            "webhook_event": resp.event_type,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }},
    )
    return {"ok": True}


# ------------------------------------------------------------------
# Health
# ------------------------------------------------------------------
@api.get("/")
async def root():
    return {"status": "ok", "service": "ironforge-gym"}


@api.get("/stats")
async def stats():
    return {
        "members": 10248,
        "classes_per_week": 96,
        "trainers": await db.trainers.count_documents({}),
        "rating": 4.9,
    }


# ------------------------------------------------------------------
# Wire it up
# ------------------------------------------------------------------
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    await seed_database()
    logger.info("IronForge seed complete.")


@app.on_event("shutdown")
async def on_shutdown():
    client.close()
