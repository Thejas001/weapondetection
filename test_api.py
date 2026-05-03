import urllib.request
import urllib.parse
import json

def test_login(username, password, role):
    try:
        url = "http://127.0.0.1:5000/api/login"
        data = json.dumps({
            "username": username,
            "password": password,
            "role": role
        }).encode('utf-8')
        
        req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
        response = urllib.request.urlopen(req)
        print(f"Testing {role} login:", response.getcode())
        print("Response:", response.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        print(f"Testing {role} login HTTPError:", e.code)
        print("Response:", e.read().decode('utf-8'))
    except Exception as e:
        print("Error:", str(e))

if __name__ == "__main__":
    test_login("admin", "admin123", "admin")
    test_login("police", "police123", "police")
    test_login("user", "user123", "user")
