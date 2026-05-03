import sqlite3
conn = sqlite3.connect('admin.sqlite3')
c = conn.cursor()

# Show current state
print("=== CURRENT USERS ===")
c.execute('SELECT id,username,password,role,status FROM users')
for row in c.fetchall():
    print(row)

# Reset default account passwords
c.execute("UPDATE users SET password='admin123' WHERE username='admin' AND role='admin'")
c.execute("UPDATE users SET password='police123' WHERE username='police' AND role='police'")
c.execute("UPDATE users SET password='user123' WHERE username='user' AND role='user'")

# Make sure all are active
c.execute("UPDATE users SET status='active' WHERE username IN ('admin','police','user')")

conn.commit()

# Verify
print("\n=== AFTER FIX ===")
c.execute('SELECT id,username,password,role,status FROM users WHERE id <= 3')
for row in c.fetchall():
    print(row)

conn.close()
print("Done!")
