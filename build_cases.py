"""Builds the three case study pages in work/ from the content below."""
import html

HEAD = '''<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} · Kruthin H Hoogar</title>
  <meta name="description" content="{desc}">
  <meta name="theme-color" content="#0F1A14">
  <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,400..900&family=Climate+Crisis&family=Space+Grotesk:wght@400;500&family=Space+Mono&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../styles.css">
  <script>try{{var t=new URLSearchParams(location.search).get("theme")||localStorage.getItem("theme");if(t==="light")document.documentElement.dataset.theme="light"}}catch(e){{}}</script>
</head>
<body>
  <!-- Light switch: pull the cord to turn the bulb (and the light theme) on or off -->
  <div class="lamp" id="lamp">
    <div class="lamp__hang">
      <span class="lamp__cord"></span>
      <svg class="lamp__bulb" viewBox="0 0 64 96" aria-hidden="true">
        <circle class="lamp__glow" cx="32" cy="58" r="30"/>
        <rect class="lamp__cap" x="22" y="0" width="20" height="20" rx="3"/>
        <path class="lamp__thread" d="M22,7 H42 M22,13 H42"/>
        <path class="lamp__glass" d="M24,20 H40 C40,28 54,36 54,56 C54,74 44,86 32,86 C20,86 10,74 10,56 C10,36 24,28 24,20 Z"/>
        <path class="lamp__filament" d="M27,22 L27,46 Q32,38 37,46 L37,22 M27,46 Q24,56 30,58 Q36,60 34,52 Q32,46 30,52"/>
      </svg>
    </div>
    <button class="lamp__pull" id="lampPull" type="button" aria-pressed="false" aria-label="Pull the cord to turn the light on">
      <span class="lamp__string"></span>
      <span class="lamp__knob"></span>
    </button>
  </div>

  <header class="top">
    <a class="top__name" href="../index.html">KRUTHIN</a>
    <span class="top__lamp" aria-hidden="true"></span>
    <nav class="top__nav" aria-label="Main">
      <a href="../index.html#work">Work</a>
      <a href="../index.html#about">About</a>
      <a href="../index.html#contact">Contact</a>
    </nav>
    <a class="top__name top__name--right" href="../index.html">HOOGAR</a>
  </header>
  <main class="case">
'''

FOOT = '''  </main>
  <footer class="foot">
    <span>Designed and coded by Kruthin H Hoogar</span>
    <span>© 2026</span>
  </footer>
  <script src="../script.js"></script>
</body>
</html>
'''

e = html.escape


def section(label, inner):
    return f'''    <section class="case__section">
      <h2 class="case__label">{e(label)}</h2>
      <div class="case__body">
{inner}
      </div>
    </section>
'''


def para(t):
    return f"        <p>{e(t)}</p>"


def bullets(items):
    lis = "\n".join(f"          <li>{e(i)}</li>" for i in items)
    return f"        <ul>\n{lis}\n        </ul>"


def named(items):
    lis = "\n".join(f"          <li><strong>{e(a)}</strong> {e(b)}</li>" for a, b in items)
    return f"        <ul class=\"case__named\">\n{lis}\n        </ul>"


def page(p):
    out = HEAD.format(title=e(p["title"]), desc=e(p["goal"]))
    out += '    <a class="case__back" href="../index.html#work">← Back to the work</a>\n'
    out += f'    <p class="card__meta"><span>{p["num"]}</span> {e(p["kind"])}</p>\n'
    out += f'    <h1 class="heading">{e(p["heading"])}</h1>\n'
    out += f'    <p class="case__intro">{e(p["intro"])}</p>\n'
    out += '    <dl class="case__overview">\n'
    for k, v in [("Role", "UX/UI Designer (solo)"), ("Platform", p["platform"]), ("Year", p.get("year", "2026"))]:
        out += f'      <div><dt>{k}</dt><dd>{e(v)}</dd></div>\n'
    out += '    </dl>\n'
    out += '    <ul class="case__tools" aria-label="Tools">\n'
    for name, use in p["tools"]:
        out += f'      <li><strong>{e(name)}</strong> {e(use)}</li>\n'
    out += '    </ul>\n'
    if p.get("story"):
        out += section("The story", "\n".join(para(t) for t in p["story"]))
    out += section("Problem statement", para(p["statement"]))
    out += section("Goal", para(p["goal"]))
    out += section("What I noticed", bullets(p["noticed"]))
    out += section("The solution", named(p["solution"]))
    imgs = "\n".join(f'      <figure><img src="../assets/{f}" alt="{e(p["title"])}: {e(c)}" loading="lazy"><figcaption>{e(c)}</figcaption></figure>'
                     for f, c in p["screens"])
    wide = " case__screens--wide" if p.get("wide") else ""
    out += f'    <div class="case__screens{wide}">\n{imgs}\n    </div>\n'
    out += section("Design decisions", named(p["decisions"]))
    out += section("What I learned", para(p["learned"]))
    if p.get("figma"):
        out += ('    <div class="case__figma">\n'
                '      <p class="case__figma-label">See the design</p>\n'
                '      <p class="case__figma-text">Every screen, component and detail of this project lives in Figma. Take a closer look.</p>\n'
                f'      <a class="button" href="{e(p["figma"])}" target="_blank" rel="noopener">View in Figma ↗</a>\n'
                '    </div>\n')
    out += '    <p class="case__next"><a class="button button--ghost" href="../index.html#work">See more work →</a></p>\n'
    out += FOOT
    return out


PAGES = {
    "student-app.html": dict(
        figma="https://www.figma.com/design/SVVJ6IRZcD7AsFErtqXYkl/INSTITUTION-ACTION-%E2%80%93-Student-App?node-id=0-1",
        intro="One app for a student's whole college life: results, campus updates, events and their schedule, all in one place.",
        title="Student App", heading="STUDENT APP", num="01", kind="App design · 2025", year="2025",
        platform="Mobile app",
        tools=[("Figma", "UI design and prototype"), ("Adobe Illustrator", "icons and illustrations"),
               ("Adobe Photoshop", "profile and banner images")],
        story=["During my degree, I noticed my college had no proper app for students. Results were on one portal, announcements came through WhatsApp groups, events went up on notice boards, and keeping track of everything depended on luck and friends.",
               "I designed this app to fix the problem I faced every day as a student."],
        statement="Students have no single, reliable place to track their college life, so they miss deadlines, events and important updates scattered across portals, notice boards and group chats.",
        goal="Design one simple app that gives every student a clear view of their academics, campus life and schedule, in a place they'd actually open every day.",
        noticed=["Important updates were spread across too many channels, and messages got buried in busy group chats.",
                 "Students checked results and attendance on slow, hard-to-use college portals.",
                 "Club activities and campus events were easy to miss without a central calendar.",
                 "There was no simple way to keep a student profile and resume ready for placements."],
        solution=[("Simple login:", "students sign in with the USN they already have."),
                  ("Campus home:", "CGPA, upcoming fests and fee status at a glance, with quick links to clubs, resume, results and the calendar."),
                  ("Unified calendar:", "classes, exams, holidays and events in one view, with a month, week and agenda layout."),
                  ("Student profile:", "academic details and achievements in one place, ready for placements.")],
        screens=[("student-1.webp", "Login with USN"), ("student-2.webp", "Campus home"),
                 ("student-3.webp", "Unified calendar"), ("student-4.webp", "Student profile")],
        decisions=[("Everything important on one screen.", "The home screen works like a dashboard, so students get answers without digging through menus."),
                   ("Familiar login.", "Using the USN removes the friction of new accounts and passwords."),
                   ("Calm, trustworthy colours.", "Deep blue and soft purple keep the app feeling official but friendly."),
                   ("Clear card layout.", "Each feature lives in its own card, making the app easy to scan between classes.")],
        learned="Designing for a problem I lived through helped me make decisions with real empathy. Next, I'd test the app with classmates to see which features they use most, and explore notifications so important updates are never missed.",
    ),
    "yumzo.html": dict(
        figma="https://www.figma.com/design/uZ5PX0t4yK5aBE44BkiJbu/Yumzo---Product-Detail?node-id=35-190",
        intro="A food app that makes finding and ordering a meal quick, simple and a little bit fun.",
        title="Yumzo", heading="YUMZO", num="02", kind="Food app · App design · 2026",
        platform="Mobile app",
        tools=[("Figma", "UI design and prototype"), ("Adobe Photoshop", "food photo editing and background removal"),
               ("Adobe Illustrator", "Yumzo logo and icons")],
        statement="Ordering food often feels slow and overwhelming. Menus are cluttered, customising a meal is confusing, and after paying, users are left wondering when their food will arrive.",
        goal="Make going from hungry to ordered quick, simple and a little bit fun.",
        noticed=["Too many choices and banners on the home screen make it hard to decide.",
                 "Customising a dish (size, extras) is often hidden or confusing.",
                 "Unclear bill breakdowns make people hesitate at checkout.",
                 "Waiting without clear updates is the most stressful part of ordering."],
        solution=[("Friendly home screen:", "a personal greeting, quick search, offers and simple food categories."),
                  ("Product page:", "a large, appetising photo, ratings, and clear options for size and add-ons."),
                  ("Clear cart:", "items, quantities, coupons and a transparent bill breakdown before checkout."),
                  ("Live order tracking:", "arrival time, order stages and rider details, so users always know where their food is.")],
        screens=[("yumzo-1.webp", "Home"), ("yumzo-2.webp", "Product page"),
                 ("yumzo-3.webp", "Cart"), ("yumzo-4.webp", "Live order tracking")],
        decisions=[("Warm, appetising palette.", "Deep red and cream make the food the hero and give Yumzo a cosy personality."),
                   ("Big food photography.", "People decide with their eyes first, so images lead every screen."),
                   ("One clear action per screen.", "“Add to cart”, “Checkout” and “Back to home” are always obvious."),
                   ("Reassurance after ordering.", "The tracking screen turns waiting into something clear and calm.")],
        learned="Food apps are about emotion as much as function. Small details like the greeting, photos and progress updates shape how the experience feels. Next, I'd add reorder and favourites to make repeat orders even faster.",
    ),
    "raahi.html": dict(
        figma="https://www.figma.com/design/Veuy3TzxZtJ93GyOrtVBqK/travel-website?node-id=0-1",
        intro="A travel website for small-group journeys across India and Asia, designed to feel calm, premium and easy to plan.",
        title="Raahi Journeys", heading="RAAHI JOURNEYS", num="03", kind="Travel website · Website design · 2026",
        platform="Website (desktop)", wide=True,
        tools=[("Figma", "website design and prototype"), ("Adobe Photoshop", "photo retouching and colour grading"),
               ("Adobe Lightroom", "consistent moody tones across travel photos"), ("Adobe Illustrator", "compass logo and icons")],
        statement="People who want group trips find it hard to trust tour companies and compare journeys, because many travel websites feel loud, cluttered and salesy.",
        goal="Design a calm, premium travel website that makes small-group journeys feel trustworthy, inspiring and easy to plan.",
        noticed=["Many travel sites overload visitors with pop-ups, offers and flashy banners.",
                 "Key trip details like duration, group size and price are often hard to find.",
                 "Trust signals such as reviews and real departure dates usually sit far down the page.",
                 "Planning a trip means jumping between many pages to compare options."],
        solution=[("Inspiring home page:", "“Go further. Travel slower.” sets a calm mood, with a simple search by destination, month, travellers and pick-up city."),
                  ("Trust up front:", "the Google rating, review count and next departure appear right on the home page."),
                  ("Region pages:", "South India groups places by state, with quick facts like best season and starting price."),
                  ("Tour detail pages:", "duration, group size, route and stays shown clearly, with a photo gallery to bring the trip to life.")],
        screens=[("raahi-home-hd.webp", "Home page"), ("raahi-south-hd.webp", "South India region page"),
                 ("raahi-tour-hd.webp", "Tour detail page")],
        decisions=[("Dark, minimal style.", "It lets the photography shine and gives the brand a premium, unhurried feel."),
                   ("Elegant serif headings.", "They add warmth and a travel-magazine character."),
                   ("Facts before fluff.", "Every page shows the details travellers care about first."),
                   ("Consistent navigation.", "Clear sections (International, South India, North India) make exploring easy.")],
        learned="In travel, trust and mood sell more than discounts. Designing a full website taught me to keep a consistent system across many pages. Next, I'd design the booking flow and the mobile version.",
    ),
}

if __name__ == "__main__":
    for fn, p in PAGES.items():
        with open(f"work/{fn}", "w") as f:
            f.write(page(p))
        print("wrote", fn)
