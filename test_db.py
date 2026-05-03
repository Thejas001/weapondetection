import urllib.request
import json

url = "http://localhost:5000/api/test-db"
try:
    with urllib.request.urlopen(url) as response:
        result = json.loads(response.read().decode('utf-8'))
        print("API Test DB Result:")
        for user in result.get("users", []):
            print(user)
except Exception as e:
    print("Error:", e)
