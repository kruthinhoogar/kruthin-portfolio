# Kruthin Hoogar — Portfolio

My design portfolio: app and website projects, illustrations and a little bit of code.
Designed in Figma and coded by hand in HTML, CSS and JavaScript. No build step.

## What's inside

```
index.html          home page: intro, about me, the work, contact
styles.css          all styles (colours and fonts are at the top)
script.js           intro animation and scroll reveal
work/               one page per project
assets/             images (WebP) and favicon
```

## Run it on your computer

Open `index.html` in your browser. That's it.

## Add or change project screenshots

Put screenshots in `assets/` as WebP or PNG with these names
(or change the file names in `index.html` and the `work/` pages):

- Student app: `student-1`, `student-2`, `student-3`
- Food app: `yumzo-1`, `yumzo-2`, `yumzo-3`
- Raahi Journeys: `raahi-home`, `raahi-south`, `raahi-tour`

## Publish with GitHub and Vercel

1. Create a new repository on GitHub, for example `portfolio`.
2. In this folder, run:
   ```
   git init
   git add .
   git commit -m "First version of my portfolio"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/portfolio.git
   git push -u origin main
   ```
3. Go to vercel.com, sign in with GitHub, click **Add New → Project**,
   import `portfolio`, leave every setting as it is and click **Deploy**.
4. Every time you push a change to GitHub, Vercel updates the live site.
