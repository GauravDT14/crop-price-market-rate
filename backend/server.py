from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone, timedelta
from jose import JWTError, jwt
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

SECRET_KEY = "smart_kisan_secret_key_2025"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    mobile: str
    role: str
    name: str
    language: str = "en"
    created_at: str

class SendOTPRequest(BaseModel):
    mobile: str

class VerifyOTPRequest(BaseModel):
    mobile: str
    otp: str
    role: str = "farmer"
    name: Optional[str] = None
    language: str = "en"

class LoginResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    token: str
    user: User

class Crop(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    name_hi: str
    category: str
    unit: str
    image_url: str

class Mandi(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    name_hi: str
    state: str
    district: str
    latitude: float
    longitude: float

class PriceData(BaseModel):
    model_config = ConfigDict(extra="ignore")
    crop_id: str
    crop_name: str
    crop_name_hi: str
    mandi_id: str
    mandi_name: str
    mandi_name_hi: str
    price: float
    date: str
    unit: str

class PriceAlert(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_mobile: str
    crop_id: str
    crop_name: str
    target_price: float
    alert_type: str
    active: bool
    created_at: str

class CreateAlertRequest(BaseModel):
    crop_id: str
    target_price: float
    alert_type: str

class Recommendation(BaseModel):
    action: str
    confidence: str
    reason: str
    reason_hi: str
    price_trend: str
    avg_price_7d: float
    current_price: float
    price_change_pct: float

class AdminPriceRequest(BaseModel):
    crop_id: str
    mandi_id: str
    price: float
    date: str

class TransportCalculation(BaseModel):
    distance_km: float
    transport_cost_per_km: float
    quantity_quintal: float
    price_at_source: float
    price_at_destination: float
    total_transport_cost: float
    total_sale_value: float
    net_profit: float
    is_profitable: bool

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        mobile: str = payload.get("sub")
        if mobile is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        user = await db.users.find_one({"mobile": mobile}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@api_router.post("/auth/send-otp")
async def send_otp(request: SendOTPRequest):
    return {"success": True, "message": "OTP sent successfully", "otp": "1234"}

@api_router.post("/auth/verify-otp", response_model=LoginResponse)
async def verify_otp(request: VerifyOTPRequest):
    if request.otp != "1234":
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    user = await db.users.find_one({"mobile": request.mobile}, {"_id": 0})
    
    if not user:
        user_data = {
            "mobile": request.mobile,
            "role": request.role,
            "name": request.name or f"User {request.mobile[-4:]}",
            "language": request.language,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(user_data)
        user = user_data
    
    token = create_access_token({"sub": user["mobile"], "role": user["role"]})
    return {"token": token, "user": user}

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

@api_router.get("/crops", response_model=List[Crop])
async def get_crops(search: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if search:
        query = {"$or": [
            {"name": {"$regex": search, "$options": "i"}},
            {"name_hi": {"$regex": search, "$options": "i"}}
        ]}
    
    crops = await db.crops.find(query, {"_id": 0}).to_list(100)
    return crops

@api_router.get("/crops/{crop_id}/prices", response_model=List[PriceData])
async def get_crop_prices(crop_id: str, days: int = 30, current_user: dict = Depends(get_current_user)):
    end_date = datetime.now(timezone.utc)
    start_date = end_date - timedelta(days=days)
    
    prices = await db.daily_prices.find(
        {
            "crop_id": crop_id,
            "date": {"$gte": start_date.strftime("%Y-%m-%d")}
        },
        {"_id": 0}
    ).sort("date", 1).to_list(1000)
    
    return prices

@api_router.get("/mandis", response_model=List[Mandi])
async def get_mandis(state: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = {}
    if state:
        query["state"] = state
    
    mandis = await db.mandis.find(query, {"_id": 0}).to_list(100)
    return mandis

@api_router.get("/prices/compare")
async def compare_prices(crop_id: str, mandi_ids: str, current_user: dict = Depends(get_current_user)):
    mandi_list = mandi_ids.split(",")
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    
    prices = await db.daily_prices.find(
        {
            "crop_id": crop_id,
            "mandi_id": {"$in": mandi_list},
            "date": today
        },
        {"_id": 0}
    ).to_list(100)
    
    if not prices:
        yesterday = (datetime.now(timezone.utc) - timedelta(days=1)).strftime("%Y-%m-%d")
        prices = await db.daily_prices.find(
            {
                "crop_id": crop_id,
                "mandi_id": {"$in": mandi_list},
                "date": yesterday
            },
            {"_id": 0}
        ).to_list(100)
    
    best_price = max(prices, key=lambda x: x["price"]) if prices else None
    
    return {
        "prices": prices,
        "best_price": best_price
    }

@api_router.get("/recommendations/{crop_id}", response_model=Recommendation)
async def get_recommendation(crop_id: str, mandi_id: str, current_user: dict = Depends(get_current_user)):
    end_date = datetime.now(timezone.utc)
    start_date = end_date - timedelta(days=30)
    
    prices = await db.daily_prices.find(
        {
            "crop_id": crop_id,
            "mandi_id": mandi_id,
            "date": {"$gte": start_date.strftime("%Y-%m-%d")}
        },
        {"_id": 0}
    ).sort("date", 1).to_list(100)
    
    if len(prices) < 7:
        return Recommendation(
            action="wait",
            confidence="low",
            reason="Not enough data for recommendation",
            reason_hi="सिफारिश के लिए पर्याप्त डेटा नहीं",
            price_trend="stable",
            avg_price_7d=0,
            current_price=0,
            price_change_pct=0
        )
    
    recent_7d = prices[-7:]
    recent_14d = prices[-14:] if len(prices) >= 14 else prices
    
    avg_7d = sum(p["price"] for p in recent_7d) / len(recent_7d)
    avg_14d = sum(p["price"] for p in recent_14d) / len(recent_14d)
    current_price = prices[-1]["price"]
    
    price_change_pct = ((avg_7d - avg_14d) / avg_14d * 100) if avg_14d > 0 else 0
    
    if price_change_pct > 3:
        action = "wait"
        confidence = "high" if price_change_pct > 5 else "medium"
        reason = "Prices are rising. Wait for better rates."
        reason_hi = "कीमतें बढ़ रही हैं। बेहतर दर की प्रतीक्षा करें।"
        trend = "rising"
    elif price_change_pct < -3:
        action = "sell"
        confidence = "high" if price_change_pct < -5 else "medium"
        reason = "Prices are falling. Sell now to avoid loss."
        reason_hi = "कीमतें गिर रही हैं। नुकसान से बचने के लिए अभी बेचें।"
        trend = "falling"
    else:
        action = "sell"
        confidence = "medium"
        reason = "Prices are stable. Good time to sell."
        reason_hi = "कीमतें स्थिर हैं। बेचने का अच्छा समय है।"
        trend = "stable"
    
    return Recommendation(
        action=action,
        confidence=confidence,
        reason=reason,
        reason_hi=reason_hi,
        price_trend=trend,
        avg_price_7d=round(avg_7d, 2),
        current_price=current_price,
        price_change_pct=round(price_change_pct, 2)
    )

@api_router.post("/alerts", response_model=PriceAlert)
async def create_alert(request: CreateAlertRequest, current_user: dict = Depends(get_current_user)):
    crop = await db.crops.find_one({"id": request.crop_id}, {"_id": 0})
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")
    
    alert_data = {
        "id": f"alert_{datetime.now(timezone.utc).timestamp()}",
        "user_mobile": current_user["mobile"],
        "crop_id": request.crop_id,
        "crop_name": crop["name"],
        "target_price": request.target_price,
        "alert_type": request.alert_type,
        "active": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.price_alerts.insert_one(alert_data)
    return alert_data

@api_router.get("/alerts", response_model=List[PriceAlert])
async def get_alerts(current_user: dict = Depends(get_current_user)):
    alerts = await db.price_alerts.find(
        {"user_mobile": current_user["mobile"]},
        {"_id": 0}
    ).to_list(100)
    return alerts

@api_router.delete("/alerts/{alert_id}")
async def delete_alert(alert_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.price_alerts.delete_one({
        "id": alert_id,
        "user_mobile": current_user["mobile"]
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    return {"success": True}

@api_router.post("/transport/calculate", response_model=TransportCalculation)
async def calculate_transport(distance_km: float, transport_cost_per_km: float, quantity_quintal: float, price_at_source: float, price_at_destination: float, current_user: dict = Depends(get_current_user)):
    total_transport_cost = distance_km * transport_cost_per_km * quantity_quintal
    total_sale_value = quantity_quintal * price_at_destination
    cost_at_source = quantity_quintal * price_at_source
    net_profit = total_sale_value - cost_at_source - total_transport_cost
    
    return TransportCalculation(
        distance_km=distance_km,
        transport_cost_per_km=transport_cost_per_km,
        quantity_quintal=quantity_quintal,
        price_at_source=price_at_source,
        price_at_destination=price_at_destination,
        total_transport_cost=round(total_transport_cost, 2),
        total_sale_value=round(total_sale_value, 2),
        net_profit=round(net_profit, 2),
        is_profitable=net_profit > 0
    )

@api_router.post("/admin/prices")
async def add_price(request: AdminPriceRequest, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    crop = await db.crops.find_one({"id": request.crop_id}, {"_id": 0})
    mandi = await db.mandis.find_one({"id": request.mandi_id}, {"_id": 0})
    
    if not crop or not mandi:
        raise HTTPException(status_code=404, detail="Crop or Mandi not found")
    
    await db.daily_prices.delete_many({
        "crop_id": request.crop_id,
        "mandi_id": request.mandi_id,
        "date": request.date
    })
    
    price_data = {
        "crop_id": request.crop_id,
        "crop_name": crop["name"],
        "crop_name_hi": crop["name_hi"],
        "mandi_id": request.mandi_id,
        "mandi_name": mandi["name"],
        "mandi_name_hi": mandi["name_hi"],
        "price": request.price,
        "date": request.date,
        "unit": crop["unit"]
    }
    
    await db.daily_prices.insert_one(price_data)
    return {"success": True, "data": price_data}

@api_router.get("/admin/analytics")
async def get_analytics(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    total_farmers = await db.users.count_documents({"role": "farmer"})
    total_crops = await db.crops.count_documents({})
    total_mandis = await db.mandis.count_documents({})
    total_prices = await db.daily_prices.count_documents({})
    total_alerts = await db.price_alerts.count_documents({"active": True})
    
    return {
        "total_farmers": total_farmers,
        "total_crops": total_crops,
        "total_mandis": total_mandis,
        "total_prices": total_prices,
        "total_alerts": total_alerts
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()