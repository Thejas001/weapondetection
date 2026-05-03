import urllib.request
import urllib.parse
import json
import http.cookiejar

base_url = "http://localhost:5000"

def test_login(username, password, role):
    print(f"\n--- Testing login for {username} ({role}) ---")
    cj = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    
    data = json.dumps({
        "username": username,
        "password": password,
        "role": role
    }).encode('utf-8')
    
    req = urllib.request.Request(f"{base_url}/api/login", data=data, headers={'Content-Type': 'application/json'})
    
    try:
        with opener.open(req) as response:
            print("Login Response:", response.status, response.read().decode('utf-8'))
            
        # Test session
        req2 = urllib.request.Request(f"{base_url}/api/session")
        with opener.open(req2) as response:
            print("Session Check:", response.status, response.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        print("Login Error HTTP:", e.code, e.read().decode('utf-8'))
    except Exception as e:
        print("Error:", str(e))

def test_register(username, password, role):
    print(f"\n--- Testing registration for {username} ({role}) ---")
    data = json.dumps({
        "username": username,
        "password": password,
        "role": role
    }).encode('utf-8')
    
    req = urllib.request.Request(f"{base_url}/api/register", data=data, headers={'Content-Type': 'application/json'})
    
    try:
        with urllib.request.urlopen(req) as response:
            print("Registration Response:", response.status, response.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        print("Registration Error HTTP:", e.code, e.read().decode('utf-8'))
    except Exception as e:
        print("Error:", str(e))

test_login("admin", "admin123", "admin")
test_login("police", "police123", "police")
test_login("user", "user123", "user")

test_register("testme", "test123", "user")
test_login("testme", "test123", "user")
