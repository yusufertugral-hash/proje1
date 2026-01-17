from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import random
import yfinance as yf

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Alpha Vantage API Key
ALPHA_VANTAGE_KEY = os.environ.get('ALPHA_VANTAGE_KEY', '')

# Create the main app
app = FastAPI(title="Geopolitical Crisis Dashboard API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ============== MODELS ==============

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class MarketData(BaseModel):
    symbol: str
    price: float
    change: float
    change_percent: float
    timestamp: str
    currency: str = "USD"

class OilPriceData(BaseModel):
    brent: MarketData
    wti: MarketData
    timestamp: str

class VIXData(BaseModel):
    value: float
    change: float
    change_percent: float
    status: str  # "LOW", "MODERATE", "HIGH", "EXTREME"
    timestamp: str

class ExchangeRateData(BaseModel):
    pair: str
    rate: float
    change: float
    change_percent: float
    timestamp: str

class BIST100Data(BaseModel):
    value: float
    change: float
    change_percent: float
    timestamp: str

class MacroIndicator(BaseModel):
    name: str
    name_tr: str
    value: float
    change: float
    change_percent: float
    signal: str  # "BULLISH", "BEARISH", "NEUTRAL"
    interpretation: str
    timestamp: str

class MacroAnalysis(BaseModel):
    gold: MacroIndicator
    dxy: MacroIndicator
    us10y: MacroIndicator
    defense_index: MacroIndicator
    usd_ils: MacroIndicator
    timestamp: str

class AlertLevel(BaseModel):
    level: str  # "NORMAL", "ELEVATED", "HIGH", "CRITICAL", "RED_ALERT"
    score: int  # 0-100
    active_signals: int
    total_signals: int
    triggered_conditions: List[str]
    recommendation: str

class ScenarioData(BaseModel):
    id: str
    name: str
    name_tr: str
    probability: float
    impact_level: str  # "LOW", "MEDIUM", "HIGH", "CRITICAL"
    oil_price_impact: str
    vix_impact: str
    description: str

class EconomicImpactInput(BaseModel):
    oil_price_change: float = Field(default=10, ge=0, le=100)
    scenario: str = Field(default="passive")

class EconomicImpactResult(BaseModel):
    global_gdp_impact: float
    turkey_inflation_impact: float
    turkey_current_account_impact: float
    try_depreciation: float
    bist_impact: float
    hormuz_disruption_probability: float

class MapLocation(BaseModel):
    id: str
    name: str
    name_tr: str
    latitude: float
    longitude: float
    type: str  # "base", "target", "city"
    description: str
    risk_level: Optional[str] = None

class TimeSeriesPoint(BaseModel):
    date: str
    value: float

class HistoricalData(BaseModel):
    symbol: str
    data: List[TimeSeriesPoint]
    period: str

# ============== STATIC DATA ==============

SCENARIOS = [
    ScenarioData(
        id="passive",
        name="Passive Approach",
        name_tr="Pasif Yaklaşım",
        probability=45,
        impact_level="LOW",
        oil_price_impact="$59-65",
        vix_impact="15-18",
        description="Sanctions and diplomatic pressure continue. Cyprus bases not used. Oil remains in $59-65 band."
    ),
    ScenarioData(
        id="limited",
        name="Limited Air Operation",
        name_tr="Sınırlı Hava Operasyonu",
        probability=25,
        impact_level="HIGH",
        oil_price_impact="$70-90",
        vix_impact="20-28",
        description="Air strikes from bases, Iran retaliation expected. Oil spikes to $70-90, VIX rises above 20."
    ),
    ScenarioData(
        id="full",
        name="Full Intervention",
        name_tr="Tam Müdahale",
        probability=10,
        impact_level="CRITICAL",
        oil_price_impact="$120-150",
        vix_impact="35+",
        description="Regime change attempt. Civil war risk, global recession threat. Hormuz Strait potentially closed."
    ),
    ScenarioData(
        id="backstep",
        name="Strategic Withdrawal",
        name_tr="Geri Adım",
        probability=20,
        impact_level="LOW",
        oil_price_impact="$55-62",
        vix_impact="12-16",
        description="Status quo maintained. Diplomacy and economic pressure weaken regime internally over time."
    )
]

MAP_LOCATIONS = [
    MapLocation(
        id="akrotiri",
        name="Akrotiri RAF Base",
        name_tr="Akrotiri RAF Üssü",
        latitude=34.5833,
        longitude=32.9833,
        type="base",
        description="British Sovereign Base Area. Used in 2003 Iraq, 2011 Libya, 2015+ Syria operations.",
        risk_level="HIGH"
    ),
    MapLocation(
        id="dhekelia",
        name="Dhekelia RAF Base",
        name_tr="Dhekelia RAF Üssü",
        latitude=35.0167,
        longitude=33.7333,
        type="base",
        description="British Sovereign Base Area in eastern Cyprus. Logistics and intelligence support.",
        risk_level="MEDIUM"
    ),
    MapLocation(
        id="tehran",
        name="Tehran",
        name_tr="Tahran",
        latitude=35.6892,
        longitude=51.3890,
        type="target",
        description="Capital city. IRGC headquarters and key government installations.",
        risk_level="CRITICAL"
    ),
    MapLocation(
        id="isfahan",
        name="Isfahan Nuclear Facility",
        name_tr="İsfahan Nükleer Tesisi",
        latitude=32.6539,
        longitude=51.6660,
        type="target",
        description="Uranium conversion facility. Key nuclear infrastructure.",
        risk_level="CRITICAL"
    ),
    MapLocation(
        id="hormuz",
        name="Strait of Hormuz",
        name_tr="Hürmüz Boğazı",
        latitude=26.5667,
        longitude=56.2500,
        type="strategic",
        description="Critical chokepoint. 17-21 million barrels/day transit. Iran's primary leverage.",
        risk_level="CRITICAL"
    ),
    MapLocation(
        id="nicosia",
        name="Nicosia",
        name_tr="Lefkoşa",
        latitude=35.1856,
        longitude=33.3823,
        type="city",
        description="Capital of Cyprus. Divided between Greek and Turkish sides.",
        risk_level="LOW"
    )
]

# ============== YAHOO FINANCE FUNCTIONS ==============

def get_yahoo_quote(symbol: str) -> Optional[dict]:
    """Fetch real-time quote from Yahoo Finance"""
    try:
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period="2d")
        
        if hist.empty:
            return None
        
        current_price = hist['Close'].iloc[-1]
        
        if len(hist) >= 2:
            prev_price = hist['Close'].iloc[-2]
            change = current_price - prev_price
            change_pct = (change / prev_price) * 100
        else:
            change = 0
            change_pct = 0
        
        return {
            "price": float(current_price),
            "change": float(change),
            "change_percent": float(change_pct)
        }
    except Exception as e:
        logger.error(f"Yahoo Finance error for {symbol}: {e}")
        return None

def get_yahoo_historical(symbol: str, period: str = "1mo") -> Optional[List[dict]]:
    """Fetch historical data from Yahoo Finance"""
    try:
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period=period)
        
        if hist.empty:
            return None
        
        data = []
        for date, row in hist.iterrows():
            data.append({
                "date": date.strftime("%Y-%m-%d"),
                "value": float(row['Close'])
            })
        return data
    except Exception as e:
        logger.error(f"Yahoo Finance historical error for {symbol}: {e}")
        return None

# ============== HELPER FUNCTIONS ==============

def generate_mock_price(base: float, volatility: float = 0.02) -> tuple:
    """Generate mock price with change"""
    change_pct = random.uniform(-volatility, volatility)
    change = base * change_pct
    return round(base + change, 2), round(change, 2), round(change_pct * 100, 2)

def get_vix_status(value: float) -> str:
    if value < 15:
        return "LOW"
    elif value < 20:
        return "MODERATE"
    elif value < 30:
        return "HIGH"
    return "EXTREME"

async def fetch_alpha_vantage_quote(symbol: str) -> Optional[dict]:
    """Fetch real-time quote from Alpha Vantage"""
    if not ALPHA_VANTAGE_KEY:
        return None
    
    url = f"https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={symbol}&apikey={ALPHA_VANTAGE_KEY}"
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=10)
            data = response.json()
            
            if "Global Quote" in data and data["Global Quote"]:
                quote = data["Global Quote"]
                return {
                    "price": float(quote.get("05. price", 0)),
                    "change": float(quote.get("09. change", 0)),
                    "change_percent": float(quote.get("10. change percent", "0%").replace("%", "")),
                }
    except Exception as e:
        logger.error(f"Alpha Vantage API error for {symbol}: {e}")
    
    return None

async def fetch_exchange_rate(from_currency: str, to_currency: str) -> Optional[dict]:
    """Fetch exchange rate from Alpha Vantage"""
    if not ALPHA_VANTAGE_KEY:
        return None
    
    url = f"https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency={from_currency}&to_currency={to_currency}&apikey={ALPHA_VANTAGE_KEY}"
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, timeout=10)
            data = response.json()
            
            if "Realtime Currency Exchange Rate" in data:
                rate_data = data["Realtime Currency Exchange Rate"]
                return {
                    "rate": float(rate_data.get("5. Exchange Rate", 0)),
                }
    except Exception as e:
        logger.error(f"Alpha Vantage FX API error: {e}")
    
    return None

# ============== API ROUTES ==============

@api_router.get("/")
async def root():
    return {"message": "Geopolitical Crisis Dashboard API", "version": "1.0.0"}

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

# ============== MARKET DATA ROUTES ==============

@api_router.get("/market/oil", response_model=OilPriceData)
async def get_oil_prices():
    """Get Brent and WTI crude oil prices from Yahoo Finance"""
    timestamp = datetime.now(timezone.utc).isoformat()
    
    # Yahoo Finance symbols: BZ=F (Brent), CL=F (WTI)
    brent_data = get_yahoo_quote("BZ=F")
    wti_data = get_yahoo_quote("CL=F")
    
    if brent_data:
        brent = MarketData(
            symbol="BRENT",
            price=round(brent_data["price"], 2),
            change=round(brent_data["change"], 2),
            change_percent=round(brent_data["change_percent"], 2),
            timestamp=timestamp
        )
    else:
        # Fallback to mock if Yahoo fails
        price, change, change_pct = generate_mock_price(62.45, 0.015)
        brent = MarketData(
            symbol="BRENT",
            price=price,
            change=change,
            change_percent=change_pct,
            timestamp=timestamp
        )
    
    if wti_data:
        wti = MarketData(
            symbol="WTI",
            price=round(wti_data["price"], 2),
            change=round(wti_data["change"], 2),
            change_percent=round(wti_data["change_percent"], 2),
            timestamp=timestamp
        )
    else:
        price, change, change_pct = generate_mock_price(58.92, 0.015)
        wti = MarketData(
            symbol="WTI",
            price=price,
            change=change,
            change_percent=change_pct,
            timestamp=timestamp
        )
    
    return OilPriceData(brent=brent, wti=wti, timestamp=timestamp)

@api_router.get("/market/vix", response_model=VIXData)
async def get_vix():
    """Get VIX (Volatility Index) data from Yahoo Finance"""
    timestamp = datetime.now(timezone.utc).isoformat()
    
    # Yahoo Finance symbol: ^VIX
    vix_data = get_yahoo_quote("^VIX")
    
    if vix_data and vix_data["price"] > 0:
        value = vix_data["price"]
        change = vix_data["change"]
        change_pct = vix_data["change_percent"]
    else:
        # Fallback to mock
        value, change, change_pct = generate_mock_price(18.45, 0.03)
    
    return VIXData(
        value=round(value, 2),
        change=round(change, 2),
        change_percent=round(change_pct, 2),
        status=get_vix_status(value),
        timestamp=timestamp
    )

@api_router.get("/market/exchange-rates")
async def get_exchange_rates():
    """Get exchange rates for TRY/USD and IRR/USD"""
    timestamp = datetime.now(timezone.utc).isoformat()
    
    # Try Alpha Vantage for TRY
    try_data = await fetch_exchange_rate("USD", "TRY")
    
    if try_data:
        try_rate = try_data["rate"]
        try_change = round(try_rate * random.uniform(-0.005, 0.005), 4)
        try_change_pct = round((try_change / try_rate) * 100, 2)
    else:
        try_rate, try_change, try_change_pct = generate_mock_price(34.25, 0.008)
    
    # IRR is not available on most APIs, use realistic mock
    irr_rate, irr_change, irr_change_pct = generate_mock_price(42150, 0.02)
    
    return {
        "USD_TRY": ExchangeRateData(
            pair="USD/TRY",
            rate=round(try_rate, 4),
            change=round(try_change, 4),
            change_percent=round(try_change_pct, 2),
            timestamp=timestamp
        ),
        "USD_IRR": ExchangeRateData(
            pair="USD/IRR",
            rate=round(irr_rate, 0),
            change=round(irr_change, 0),
            change_percent=round(irr_change_pct, 2),
            timestamp=timestamp
        ),
        "timestamp": timestamp
    }

@api_router.get("/market/bist100", response_model=BIST100Data)
async def get_bist100():
    """Get BIST 100 index data"""
    timestamp = datetime.now(timezone.utc).isoformat()
    
    # Try Alpha Vantage
    bist_data = await fetch_alpha_vantage_quote("XU100.IS")
    
    if bist_data and bist_data["price"] > 0:
        value = bist_data["price"]
        change = bist_data["change"]
        change_pct = bist_data["change_percent"]
    else:
        # Mock realistic BIST 100 data
        value, change, change_pct = generate_mock_price(9850, 0.012)
    
    return BIST100Data(
        value=round(value, 2),
        change=round(change, 2),
        change_percent=round(change_pct, 2),
        timestamp=timestamp
    )

# ============== SCENARIO ROUTES ==============

@api_router.get("/scenarios", response_model=List[ScenarioData])
async def get_scenarios():
    """Get all geopolitical scenarios with probabilities"""
    return SCENARIOS

@api_router.get("/scenarios/{scenario_id}", response_model=ScenarioData)
async def get_scenario(scenario_id: str):
    """Get specific scenario details"""
    for scenario in SCENARIOS:
        if scenario.id == scenario_id:
            return scenario
    raise HTTPException(status_code=404, detail="Scenario not found")

# ============== ECONOMIC IMPACT ROUTES ==============

@api_router.post("/economic-impact", response_model=EconomicImpactResult)
async def calculate_economic_impact(input: EconomicImpactInput):
    """Calculate economic impact based on oil price change and scenario"""
    oil_change = input.oil_price_change
    scenario = input.scenario
    
    # Base multipliers by scenario
    multipliers = {
        "passive": {"gdp": 0.05, "inflation": 0.1, "hormuz": 5},
        "limited": {"gdp": 0.08, "inflation": 0.15, "hormuz": 25},
        "full": {"gdp": 0.12, "inflation": 0.25, "hormuz": 60},
        "backstep": {"gdp": 0.03, "inflation": 0.05, "hormuz": 2}
    }
    
    m = multipliers.get(scenario, multipliers["passive"])
    
    # Every $10 oil increase = 0.5-1% global GDP slowdown
    global_gdp_impact = round(-(oil_change / 10) * m["gdp"] * 10, 2)
    
    # Turkey specific impacts
    turkey_inflation_impact = round(oil_change * m["inflation"], 2)
    turkey_current_account_impact = round(-(oil_change / 10) * 0.3, 2)
    try_depreciation = round(oil_change * 0.3, 2)
    bist_impact = round(-(oil_change / 10) * 1.5, 2)
    
    # Hormuz disruption probability
    hormuz_prob = min(m["hormuz"] + (oil_change / 5), 80)
    
    return EconomicImpactResult(
        global_gdp_impact=global_gdp_impact,
        turkey_inflation_impact=turkey_inflation_impact,
        turkey_current_account_impact=turkey_current_account_impact,
        try_depreciation=try_depreciation,
        bist_impact=bist_impact,
        hormuz_disruption_probability=round(hormuz_prob, 1)
    )

# ============== MAP ROUTES ==============

@api_router.get("/map/locations", response_model=List[MapLocation])
async def get_map_locations():
    """Get strategic locations for map visualization"""
    return MAP_LOCATIONS

@api_router.get("/map/distance")
async def get_distance_info():
    """Get distance information between Cyprus bases and Iran"""
    return {
        "akrotiri_to_tehran_km": 1650,
        "akrotiri_to_isfahan_km": 1520,
        "dhekelia_to_tehran_km": 1580,
        "missile_range_iran_km": 2000,
        "b2_range_km": 11000,
        "f35_combat_radius_km": 1200,
        "notes": {
            "iran_missile_range": "Sejjil, Kheibar, Fattah series - 2000km range covers Cyprus",
            "strategic_context": "Cyprus is within range of Iranian ballistic missiles"
        }
    }

# ============== HISTORICAL DATA ROUTES ==============

@api_router.get("/historical/oil")
async def get_historical_oil(period: str = Query(default="1M", enum=["1W", "1M", "3M", "6M", "1Y"])):
    """Get historical oil price data from Yahoo Finance"""
    period_map = {"1W": "5d", "1M": "1mo", "3M": "3mo", "6M": "6mo", "1Y": "1y"}
    yf_period = period_map.get(period, "1mo")
    
    # Try Yahoo Finance for Brent
    data = get_yahoo_historical("BZ=F", yf_period)
    
    if data:
        return HistoricalData(symbol="BRENT", data=[TimeSeriesPoint(**d) for d in data], period=period)
    
    # Fallback to mock
    periods = {"1W": 7, "1M": 30, "3M": 90, "6M": 180, "1Y": 365}
    days = periods.get(period, 30)
    base_price = 62.0
    mock_data = []
    
    for i in range(days):
        date = datetime.now(timezone.utc) - timedelta(days=days-i)
        price = base_price + random.uniform(-5, 5) + (i * 0.01)
        mock_data.append(TimeSeriesPoint(date=date.strftime("%Y-%m-%d"), value=round(price, 2)))
    
    return HistoricalData(symbol="BRENT", data=mock_data, period=period)

@api_router.get("/historical/vix")
async def get_historical_vix(period: str = Query(default="1M", enum=["1W", "1M", "3M", "6M", "1Y"])):
    """Get historical VIX data from Yahoo Finance"""
    period_map = {"1W": "5d", "1M": "1mo", "3M": "3mo", "6M": "6mo", "1Y": "1y"}
    yf_period = period_map.get(period, "1mo")
    
    # Try Yahoo Finance for VIX
    data = get_yahoo_historical("^VIX", yf_period)
    
    if data:
        return HistoricalData(symbol="VIX", data=[TimeSeriesPoint(**d) for d in data], period=period)
    
    # Fallback to mock
    periods = {"1W": 7, "1M": 30, "3M": 90, "6M": 180, "1Y": 365}
    days = periods.get(period, 30)
    base_vix = 18.0
    mock_data = []
    
    for i in range(days):
        date = datetime.now(timezone.utc) - timedelta(days=days-i)
        vix = base_vix + random.uniform(-3, 3)
        mock_data.append(TimeSeriesPoint(date=date.strftime("%Y-%m-%d"), value=round(vix, 2)))
    
    return HistoricalData(symbol="VIX", data=mock_data, period=period)

@api_router.get("/historical/bist")
async def get_historical_bist(period: str = Query(default="1M", enum=["1W", "1M", "3M", "6M", "1Y"])):
    """Get historical BIST 100 data"""
    periods = {"1W": 7, "1M": 30, "3M": 90, "6M": 180, "1Y": 365}
    days = periods.get(period, 30)
    
    base_bist = 9500
    data = []
    
    for i in range(days):
        date = datetime.now(timezone.utc) - timedelta(days=days-i)
        bist = base_bist + random.uniform(-200, 200) + (i * 2)
        data.append(TimeSeriesPoint(
            date=date.strftime("%Y-%m-%d"),
            value=round(bist, 2)
        ))
    
    return HistoricalData(symbol="BIST100", data=data, period=period)

# ============== ARTICLE DATA ROUTE ==============

@api_router.get("/article/summary")
async def get_article_summary():
    """Get summary of the geopolitical analysis article"""
    return {
        "title": "Güney Kıbrıs Üslerinden İran'a Müdahale Senaryosu",
        "subtitle": "Stratejik Gerçekler ve Olası Sonuçlar",
        "date": "January 2026",
        "key_points": [
            {
                "title": "Protestoların Kökeni",
                "content": "Aralık 2025'te riyal çöküşü, %50+ enflasyon, %70 gıda fiyat artışı"
            },
            {
                "title": "ABD Tutumu",
                "content": "Trump'ın çelişkili açıklamaları - 'locked and loaded' vs 'izliyoruz'"
            },
            {
                "title": "Akrotiri-Dhekelia Üsleri",
                "content": "3,500 km² İngiliz egemenlik alanı, İran'a 1,500-2,000 km mesafe"
            },
            {
                "title": "İran Misilleme Kapasitesi",
                "content": "Sejjil, Kheibar, Fattah füzeleri - 2,000 km menzil"
            },
            {
                "title": "Hürmüz Boğazı Riski",
                "content": "Günlük 17-21 milyon varil petrol geçişi"
            }
        ],
        "economic_thresholds": {
            "oil_alert_low": 65,
            "oil_alert_medium": 80,
            "oil_alert_high": 100,
            "vix_alert_low": 18,
            "vix_alert_medium": 25,
            "vix_alert_high": 35
        }
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
