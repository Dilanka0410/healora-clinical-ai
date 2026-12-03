import json
import os
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Optional

from dotenv import load_dotenv

try:
    import httpx
except ImportError:
    httpx = None

ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=True)

SUPABASE_URL = (os.getenv("SUPABASE_URL") or "").strip().strip('"').strip("'").rstrip("/")
SUPABASE_SERVICE_KEY = (
    os.getenv("SUPABASE_SERVICE_KEY") or os.getenv("SUPABASE_KEY") or ""
).strip().strip('"').strip("'")

supabase_connected = False
supabase_init_error: Optional[str] = None

if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    supabase_init_error = "SUPABASE_URL or SUPABASE_SERVICE_KEY (or SUPABASE_KEY) is missing in environment"
    print(f"⚠️ Supabase REST disabled: {supabase_init_error}")
elif not (SUPABASE_URL.startswith("https://") or SUPABASE_URL.startswith("http://")):
    supabase_init_error = "SUPABASE_URL must start with https:// (expected https://<project-ref>.supabase.co)"
    print(f"⚠️ Supabase REST initialization skipped: {supabase_init_error}")
else:
    supabase_connected = True
    transport = "httpx" if httpx is not None else "urllib"
    print(f"✅ Supabase lightweight REST client configured ({transport}).")


def _build_headers(prefer: Optional[str] = None) -> dict[str, str]:
    headers = {
        "apikey": SUPABASE_SERVICE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}",
        "Content-Type": "application/json",
    }
    if prefer:
        headers["Prefer"] = prefer
    return headers


def _extract_error_message(status_code: int, body_text: str) -> str:
    detail = (body_text or "").strip()
    if detail:
        try:
            parsed = json.loads(detail)
            if isinstance(parsed, dict):
                parts = [
                    str(parsed.get(k))
                    for k in ("message", "details", "hint", "error", "code")
                    if parsed.get(k)
                ]
                if parts:
                    detail = " | ".join(parts)
        except Exception:
            pass
    return f"HTTP {status_code}: {detail}" if detail else f"HTTP {status_code}"


def supabase_rest_request(
    method: str,
    table: str,
    *,
    params: Optional[dict[str, str]] = None,
    payload: Any = None,
    prefer: Optional[str] = None,
    timeout: float = 12.0,
) -> tuple[Any, Optional[str]]:
    """Execute a lightweight PostgREST HTTP request against Supabase."""
    if not supabase_connected:
        return None, supabase_init_error or "Supabase REST client is not configured"

    url = f"{SUPABASE_URL}/rest/v1/{table}"
    if params:
        url = f"{url}?{urllib.parse.urlencode(params)}"

    headers = _build_headers(prefer=prefer)

    if httpx is not None:
        try:
            with httpx.Client(timeout=timeout) as client:
                response = client.request(method, url, headers=headers, json=payload)
            if response.status_code >= 400:
                err_msg = _extract_error_message(response.status_code, response.text)
                print(f"❌ [Supabase REST Error] {method} {table}: {err_msg}")
                return None, err_msg
            if not response.content:
                return [], None
            return response.json(), None
        except Exception as exc:
            print(f"❌ [Supabase REST Exception] {method} {table}: {exc}")
            return None, str(exc)

    # Zero-dependency urllib fallback
    data_bytes = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8").strip()
            return (json.loads(raw) if raw else []), None
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="ignore")
        err_msg = _extract_error_message(exc.code, err_body)
        print(f"❌ [Supabase REST Error] {method} {table}: {err_msg}")
        return None, err_msg
    except Exception as exc:
        print(f"❌ [Supabase REST Exception] {method} {table}: {exc}")
        return None, str(exc)


def rest_get_rows(table: str, params: dict[str, str]) -> tuple[list[dict], Optional[str]]:
    data, err = supabase_rest_request("GET", table, params=params)
    if err:
        return [], err
    return (data if isinstance(data, list) else []), None


def rest_upsert_rows(
    table: str,
    payload: dict | list,
    *,
    on_conflict: Optional[str] = None,
) -> tuple[list[dict], Optional[str]]:
    params = {"on_conflict": on_conflict} if on_conflict else None
    data, err = supabase_rest_request(
        "POST",
        table,
        params=params,
        payload=payload,
        prefer="return=representation,resolution=merge-duplicates",
    )
    if err:
        return [], err
    return (data if isinstance(data, list) else ([data] if isinstance(data, dict) else [])), None


def rest_patch_rows(
    table: str,
    params: dict[str, str],
    payload: dict,
) -> tuple[list[dict], Optional[str]]:
    data, err = supabase_rest_request(
        "PATCH",
        table,
        params=params,
        payload=payload,
        prefer="return=representation",
    )
    if err:
        return [], err
    return (data if isinstance(data, list) else ([data] if isinstance(data, dict) else [])), None


def rest_delete_rows(table: str, params: dict[str, str]) -> tuple[list[dict], Optional[str]]:
    data, err = supabase_rest_request(
        "DELETE",
        table,
        params=params,
        prefer="return=representation",
    )
    if err:
        return [], err
    return (data if isinstance(data, list) else ([data] if isinstance(data, dict) else [])), None
