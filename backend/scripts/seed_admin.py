import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from app.core.security import get_password_hash
from app.database import SessionLocal, init_db
from app.models.user import User


def main():
    email = os.getenv("ADMIN_EMAIL", "admin@example.com").lower()
    password = os.getenv("ADMIN_PASSWORD", "Admin@12345")

    init_db()
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if user:
            user.is_admin = True
            user.password_hash = get_password_hash(password)
        else:
            user = User(
                email=email,
                password_hash=get_password_hash(password),
                name="Admin",
                is_admin=True,
                target_roles="Junior Developer, Software Engineer",
                preferred_locations="Remote",
                tech_stack="Python, React, SQL",
            )
            db.add(user)
        db.commit()
        print(f"Admin ready: {email} / {password}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
