import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import bcrypt
from datetime import datetime, timedelta, date
from app.database import SessionLocal, engine, Base
from app.models import User, Board, BoardMember, List, Task

Base.metadata.create_all(bind=engine)
db = SessionLocal()

try:
    existing = db.query(User).filter(User.username == "demo").first()
    if existing:
        print("Seed data already exists. Skipping.\nLogin with: demo / demo123")
        sys.exit(0)

    pw = bcrypt.hashpw("demo123".encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    users_data = [
        ("demo", "demo@kanban.dev"),
        ("alice", "alice@kanban.dev"),
        ("bob", "bob@kanban.dev"),
        ("carol", "carol@kanban.dev"),
        ("dave", "dave@kanban.dev"),
        ("eve", "eve@kanban.dev"),
        ("frank", "frank@kanban.dev"),
        ("grace", "grace@kanban.dev"),
        ("hank", "hank@kanban.dev"),
        ("iris", "iris@kanban.dev"),
        ("jack", "jack@kanban.dev"),
        ("kate", "kate@kanban.dev"),
    ]

    users = []
    for uname, email in users_data:
        u = User(username=uname, email=email, password_hash=pw)
        db.add(u)
        db.flush()
        users.append(u)
    db.commit()
    for u in users:
        db.refresh(u)
    print(f"Users created: {', '.join([u.username for u in users])} (all password: demo123)")

    user_map = {u.username: u for u in users}

    board1 = Board(name="Product Launch Q3", owner_id=user_map["demo"].id)
    board2 = Board(name="Sprint 24 — Mobile App", owner_id=user_map["alice"].id)
    board3 = Board(name="Design System Revamp", owner_id=user_map["carol"].id)
    db.add_all([board1, board2, board3])
    db.commit()
    db.refresh(board1); db.refresh(board2); db.refresh(board3)
    print(f"Boards created: '{board1.name}', '{board2.name}', '{board3.name}'")

    all_users = [u for u in users]
    for b in [board1, board2, board3]:
        for u in all_users:
            role = "admin" if u.id == b.owner_id else "member"
            db.add(BoardMember(board_id=b.id, user_id=u.id, role=role))
    db.commit()
    print("All 12 users added as members to all 3 boards")

    today = date.today()

    l1 = List(board_id=board1.id, title="To Do", position=0)
    l2 = List(board_id=board1.id, title="In Progress", position=1)
    l3 = List(board_id=board1.id, title="Done", position=2)
    l4 = List(board_id=board1.id, title="Icebox", position=3)
    db.add_all([l1, l2, l3, l4])
    db.commit()
    for l in [l1, l2, l3, l4]: db.refresh(l)

    l5 = List(board_id=board2.id, title="Backlog", position=0)
    l6 = List(board_id=board2.id, title="In Development", position=1)
    l7 = List(board_id=board2.id, title="QA Review", position=2)
    l8 = List(board_id=board2.id, title="Done", position=3)
    db.add_all([l5, l6, l7, l8])
    db.commit()
    for l in [l5, l6, l7, l8]: db.refresh(l)

    l9 = List(board_id=board3.id, title="Research", position=0)
    l10 = List(board_id=board3.id, title="In Progress", position=1)
    l11 = List(board_id=board3.id, title="Review", position=2)
    l12 = List(board_id=board3.id, title="Completed", position=3)
    db.add_all([l9, l10, l11, l12])
    db.commit()
    for l in [l9, l10, l11, l12]: db.refresh(l)
    print("Lists created (4 per board)")

    tasks = [
        # Board 1 — Product Launch Q3
        Task(list_id=l1.id, title="Design landing page mockup", description="Create Figma mockups including hero section, feature highlights, pricing tiers, and footer. Must support dark/light mode.", assigned_to=user_map["alice"].id, due_date=today + timedelta(days=3), position=0),
        Task(list_id=l1.id, title="Write API documentation", description="Document all REST endpoints with curl examples, auth requirements, rate limits, and error codes.", assigned_to=user_map["bob"].id, due_date=today + timedelta(days=5), position=1),
        Task(list_id=l1.id, title="Set up CI/CD pipeline", description="GitHub Actions workflow for test, build, deploy to staging on PR merge to main.", assigned_to=user_map["dave"].id, due_date=today + timedelta(days=7), position=2),
        Task(list_id=l1.id, title="User research interviews", description="Conduct 8 user interviews to validate onboarding flow and feature priorities.", assigned_to=user_map["eve"].id, due_date=None, position=3),
        Task(list_id=l1.id, title="SEO optimization", description="Add meta tags, structured data, sitemap generation, and lighthouse score targets.", assigned_to=user_map["frank"].id, due_date=today + timedelta(days=10), position=4),

        Task(list_id=l2.id, title="Implement JWT authentication", description="Login, register, refresh token rotation, password reset with email verification.", assigned_to=user_map["demo"].id, due_date=today + timedelta(days=1), position=0),
        Task(list_id=l2.id, title="Build notification center", description="In-app notification center with WebSocket real-time delivery for task assignments and mentions.", assigned_to=user_map["grace"].id, due_date=today + timedelta(days=4), position=1),
        Task(list_id=l2.id, title="Refactor payment module", description="Extract Stripe integration into dedicated service with idempotency keys and webhook handling.", assigned_to=user_map["hank"].id, due_date=today + timedelta(days=6), position=2),
        Task(list_id=l2.id, title="Performance optimization", description="Database query optimization, Redis caching layer, asset compression, CDN setup.", assigned_to=user_map["iris"].id, due_date=None, position=3),

        Task(list_id=l3.id, title="Monorepo initialization", description="Turborepo setup with shared ESLint, Prettier, TypeScript configs across packages.", assigned_to=user_map["demo"].id, due_date=today - timedelta(days=2), position=0),
        Task(list_id=l3.id, title="Design token system", description="Established color palette, typography scale, spacing units, and shadow tokens in Figma + code.", assigned_to=user_map["carol"].id, due_date=today - timedelta(days=1), position=1),
        Task(list_id=l3.id, title="Rate limiter middleware", description="Redis sliding window rate limiter with per-user and per-IP limits.", assigned_to=user_map["jack"].id, due_date=today - timedelta(days=3), position=2),
        Task(list_id=l3.id, title="Email template system", description="Responsive email templates for welcome, password reset, and weekly digests using MJML.", assigned_to=user_map["kate"].id, due_date=today - timedelta(days=4), position=3),

        Task(list_id=l4.id, title="Blockchain integration", description="Research feasibility of NFT-based loyalty rewards. Low priority — on hold.", assigned_to=None, due_date=None, position=0),
        Task(list_id=l4.id, title="VR meeting room", description="WebXR-based virtual meeting space for remote team collaboration. Future roadmap.", assigned_to=None, due_date=None, position=1),

        # Board 2 — Sprint 24 Mobile App
        Task(list_id=l5.id, title="Push notifications", description="FCM integration for iOS and Android with notification channels and grouping.", assigned_to=user_map["demo"].id, due_date=today + timedelta(days=8), position=0),
        Task(list_id=l5.id, title="Dark mode support", description="Full dark mode theme using system preference detection with manual override in settings.", assigned_to=user_map["carol"].id, due_date=None, position=1),
        Task(list_id=l5.id, title="Offline-first architecture", description="SQLite local storage with background sync engine. Handle conflict resolution with CRDT.", assigned_to=user_map["bob"].id, due_date=today + timedelta(days=14), position=2),
        Task(list_id=l5.id, title="App localization", description="i18n support for English, Spanish, French, German, Japanese, and Korean.", assigned_to=user_map["eve"].id, due_date=today + timedelta(days=21), position=3),

        Task(list_id=l6.id, title="Home screen redesign", description="Personalized feed with recent activity, quick actions, smart suggestions, and weather widget.", assigned_to=user_map["alice"].id, due_date=today + timedelta(days=3), position=0),
        Task(list_id=l6.id, title="Biometric authentication", description="Face ID and fingerprint unlock for app security. Fallback to PIN.", assigned_to=user_map["frank"].id, due_date=today + timedelta(days=5), position=1),
        Task(list_id=l6.id, title="Deep linking setup", description="Universal links (iOS) and app links (Android) for seamless web-to-app navigation.", assigned_to=user_map["grace"].id, due_date=today + timedelta(days=4), position=2),
        Task(list_id=l6.id, title="In-app analytics dashboard", description="User engagement metrics, retention cohorts, crash reporting, and funnel analysis.", assigned_to=user_map["hank"].id, due_date=None, position=3),
        Task(list_id=l6.id, title="Social sharing feature", description="Share screenshots and achievements to Instagram, Twitter, and WhatsApp.", assigned_to=user_map["iris"].id, due_date=today + timedelta(days=7), position=4),

        Task(list_id=l7.id, title="Interactive onboarding", description="5-screen carousel with tooltips, feature highlights, and permission requests.", assigned_to=user_map["jack"].id, due_date=today + timedelta(days=1), position=0),
        Task(list_id=l7.id, title="Full-text search", description="Search with autocomplete, recent searches, filters by category, and voice input support.", assigned_to=user_map["kate"].id, due_date=today + timedelta(days=2), position=1),
        Task(list_id=l7.id, title="Accessibility audit", description="WCAG 2.1 AA compliance check. Screen reader support, keyboard navigation, color contrast.", assigned_to=user_map["demo"].id, due_date=today + timedelta(days=1), position=2),

        Task(list_id=l8.id, title="Splash screen animation", description="Animated splash screen with logo reveal and progress indicator.", assigned_to=user_map["alice"].id, due_date=today - timedelta(days=1), position=0),
        Task(list_id=l8.id, title="App icon design", description="Created app icon set for all platform sizes including adaptive icons for Android.", assigned_to=user_map["carol"].id, due_date=today - timedelta(days=2), position=1),
        Task(list_id=l8.id, title="Crash reporting setup", description="Integrated Sentry for crash reporting with source maps and release tracking.", assigned_to=user_map["bob"].id, due_date=today - timedelta(days=3), position=2),

        # Board 3 — Design System Revamp
        Task(list_id=l9.id, title="Component audit", description="Audit existing 200+ components for consistency, accessibility, and performance.", assigned_to=user_map["carol"].id, due_date=today + timedelta(days=5), position=0),
        Task(list_id=l9.id, title="Design tool research", description="Compare Figma plugins, Storybook 8, and Zeroheight for design system documentation.", assigned_to=user_map["alice"].id, due_date=today + timedelta(days=3), position=1),
        Task(list_id=l9.id, title="Accessibility guidelines", description="Research and document WCAG 2.2 guidelines for component authors.", assigned_to=user_map["eve"].id, due_date=None, position=2),

        Task(list_id=l10.id, title="Button component refactor", description="Unify all button variants: primary, secondary, ghost, danger, icon-button with loading states.", assigned_to=user_map["demo"].id, due_date=today + timedelta(days=4), position=0),
        Task(list_id=l10.id, title="Form system overhaul", description="New form layout, validation patterns, error states, and field components.", assigned_to=user_map["dave"].id, due_date=today + timedelta(days=6), position=1),
        Task(list_id=l10.id, title="Typography scale", description="Implement fluid type scale with clamp() and CSS custom properties.", assigned_to=user_map["frank"].id, due_date=today + timedelta(days=2), position=2),
        Task(list_id=l10.id, title="Spacing and grid system", description="8px grid system with consistent spacing scale and responsive breakpoints.", assigned_to=user_map["grace"].id, due_date=today + timedelta(days=3), position=3),

        Task(list_id=l11.id, title="Button PR review", description="Review button component PR for accessibility, API design, and test coverage.", assigned_to=user_map["bob"].id, due_date=today + timedelta(days=1), position=0),
        Task(list_id=l11.id, title="Form system design review", description="Cross-team review of form system API design and migration strategy.", assigned_to=user_map["hank"].id, due_date=today + timedelta(days=2), position=1),
        Task(list_id=l11.id, title="Storybook deployment", description="Set up Chromatic for visual regression testing and auto-deploy Storybook to Vercel.", assigned_to=user_map["iris"].id, due_date=today + timedelta(days=1), position=2),

        Task(list_id=l12.id, title="Color palette definition", description="Defined light and dark color palettes with OKLCH color space for consistent perception.", assigned_to=user_map["carol"].id, due_date=today - timedelta(days=3), position=0),
        Task(list_id=l12.id, title="Shadow and elevation tokens", description="Created shadow token scale for elevation across cards, modals, and toasts.", assigned_to=user_map["jack"].id, due_date=today - timedelta(days=5), position=1),
        Task(list_id=l12.id, title="Border radius system", description="Established border radius scale: none, sm, md, lg, xl, full for consistent rounding.", assigned_to=user_map["kate"].id, due_date=today - timedelta(days=4), position=2),
        Task(list_id=l12.id, title="Icon library setup", description="Set up Lucide icons with tree-shaking and consistent 24px default size.", assigned_to=user_map["alice"].id, due_date=today - timedelta(days=6), position=3),
    ]

    db.add_all(tasks)
    db.commit()
    print(f"Tasks created: {len(tasks)} total across all boards")

    print("\n" + "="*50)
    print("✅ Seed complete! Login credentials:")
    print("   Username: demo")
    print("   Password: demo123")
    print("="*50)

except Exception as e:
    db.rollback()
    print(f"Error: {e}")
    raise
finally:
    db.close()
