# Raisoni College Hub

A responsive, baby-pink and white student portal for browsing question resources by branch and semester.

## Branches
Electrical, Mechanical, Civil, Information Technology, AIML, Data Science, Computer Science, and Artificial Intelligence. Semesters 1–6 are available.

## Run locally
Open `index.html` in a browser, or serve this folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish and share
In the GitHub repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/(root)`, and save. After GitHub Pages finishes deploying, share:

`https://simran640.github.io/raisoni-college-hub/`

The site has a share button that opens your phone/computer's share sheet where supported, or copies the website link.

## Demo limitation
This is a static website. Uploaded files and their details are stored in the browser that submitted them; they are not sent to a server or visible to other students. To make contributions truly shared, add a backend with authentication, file storage, and moderation (for example Supabase Storage/Database).
