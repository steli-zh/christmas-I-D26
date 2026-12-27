# Christmas Arcade

A small two-player game for phones. Plain HTML, CSS and JavaScript, no build step.

**Site:** https://steli-zh.github.io/christmas-I-D26/

## Set it up (about 15 minutes, on a computer)

### 1. Firebase
1. Go to [console.firebase.google.com](https://console.firebase.google.com) and create a project on the free Spark plan. Analytics isn't needed.
2. **Authentication** > Get started > Sign-in method > **Anonymous** > Enable.
3. **Realtime Database** > Create database > Belgium (`europe-west1`) > **locked mode**. (Not "Firestore": that is a different product.)
4. In Realtime Database, open the **Rules** tab. Replace everything with the contents of `database.rules.json`, then **Publish**.
5. **Project settings** (gear icon) > Your apps > Web (`</>`) > register an app. Copy the values from `firebaseConfig` into the `firebase` part of `config.js`. `databaseURL` must be there: if it's missing, copy it from the top of the Realtime Database **Data** tab.

### 2. Wrap the present
1. Open `tools/encrypt.html` in a browser (download the repo first, or use the copy on the site).
2. Enter the secret date and the link. A test link is filled in to begin with. Press **Wrap it**, then **Copy**.
3. In Realtime Database > **Data**, hover over the top line and press **+**. Key: `ticket`. Value: paste. Press **Add**.

To change the link later, wrap the new one and replace the value of `ticket`. The site itself doesn't change.

### 3. GitHub Pages
**Settings** > **Pages** > Source: **Deploy from a branch** > `main`, `/ (root)` > **Save**. The site is live after a minute or two. Later changes can take about 10 minutes to reach phones that have already opened it.

### 4. QR code
`qr.svg` opens the site address above. Print it at least 3 cm wide, dark on white. If the repo is renamed, the code has to be made again.

## Trying it out
- **Without Firebase:** add `?preview` to the address. The other player is simulated and the date is `01.01.2026`. `?preview&step=0` to `step=5` jumps to a screen.
- **Two players on one computer:** open `?desktop` in a normal window and in a private one. Arrow keys steer.

## Reset
In Realtime Database > **Data**, hover over **`game`**, press the bin and confirm. Both phones go back to the start within a second. **Leave `ticket` alone.**

To free one name only (someone changed phone or browser), delete just `game/players/p1` or `p2`.

## Checklist on two real phones
- [ ] Both phones scan the QR code with the normal camera and the site opens
- [ ] Phone 1 picks a name, and phone 2 sees it as already playing
- [ ] Swiping works in both games and the page doesn't scroll or zoom
- [ ] Lose one game 3 times: "Continue anyway" appears
- [ ] Lock one phone for a minute, unlock it: same step
- [ ] Refresh in the middle: same step
- [ ] Turn on airplane mode: "Reconnecting..." appears, and disappears after turning it off
- [ ] "No" shows the sad cat and leads back to the question
- [ ] The first to finish sees the other player's progress move
- [ ] The countdown runs on both phones together
- [ ] A wrong date gives a friendly message, the right one opens the present
- [ ] The final link opens
- [ ] The real link is in `ticket` (not the test one)
- [ ] **Last step: reset `game`, and don't open the site again before the gift is given**

## Files
`config.js` names, texts, difficulty. `js/` screens, games, sync. `database.rules.json` who may read and write. `vendor/` Firebase SDK (Apache 2.0). `fonts/` Press Start 2P and Pixelify Sans (SIL Open Font License).
