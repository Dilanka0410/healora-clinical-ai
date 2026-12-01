import os
from pathlib import Path
from dotenv import load_dotenv

try:
    from supabase import create_client, Client
except ImportError:
    create_client = None
    Client = None

ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=True)

SUPABASE_URL = (os.getenv("SUPABASE_URL") or "").strip().strip('"').strip("'")
SUPABASE_SERVICE_KEY = (os.getenv("SUPABASE_SERVICE_KEY") or "").strip().strip('"').strip("'")

supabase = None
supabase_init_error = None

if create_client is None:
    supabase_init_error = "supabase package is not installed"
    print(f"⚠️ Supabase client disabled: {supabase_init_error}")
elif not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    supabase_init_error = "SUPABASE_URL or SUPABASE_SERVICE_KEY is missing in environment"
    print(f"⚠️ Supabase client disabled: {supabase_init_error}")
elif not (SUPABASE_URL.startswith("https://") or SUPABASE_URL.startswith("http://")):
    supabase_init_error = "SUPABASE_URL must start with https:// (expected https://<project-ref>.supabase.co)"
    print(f"⚠️ Supabase client initialization skipped: {supabase_init_error}")
else:
    try:
        supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
        print("✅ Supabase client initialized.")
    except Exception as exc:
        supabase = None
        supabase_init_error = str(exc)
        print(f"⚠️ Supabase client initialization failed (running in local mode): {exc}")
