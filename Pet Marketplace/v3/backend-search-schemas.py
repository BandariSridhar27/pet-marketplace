# backend/app/schemas/search.py
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

class SortOption(str, Enum):
    PRICE_ASC = "price_asc"
    PRICE_DESC = "price_desc"
    DATE_NEW = "date_new"
    DATE_OLD = "date_old"
    POPULARITY = "popularity"
    RATING = "rating"
    DISTANCE = "distance"


class FilterOptions(BaseModel):
    species: Optional[List[str]] = None
    breeds: Optional[List[str]] = None
    price_min: Optional[float] = None
    price_max: Optional[float] = None
    age_min: Optional[int] = None
    age_max: Optional[int] = None
    gender: Optional[List[str]] = None
    vaccinated: Optional[bool] = None
    neutered: Optional[bool] = None
    location: Optional[str] = None
    radius_km: Optional[int] = None
    breeder_verified: Optional[bool] = None


class SearchRequest(BaseModel):
    query: Optional[str] = None
    filters: Optional[FilterOptions] = None
    sort_by: Optional[SortOption] = SortOption.DATE_NEW
    page: int = 1
    limit: int = 20


class BreederInfo(BaseModel):
    id: int
    name: str
    rating: float
    is_verified: bool
    location: Optional[str] = None


class SellerInfo(BaseModel):
    id: int
    name: str
    rating: float
    is_verified: bool


class PetSearchResult(BaseModel):
    id: int
    name: str
    species: str
    breed: str
    age_months: int
    gender: str
    price: float
    discounted_price: Optional[float] = None
    discount_percentage: float = 0
    description: Optional[str] = None
    is_vaccinated: bool
    is_neutered: bool
    image_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    breeder: BreederInfo
    views: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class ProductSearchResult(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    category: str
    brand: Optional[str] = None
    price: float
    compare_price: Optional[float] = None
    discount_percentage: float = 0
    stock: int
    image_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    seller: SellerInfo
    views: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class SearchResponse(BaseModel):
    total: int
    skip: int
    limit: int
    results: List[Any]  # Can be PetSearchResult or ProductSearchResult


class SearchSuggestion(BaseModel):
    type: str  # pet, breed, seller, product
    value: str
    label: str


class FilterOption(BaseModel):
    value: str
    label: str
    count: Optional[int] = None


class PriceRange(BaseModel):
    min: float
    max: float


class AgeRange(BaseModel):
    min: int
    max: int


class FilterOptionsResponse(BaseModel):
    species: Optional[List[str]] = None
    breeds: Optional[List[str]] = None
    categories: Optional[List[str]] = None
    brands: Optional[List[str]] = None
    price_range: Optional[PriceRange] = None
    age_range: Optional[AgeRange] = None
    gender: Optional[List[str]] = None
    health: Optional[Dict[str, List[bool]]] = None