from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Bus Route Models
class BusStop(BaseModel):
    id: str
    name: str
    lat: float
    lon: float

class BusFare(BaseModel):
    full: float
    student: float
    monthly_pass: float
    description: Optional[str] = None

class BusRouteListItem(BaseModel):
    id: str
    code: str
    name: str
    region: Optional[str] = None

class BusRouteDetail(BaseModel):
    id: str
    code: str
    name: str
    region: Optional[str] = None
    working_hours: str
    stops_go: List[BusStop]
    stops_return: List[BusStop]
    times_go: List[str]
    times_return: List[str]
    fare: BusFare
    polyline_go: List[List[float]]
    polyline_return: List[List[float]]


# Mock Data - Balıkesir Bus Routes (from KML data)
MOCK_ROUTES = [
    {
        "id": "route-1",
        "code": "1",
        "name": "Şehir Merkezi - Altıeylül",
        "region": "Balıkesir Merkez",
        "working_hours": "06:00 - 22:30",
        "stops_go": [
            {"id": "s1", "name": "Otogar", "lat": 39.6495, "lon": 27.8862},
            {"id": "s2", "name": "Millet Caddesi", "lat": 39.6482, "lon": 27.8901},
            {"id": "s3", "name": "Balıkesir Belediyesi", "lat": 39.6468, "lon": 27.8932},
            {"id": "s4", "name": "Atatürk Meydanı", "lat": 39.6455, "lon": 27.8965},
            {"id": "s5", "name": "Karesi", "lat": 39.6438, "lon": 27.9001},
            {"id": "s6", "name": "Altıeylül Kavşağı", "lat": 39.6420, "lon": 27.9038},
            {"id": "s7", "name": "Altıeylül Belediyesi", "lat": 39.6405, "lon": 27.9072}
        ],
        "stops_return": [
            {"id": "s7", "name": "Altıeylül Belediyesi", "lat": 39.6405, "lon": 27.9072},
            {"id": "s6", "name": "Altıeylül Kavşağı", "lat": 39.6420, "lon": 27.9038},
            {"id": "s5", "name": "Karesi", "lat": 39.6438, "lon": 27.9001},
            {"id": "s4", "name": "Atatürk Meydanı", "lat": 39.6455, "lon": 27.8965},
            {"id": "s3", "name": "Balıkesir Belediyesi", "lat": 39.6468, "lon": 27.8932},
            {"id": "s2", "name": "Millet Caddesi", "lat": 39.6482, "lon": 27.8901},
            {"id": "s1", "name": "Otogar", "lat": 39.6495, "lon": 27.8862}
        ],
        "times_go": ["06:00", "06:20", "06:40", "07:00", "07:15", "07:30", "07:45", "08:00", "08:15", "08:30", "08:45", "09:00", "09:20", "09:40", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:20", "15:40", "16:00", "16:15", "16:30", "16:45", "17:00", "17:15", "17:30", "17:45", "18:00", "18:20", "18:40", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30"],
        "times_return": ["06:15", "06:35", "06:55", "07:15", "07:30", "07:45", "08:00", "08:15", "08:30", "08:45", "09:00", "09:15", "09:35", "09:55", "10:15", "10:45", "11:15", "11:45", "12:15", "12:45", "13:15", "13:45", "14:15", "14:45", "15:15", "15:35", "15:55", "16:15", "16:30", "16:45", "17:00", "17:15", "17:30", "17:45", "18:00", "18:15", "18:35", "18:55", "19:15", "19:45", "20:15", "20:45", "21:15", "21:45", "22:15"],
        "fare": {"full": 15.00, "student": 7.50, "monthly_pass": 450.00, "description": "Tam bilet fiyatı tüm hatlarda geçerlidir"},
        "polyline_go": [
            [39.6495, 27.8862], [39.6490, 27.8875], [39.6485, 27.8888], [39.6482, 27.8901],
            [39.6475, 27.8915], [39.6468, 27.8932], [39.6462, 27.8948], [39.6455, 27.8965],
            [39.6448, 27.8982], [39.6438, 27.9001], [39.6430, 27.9018], [39.6420, 27.9038],
            [39.6412, 27.9055], [39.6405, 27.9072]
        ],
        "polyline_return": [
            [39.6405, 27.9072], [39.6412, 27.9055], [39.6420, 27.9038], [39.6430, 27.9018],
            [39.6438, 27.9001], [39.6448, 27.8982], [39.6455, 27.8965], [39.6462, 27.8948],
            [39.6468, 27.8932], [39.6475, 27.8915], [39.6482, 27.8901], [39.6485, 27.8888],
            [39.6490, 27.8875], [39.6495, 27.8862]
        ]
    },
    {
        "id": "route-15",
        "code": "15",
        "name": "Dursunbey - Sarnıçköy - Dede - Akçagüney",
        "region": "Dursunbey",
        "working_hours": "07:00 - 19:00",
        "stops_go": [
            {"id": "d1", "name": "Dursunbey Terminal", "lat": 39.5846, "lon": 28.6267},
            {"id": "d2", "name": "Dursunbey Merkez", "lat": 39.5820, "lon": 28.6180},
            {"id": "d3", "name": "Sarnıçköy Girişi", "lat": 39.5785, "lon": 28.5950},
            {"id": "d4", "name": "Sarnıçköy Merkez", "lat": 39.5760, "lon": 28.5720},
            {"id": "d5", "name": "Dede Köyü", "lat": 39.5920, "lon": 28.4850},
            {"id": "d6", "name": "Akçagüney", "lat": 39.6027, "lon": 28.3838}
        ],
        "stops_return": [
            {"id": "d6", "name": "Akçagüney", "lat": 39.6027, "lon": 28.3838},
            {"id": "d5", "name": "Dede Köyü", "lat": 39.5920, "lon": 28.4850},
            {"id": "d4", "name": "Sarnıçköy Merkez", "lat": 39.5760, "lon": 28.5720},
            {"id": "d3", "name": "Sarnıçköy Girişi", "lat": 39.5785, "lon": 28.5950},
            {"id": "d2", "name": "Dursunbey Merkez", "lat": 39.5820, "lon": 28.6180},
            {"id": "d1", "name": "Dursunbey Terminal", "lat": 39.5846, "lon": 28.6267}
        ],
        "times_go": ["07:00", "08:30", "10:00", "12:00", "14:00", "16:00", "18:00"],
        "times_return": ["07:45", "09:15", "10:45", "12:45", "14:45", "16:45", "18:45"],
        "fare": {"full": 25.00, "student": 12.50, "monthly_pass": 650.00, "description": "Köy hatları için geçerli tarife"},
        "polyline_go": [
            [39.5846, 28.6267], [39.5842, 28.6259], [39.5842, 28.6254], [39.5844, 28.6251],
            [39.5847, 28.6246], [39.5850, 28.6238], [39.5852, 28.6235], [39.5851, 28.6228],
            [39.5854, 28.6225], [39.5857, 28.6224], [39.5858, 28.6220], [39.5819, 28.6212],
            [39.5851, 28.6210], [39.5847, 28.6204], [39.5838, 28.6181], [39.5838, 28.6176],
            [39.5837, 28.6174], [39.5840, 28.6161], [39.5839, 28.6119], [39.5789, 28.5996],
            [39.5793, 28.5923], [39.5765, 28.5778], [39.5754, 28.5732], [39.5743, 28.5691],
            [39.5758, 28.5635], [39.5758, 28.5561], [39.5854, 28.5355], [39.5892, 28.5125],
            [39.5816, 28.4943], [39.5757, 28.4810], [39.5920, 28.4850], [39.6027, 28.3838]
        ],
        "polyline_return": [
            [39.6027, 28.3838], [39.5920, 28.4850], [39.5757, 28.4810], [39.5816, 28.4943],
            [39.5892, 28.5125], [39.5854, 28.5355], [39.5758, 28.5561], [39.5758, 28.5635],
            [39.5743, 28.5691], [39.5754, 28.5732], [39.5765, 28.5778], [39.5793, 28.5923],
            [39.5789, 28.5996], [39.5839, 28.6119], [39.5840, 28.6161], [39.5837, 28.6174],
            [39.5838, 28.6176], [39.5838, 28.6181], [39.5847, 28.6204], [39.5851, 28.6210],
            [39.5819, 28.6212], [39.5858, 28.6220], [39.5857, 28.6224], [39.5854, 28.6225],
            [39.5851, 28.6228], [39.5852, 28.6235], [39.5850, 28.6238], [39.5847, 28.6246],
            [39.5844, 28.6251], [39.5842, 28.6254], [39.5842, 28.6259], [39.5846, 28.6267]
        ]
    },
    {
        "id": "route-17",
        "code": "17",
        "name": "Dursunbey TTM - Saçayak - Tafak - Yunuslar",
        "region": "Dursunbey",
        "working_hours": "06:30 - 18:30",
        "stops_go": [
            {"id": "t1", "name": "Dursunbey TTM", "lat": 39.5845, "lon": 28.6265},
            {"id": "t2", "name": "Saçayak", "lat": 39.5780, "lon": 28.6410},
            {"id": "t3", "name": "Tafak", "lat": 39.5650, "lon": 28.6580},
            {"id": "t4", "name": "Sakızköy", "lat": 39.5520, "lon": 28.6850},
            {"id": "t5", "name": "Boyalıca", "lat": 39.5420, "lon": 28.7200},
            {"id": "t6", "name": "Poyrazcık", "lat": 39.5380, "lon": 28.7580},
            {"id": "t7", "name": "Karagöz", "lat": 39.5350, "lon": 28.8050},
            {"id": "t8", "name": "Yunuslar", "lat": 39.5364, "lon": 28.8964}
        ],
        "stops_return": [
            {"id": "t8", "name": "Yunuslar", "lat": 39.5364, "lon": 28.8964},
            {"id": "t7", "name": "Karagöz", "lat": 39.5350, "lon": 28.8050},
            {"id": "t6", "name": "Poyrazcık", "lat": 39.5380, "lon": 28.7580},
            {"id": "t5", "name": "Boyalıca", "lat": 39.5420, "lon": 28.7200},
            {"id": "t4", "name": "Sakızköy", "lat": 39.5520, "lon": 28.6850},
            {"id": "t3", "name": "Tafak", "lat": 39.5650, "lon": 28.6580},
            {"id": "t2", "name": "Saçayak", "lat": 39.5780, "lon": 28.6410},
            {"id": "t1", "name": "Dursunbey TTM", "lat": 39.5845, "lon": 28.6265}
        ],
        "times_go": ["06:30", "09:00", "12:00", "15:00", "18:00"],
        "times_return": ["07:30", "10:00", "13:00", "16:00", "19:00"],
        "fare": {"full": 30.00, "student": 15.00, "monthly_pass": 750.00, "description": "Uzun mesafe köy hattı tarifesi"},
        "polyline_go": [
            [39.5845, 28.6265], [39.5840, 28.6287], [39.5820, 28.6310], [39.5810, 28.6350],
            [39.5800, 28.6380], [39.5780, 28.6410], [39.5740, 28.6460], [39.5700, 28.6510],
            [39.5650, 28.6580], [39.5600, 28.6680], [39.5550, 28.6760], [39.5520, 28.6850],
            [39.5480, 28.6980], [39.5450, 28.7080], [39.5420, 28.7200], [39.5400, 28.7380],
            [39.5380, 28.7580], [39.5360, 28.7800], [39.5350, 28.8050], [39.5355, 28.8400],
            [39.5360, 28.8700], [39.5364, 28.8964]
        ],
        "polyline_return": [
            [39.5364, 28.8964], [39.5360, 28.8700], [39.5355, 28.8400], [39.5350, 28.8050],
            [39.5360, 28.7800], [39.5380, 28.7580], [39.5400, 28.7380], [39.5420, 28.7200],
            [39.5450, 28.7080], [39.5480, 28.6980], [39.5520, 28.6850], [39.5550, 28.6760],
            [39.5600, 28.6680], [39.5650, 28.6580], [39.5700, 28.6510], [39.5740, 28.6460],
            [39.5780, 28.6410], [39.5800, 28.6380], [39.5810, 28.6350], [39.5820, 28.6310],
            [39.5840, 28.6287], [39.5845, 28.6265]
        ]
    },
    {
        "id": "route-23",
        "code": "23",
        "name": "Bandırma - Erdek",
        "region": "Bandırma",
        "working_hours": "06:00 - 21:00",
        "stops_go": [
            {"id": "b1", "name": "Bandırma Otogar", "lat": 40.3520, "lon": 27.9770},
            {"id": "b2", "name": "Bandırma Merkez", "lat": 40.3480, "lon": 27.9680},
            {"id": "b3", "name": "Edincik", "lat": 40.3150, "lon": 27.8920},
            {"id": "b4", "name": "Ocaklar", "lat": 40.3050, "lon": 27.8550},
            {"id": "b5", "name": "Erdek Terminal", "lat": 40.3980, "lon": 27.7950}
        ],
        "stops_return": [
            {"id": "b5", "name": "Erdek Terminal", "lat": 40.3980, "lon": 27.7950},
            {"id": "b4", "name": "Ocaklar", "lat": 40.3050, "lon": 27.8550},
            {"id": "b3", "name": "Edincik", "lat": 40.3150, "lon": 27.8920},
            {"id": "b2", "name": "Bandırma Merkez", "lat": 40.3480, "lon": 27.9680},
            {"id": "b1", "name": "Bandırma Otogar", "lat": 40.3520, "lon": 27.9770}
        ],
        "times_go": ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"],
        "times_return": ["06:30", "07:30", "08:30", "09:30", "10:30", "11:30", "12:30", "13:30", "14:30", "15:30", "16:30", "17:30", "18:30", "19:30", "20:30"],
        "fare": {"full": 35.00, "student": 17.50, "monthly_pass": 850.00, "description": "İlçeler arası hat tarifesi"},
        "polyline_go": [
            [40.3520, 27.9770], [40.3510, 27.9740], [40.3500, 27.9710], [40.3480, 27.9680],
            [40.3400, 27.9500], [40.3300, 27.9250], [40.3150, 27.8920], [40.3100, 27.8750],
            [40.3050, 27.8550], [40.3200, 27.8350], [40.3500, 27.8150], [40.3750, 27.8050],
            [40.3980, 27.7950]
        ],
        "polyline_return": [
            [40.3980, 27.7950], [40.3750, 27.8050], [40.3500, 27.8150], [40.3200, 27.8350],
            [40.3050, 27.8550], [40.3100, 27.8750], [40.3150, 27.8920], [40.3300, 27.9250],
            [40.3400, 27.9500], [40.3480, 27.9680], [40.3500, 27.9710], [40.3510, 27.9740],
            [40.3520, 27.9770]
        ]
    },
    {
        "id": "route-101",
        "code": "101",
        "name": "Balıkesir Üniversitesi - Şehir Merkezi",
        "region": "Balıkesir Merkez",
        "working_hours": "07:00 - 22:00",
        "stops_go": [
            {"id": "u1", "name": "Balıkesir Üniversitesi", "lat": 39.6180, "lon": 27.9250},
            {"id": "u2", "name": "Kampüs Girişi", "lat": 39.6220, "lon": 27.9180},
            {"id": "u3", "name": "Paşaalanı", "lat": 39.6300, "lon": 27.9080},
            {"id": "u4", "name": "Vilayet Konağı", "lat": 39.6380, "lon": 27.8980},
            {"id": "u5", "name": "Atatürk Stadyumu", "lat": 39.6420, "lon": 27.8920},
            {"id": "u6", "name": "Şehir Merkezi", "lat": 39.6480, "lon": 27.8860}
        ],
        "stops_return": [
            {"id": "u6", "name": "Şehir Merkezi", "lat": 39.6480, "lon": 27.8860},
            {"id": "u5", "name": "Atatürk Stadyumu", "lat": 39.6420, "lon": 27.8920},
            {"id": "u4", "name": "Vilayet Konağı", "lat": 39.6380, "lon": 27.8980},
            {"id": "u3", "name": "Paşaalanı", "lat": 39.6300, "lon": 27.9080},
            {"id": "u2", "name": "Kampüs Girişi", "lat": 39.6220, "lon": 27.9180},
            {"id": "u1", "name": "Balıkesir Üniversitesi", "lat": 39.6180, "lon": 27.9250}
        ],
        "times_go": ["07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"],
        "times_return": ["07:15", "07:45", "08:15", "08:45", "09:15", "09:45", "10:15", "10:45", "11:15", "11:45", "12:15", "12:45", "13:15", "13:45", "14:15", "14:45", "15:15", "15:45", "16:15", "16:45", "17:15", "17:45", "18:15", "18:45", "19:15", "19:45", "20:15", "20:45", "21:15", "21:45"],
        "fare": {"full": 15.00, "student": 5.00, "monthly_pass": 350.00, "description": "Üniversite hattı öğrenci indirimi mevcut"},
        "polyline_go": [
            [39.6180, 27.9250], [39.6195, 27.9220], [39.6210, 27.9195], [39.6220, 27.9180],
            [39.6250, 27.9140], [39.6280, 27.9100], [39.6300, 27.9080], [39.6330, 27.9040],
            [39.6360, 27.9010], [39.6380, 27.8980], [39.6400, 27.8950], [39.6420, 27.8920],
            [39.6450, 27.8890], [39.6480, 27.8860]
        ],
        "polyline_return": [
            [39.6480, 27.8860], [39.6450, 27.8890], [39.6420, 27.8920], [39.6400, 27.8950],
            [39.6380, 27.8980], [39.6360, 27.9010], [39.6330, 27.9040], [39.6300, 27.9080],
            [39.6280, 27.9100], [39.6250, 27.9140], [39.6220, 27.9180], [39.6210, 27.9195],
            [39.6195, 27.9220], [39.6180, 27.9250]
        ]
    }
]


# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Balıkesir Ulaşım API"}


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks


# Bus Routes API
@api_router.get("/routes", response_model=List[BusRouteListItem])
async def get_routes(search: Optional[str] = None):
    """Get list of all bus routes, optionally filtered by search term"""
    routes = []
    for route in MOCK_ROUTES:
        if search:
            search_lower = search.lower()
            if (search_lower in route["code"].lower() or 
                search_lower in route["name"].lower() or
                (route.get("region") and search_lower in route["region"].lower())):
                routes.append(BusRouteListItem(
                    id=route["id"],
                    code=route["code"],
                    name=route["name"],
                    region=route.get("region")
                ))
        else:
            routes.append(BusRouteListItem(
                id=route["id"],
                code=route["code"],
                name=route["name"],
                region=route.get("region")
            ))
    return routes


@api_router.get("/routes/{route_id}", response_model=BusRouteDetail)
async def get_route_detail(route_id: str):
    """Get detailed information about a specific bus route"""
    for route in MOCK_ROUTES:
        if route["id"] == route_id:
            return BusRouteDetail(
                id=route["id"],
                code=route["code"],
                name=route["name"],
                region=route.get("region"),
                working_hours=route["working_hours"],
                stops_go=[BusStop(**s) for s in route["stops_go"]],
                stops_return=[BusStop(**s) for s in route["stops_return"]],
                times_go=route["times_go"],
                times_return=route["times_return"],
                fare=BusFare(**route["fare"]),
                polyline_go=route["polyline_go"],
                polyline_return=route["polyline_return"]
            )
    raise HTTPException(status_code=404, detail="Route not found")


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
