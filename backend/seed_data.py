import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timedelta, timezone
import random
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

crops_data = [
    {"id": "crop_1", "name": "Wheat", "name_hi": "गेहूं", "category": "Cereal", "unit": "Quintal", "image_url": "https://images.pexels.com/photos/54084/wheat-grain-agriculture-seed-54084.jpeg"},
    {"id": "crop_2", "name": "Rice", "name_hi": "चावल", "category": "Cereal", "unit": "Quintal", "image_url": "https://images.pexels.com/photos/2589457/pexels-photo-2589457.jpeg"},
    {"id": "crop_3", "name": "Potato", "name_hi": "आलू", "category": "Vegetable", "unit": "Quintal", "image_url": "https://images.pexels.com/photos/144248/potatoes-vegetables-erdfrucht-bio-144248.jpeg"},
    {"id": "crop_4", "name": "Tomato", "name_hi": "टमाटर", "category": "Vegetable", "unit": "Quintal", "image_url": "https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg"},
    {"id": "crop_5", "name": "Onion", "name_hi": "प्याज", "category": "Vegetable", "unit": "Quintal", "image_url": "https://images.pexels.com/photos/533342/pexels-photo-533342.jpeg"},
    {"id": "crop_6", "name": "Cotton", "name_hi": "कपास", "category": "Fiber", "unit": "Quintal", "image_url": "https://images.pexels.com/photos/6692875/pexels-photo-6692875.jpeg"},
    {"id": "crop_7", "name": "Sugarcane", "name_hi": "गन्ना", "category": "Cash Crop", "unit": "Quintal", "image_url": "https://images.pexels.com/photos/1870376/pexels-photo-1870376.jpeg"},
    {"id": "crop_8", "name": "Corn", "name_hi": "मक्का", "category": "Cereal", "unit": "Quintal", "image_url": "https://images.pexels.com/photos/47074/pexels-photo-47074.jpeg"},
]

mandis_data = [
    {"id": "mandi_1", "name": "Azadpur Mandi", "name_hi": "आजादपुर मंडी", "state": "Delhi", "district": "North Delhi", "latitude": 28.7041, "longitude": 77.1025},
    {"id": "mandi_2", "name": "Khandsa Mandi", "name_hi": "खांडसा मंडी", "state": "Haryana", "district": "Gurugram", "latitude": 28.4595, "longitude": 77.0266},
    {"id": "mandi_3", "name": "Bahadurgarh Mandi", "name_hi": "बहादुरगढ़ मंडी", "state": "Haryana", "district": "Jhajjar", "latitude": 28.6928, "longitude": 76.9327},
    {"id": "mandi_4", "name": "Narela Mandi", "name_hi": "नरेला मंडी", "state": "Delhi", "district": "North Delhi", "latitude": 28.8514, "longitude": 77.0879},
    {"id": "mandi_5", "name": "Ghazipur Mandi", "name_hi": "गाजीपुर मंडी", "state": "Delhi", "district": "East Delhi", "latitude": 28.6289, "longitude": 77.3179},
]

async def seed_database():
    print("Starting database seeding...")
    
    await db.crops.delete_many({})
    await db.mandis.delete_many({})
    await db.daily_prices.delete_many({})
    await db.users.delete_many({})
    await db.price_alerts.delete_many({})
    
    print("Inserting crops...")
    await db.crops.insert_many(crops_data)
    
    print("Inserting mandis...")
    await db.mandis.insert_many(mandis_data)
    
    print("Creating admin user...")
    admin_user = {
        "mobile": "9999999999",
        "role": "admin",
        "name": "Admin User",
        "language": "en",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin_user)
    
    print("Creating demo farmer...")
    farmer_user = {
        "mobile": "9876543210",
        "role": "farmer",
        "name": "Demo Farmer",
        "language": "hi",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(farmer_user)
    
    print("Generating 30 days of price data...")
    prices_data = []
    
    base_prices = {
        "crop_1": 2400,
        "crop_2": 2200,
        "crop_3": 1200,
        "crop_4": 1500,
        "crop_5": 2000,
        "crop_6": 5500,
        "crop_7": 3000,
        "crop_8": 1800,
    }
    
    for day in range(30):
        date = (datetime.now(timezone.utc) - timedelta(days=29-day)).strftime("%Y-%m-%d")
        
        for crop in crops_data:
            base_price = base_prices[crop["id"]]
            
            trend = random.choice([-1, 0, 1])
            day_variation = trend * random.uniform(20, 100)
            
            for mandi in mandis_data:
                mandi_variation = random.uniform(-50, 50)
                price = base_price + day_variation + mandi_variation
                price = max(price, base_price * 0.8)
                
                price_entry = {
                    "crop_id": crop["id"],
                    "crop_name": crop["name"],
                    "crop_name_hi": crop["name_hi"],
                    "mandi_id": mandi["id"],
                    "mandi_name": mandi["name"],
                    "mandi_name_hi": mandi["name_hi"],
                    "price": round(price, 2),
                    "date": date,
                    "unit": crop["unit"]
                }
                prices_data.append(price_entry)
            
            base_prices[crop["id"]] = base_price + day_variation
    
    await db.daily_prices.insert_many(prices_data)
    print(f"Inserted {len(prices_data)} price records")
    
    print("Database seeding completed!")
    print("\nTest Credentials:")
    print("Admin - Mobile: 9999999999, OTP: 1234")
    print("Farmer - Mobile: 9876543210, OTP: 1234")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())