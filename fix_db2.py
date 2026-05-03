import sqlite3
conn = sqlite3.connect('admin.sqlite3')
c = conn.cursor()

# Show current passwords
c.execute(
    'SELECT id,username,password,role FROM users '
    'WHERE id <= 3'
)
print("Current:", c.fetchall())

# Reset to correct passwords
c.execute(
    "UPDATE users SET password='admin123' "
    "WHERE username='admin' AND role='admin'"
)
c.execute(
    "UPDATE users SET password='police123' "
    "WHERE username='police' AND role='police'"
)
c.execute(
    "UPDATE users SET password='user123' "
    "WHERE username='user' AND role='user'"
)
conn.commit()

# Verify
c.execute(
    'SELECT id,username,password,role FROM users '
    'WHERE id <= 3'
)
print("Fixed:", c.fetchall())
conn.close()
