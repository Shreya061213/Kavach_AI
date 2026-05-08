import os
from typing import Optional

from supabase import Client, create_client
from pydantic import BaseModel


class SupabaseConfig(BaseModel):
    url: str
    key: str
    jwt_secret: Optional[str] = None


def get_supabase_config() -> SupabaseConfig:
    """Get Supabase configuration from environment."""
    return SupabaseConfig(
        url=os.getenv("SUPABASE_URL", ""),
        key=os.getenv("SUPABASE_ANON_KEY", ""),
        jwt_secret=os.getenv("SUPABASE_JWT_SECRET")
    )


def create_supabase_client() -> Client:
    """Create and return Supabase client."""
    config = get_supabase_config()
    if not config.url or not config.key:
        raise ValueError("SUPABASE_URL and SUPABASE_ANON_KEY must be set")

    return create_client(config.url, config.key)


# Global client instance
supabase: Optional[Client] = None


def get_supabase_client() -> Client:
    """Get or create Supabase client."""
    global supabase
    if supabase is None:
        supabase = create_supabase_client()
    return supabase