# Message to send your friend

Copy everything between the lines below and send it as one message. Do not include the WashDesk password in the message; give it to your friend separately.

---

Hi — I had a simple app built for the car wash so you can see time and cost per car (labor and supplies). You can set it up yourself on your phone or a computer. Here are the steps.

1. Open https://washdesk.onrender.com/ in your browser. The first visit after it has been sitting idle can take about a minute to wake up — if it looks stuck, wait and refresh once.

2. Sign in with the username **owner** and the password I gave you (I'm sending the password separately — don't post it anywhere public).

3. When you first sign in, a setup wizard should start. If you see a demo shop called Harbor Shine instead and you want your own numbers, open **Settings** and choose **Start fresh**, then go through the wizard.

4. In the wizard, enter:
   - Your shop name
   - Each wash bay (name and type, like automatic, self-serve, or detail)
   - Each employee (name, role, and hourly pay)
   - Payroll extras (things like taxes or benefits, as a percent on top of wages)
   - Supplies (soap, wax, towels, and so on) and about how much each car size uses
   - Your wash packages and prices
   You can skip cameras in the wizard and add them in the next step. Finish the wizard when you're ready.

5. Connect your Reolink cameras. Open **Cameras** in the app (there is a full guide at the top of that page). Short version:
   - In the Reolink app, open the camera or NVR, then go to **More Features → Advanced Network Settings → Server Settings** and turn **RTSP** on (port 554 unless you already changed it).
   - Write down the camera's IP address (or the NVR / Home Hub IP if the cameras go through one of those).
   - For a single camera, the stream address looks like: `rtsp://USERNAME:PASSWORD@CAMERA_IP/Preview_01_sub` (use `/Preview_01_main` for a clearer picture). If you changed the port, put `:` and the port number after the IP.
   - For an NVR or Home Hub, use the NVR/Hub login, and change `01` to `02`, `03`, and so on for each channel (channel 1 is 01, channel 2 is 02).
   - In WashDesk, click **Add camera**, name it, pick the bay, paste that address, save, then tap **Test connection**. Reolink recommends a camera password without special characters in this address. You can also paste the same address into VLC (Media → Open Network Stream) on a shop computer to confirm it works on your Wi-Fi.

6. Sign up for the free car-counting service and paste your key into WashDesk:
   - Open https://app.roboflow.com and create a free account (email or Google is fine). Choose the Free plan — you should not need a credit card.
   - After you sign in, go to https://app.roboflow.com/settings/api (or click your workspace → Settings → API Keys) and copy the **Private API Key**. Treat it like a password.
   - In WashDesk, open **Settings**, paste the key into **Roboflow API key**, leave the model as **coco/50**, and click **Save car-detection settings**.
   - Go back to **Cameras** and use **Count cars in a photo** to upload a snapshot from a bay (or any photo of cars) and see a count.

7. A straight note about the cameras: this online app cannot watch a live Reolink feed that only lives on the shop Wi-Fi (addresses like 192.168…). Saving the stream address is still useful, and counting cars from a photo you upload works once the Roboflow key is saved. Live, automatic counting from the shop cameras would need WashDesk running on a computer at the wash, or the camera carefully published so it has a public address.

If anything looks off, tell me and I'll help.

---
