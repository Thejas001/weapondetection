# Goal Description
The user wants fully isolated login systems for the Admin and Police modules, completely mirroring the User module's existing login template. This will eliminate the 404 navigation faults and uncouple the React frontends from the Flask HTML portal. I will also restore the explicit role-checking boundaries within the Flask `/api/login` endpoint since the React frontends can now safely bind their respective hardware-encoded roles ([admin](file:///C:/Users/maila/OneDrive/Desktop/Weapon%20Detection/app.py#1147-1163), [police](file:///C:/Users/maila/OneDrive/Desktop/Weapon%20Detection/app.py#770-785), [user](file:///C:/Users/maila/OneDrive/Desktop/Weapon%20Detection/app.py#1026-1036)) during authentication.

## Proposed Changes
### Authentication Portal Components (React)
- **`ui mockup+dummydata/admin/app/(auth)/login/page.tsx`**
  - Synthesize a clone of the [user](file:///C:/Users/maila/OneDrive/Desktop/Weapon%20Detection/app.py#1026-1036) login page utilizing the exact Lucide-react / Tailwind CSS schema.
  - Hardcode the API fetch payload binding to `role: 'admin'`.
  - Override the Next router success vector to `router.push('/')` to match the exact physical location of the Admin dashboard.
- **`ui mockup+dummydata/police/app/(auth)/login/page.tsx`**
  - Synthesize a clone of the [user](file:///C:/Users/maila/OneDrive/Desktop/Weapon%20Detection/app.py#1026-1036) login page utilizing the identical template.
  - Hardcode the API fetch payload binding to `role: 'police'`.
  - Override the Next router success vector to `router.push('/police/dashboard')` matching the Police dashboard.

### Authentication Enforcement (Flask Backend)
- **[app.py](file:///C:/Users/maila/OneDrive/Desktop/Weapon%20Detection/app.py)**
  - Restore the `AND role=?` query logic into `/api/login`. Since the React components are now cleanly mapped to exact hardcoded roles natively, role bleeding across forms is safely mitigated.

### Authentication Wrappers (SessionGuards)
- **[ui mockup+dummydata/user/app/(auth)/login/page.tsx](file:///c:/Users/maila/OneDrive/Desktop/Weapon%20Detection/ui%20mockup+dummydata/user/app/%28auth%29/login/page.tsx)**
  - Since the User login portal no longer needs to universally route Admin/Police traffic, remove the dynamic domain routing overrides and restore it natively to `router.push('/dashboard')` strictly locked to `role: 'user'`.

## Verification Plan
1. Ensure [start.bat](file:///C:/Users/maila/OneDrive/Desktop/Weapon%20Detection/start.bat) compiles the Admin and Police UI trees successfully without Webpack path errors.
2. Directly query `http://localhost:3001/login` and verify the React component mounts natively instead of returning 404.
