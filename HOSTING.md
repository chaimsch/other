# Host the car wash demo for free (to show a friend)

You can put **WashDesk** on the internet for **$0** using [Render](https://render.com)’s free Web Service plan. No credit card is required for the free plan. This file is written for someone who is not a developer.

**Sign in:** username `owner`, password `wash-demo`. You can change the password in Settings after you sign in.

This package is already set up for Render: it uses a small dependency list, listens on the port Render provides, and **loads example data automatically** the first time it starts (and again after the free server sleeps and its temporary disk is cleared).

**Important limitations of the free plan** (from [Render’s free-plan docs](https://render.com/docs/free)):

- The site **goes to sleep after 15 minutes** with no visitors. The next visit can take about a minute to wake it up.
- **Saved data is temporary.** Anything added in the dashboard is lost when the service sleeps, restarts, or is redeployed. Example data is loaded again automatically.
- There is a simple owner login (username `owner`, default password `wash-demo`). Anyone who has the link **and** that password can view and edit the demo. Change the password before sharing if you want a little more privacy, and do not put real employee or business data on a free demo host.
- Each Render workspace gets **750 free instance hours per month**. One always-awake service would use them up; because this one sleeps when idle, a demo for a friend usually stays well under the cap.

## Simplest path: a free GitHub repo + Render

Render builds your app from a Git repository (GitHub, GitLab, or Bitbucket) or from a prebuilt Docker image. It does **not** accept a zip upload of a Python web service. See [Deploy your own code](https://render.com/docs/web-services).

### 1. Create a free GitHub account and a new repository

1. Go to [https://github.com/signup](https://github.com/signup) and create a free account (or log in).
2. Click the green **New** button to create a repository.
3. Name it something like `washdesk`. You can make it **Private** so only you (and Render, once you connect it) see the code.
4. Click **Create repository**.
5. On the empty repo page, look for **uploading an existing file** (or “uploading files”).
6. Upload the contents of this folder — or upload `carwash-deploy.zip` and, if GitHub only stores the zip, that’s fine as a backup, but Render needs the **unzipped project files** in the repo (the folder that contains `render.yaml`, `backend/`, `frontend/`, and `requirements-deploy.txt`).
7. Commit the files to the repo.

(If you are comfortable with git on your computer, you can also unzip `carwash-deploy.zip` and push it with `git` instead of the website upload.)

### 2. Create a free Render account and deploy

1. Go to [https://render.com](https://render.com) and sign up. Signing in with your GitHub account is the easiest path.
2. In the Render dashboard, click **New** → **Web Service**.
3. Choose **Git Provider**, connect GitHub if asked, and select the `washdesk` repository. Click **Connect**.
4. Confirm these settings (they should also appear if Render reads `render.yaml`):
   - **Language / Runtime:** Python
   - **Build Command:** `pip install -r requirements-deploy.txt`
   - **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
   - **Instance type / Plan:** **Free**
5. Click **Deploy web service**.
6. Wait a few minutes. Render will give you a public URL like `https://washdesk.onrender.com`.
7. Open that URL on your phone and send it to your friend. The first visit after a nap may show a loading page for about a minute; after that the dashboard should appear with the example data already filled in.

### Alternative: deploy a public Git repo you don’t own

If the code is already in a **public** GitHub repo, you can skip connecting your own GitHub account: in **New → Web Service**, choose **Public Git Repository**, paste the repo URL, and use the same build/start commands and the Free plan. Render documents this at [https://render.com/docs/web-services](https://render.com/docs/web-services). Public repos can be copied by anyone, so this is only for code you are willing to share.

### Alternative: a prebuilt Docker image

Render can also deploy from an **existing image** on Docker Hub ([docs](https://render.com/docs/deploying-an-image)). That still means someone has to build and publish the image first. This folder includes a `Dockerfile` if you want that later; it is not required for the Git + Python steps above.

## Can I host this without Git at all?

Render itself does not offer a “upload a zip” button for a Python web service. The no-git options that actually work:

- **PythonAnywhere (free account):** Upload `carwash-deploy.zip` on the **Files** page, unzip it in a Bash console, install the slim requirements, and create an ASGI website. File upload is documented at [https://help.pythonanywhere.com/pages/UploadingAndDownloadingFiles/](https://help.pythonanywhere.com/pages/UploadingAndDownloadingFiles/). FastAPI on PythonAnywhere is an **experimental** ASGI feature and takes a few command-line steps: [https://help.pythonanywhere.com/pages/ASGICommandLine/](https://help.pythonanywhere.com/pages/ASGICommandLine/). This works without Git, but it is more technical than Render.
- **Render “Existing Image”:** Only if a Docker image is already published somewhere (see above).

**Recommendation:** For showing a friend quickly, use the GitHub + Render free plan path. GitHub’s website can upload the project files; you do not have to use the git command line.

## After it is live

- Use the dashboard to click around, simulate a car, and show alerts and costs.
- Remember: this is **example data**, the server may sleep, and edits will not last on the free plan. Sign in with `owner` / `wash-demo` (or the password you set).
- When you want a lasting system with real washes and a login, you will need a paid plan (or another host) with a persistent database.
