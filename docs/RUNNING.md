# Running the shop on your laptop

## Start
    ./start-shop.sh
Admin website: http://localhost:4000/admin (password: `ADMIN_PASSWORD` in `.env`).
Keep this window open. The app only works while it is running.

## Put the app on an Android phone
Connect by USB with USB debugging on, then:

    ~/Android/Sdk/platform-tools/adb -d install -r apps/mobile/dist/gopi-prem-sansaar-preview.apk
    ~/Android/Sdk/platform-tools/adb -d reverse tcp:4000 tcp:4000

Run the second line again after every reconnect (or restart `start-shop.sh`). Uninstall the old app first: the app ID changed.

## Catalogue
Admin > Categories and Products. Drag photos onto the box; drag them to reorder; the first is the cover.
"Remove" hides an item from the app and keeps past orders intact. An open app refreshes within about a minute.
The database is the only source after the first start; editing `catalog.ts` no longer changes a running shop.
Attributes are defined once in `apps/mobile/src/lib/productSchema.ts`.

## Real ₹1 payment
1. Create a Razorpay account and finish KYC. Test keys (`rzp_test_`) move no money; live keys (`rzp_live_`) do.
2. Put `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env`, restart.
3. Buy "Rs 1 Test Item", then refund it from Admin > Orders (before it is packed).
Without keys, payment is simulated and says so.

## Invoices
Customers save the invoice from the order in the app. In the admin: Orders > "Print or save invoice".

## iPhone (prepared, never built or run)
Needs a Mac with Xcode, or Expo's EAS build with an Apple Developer account. An iPhone cannot use
`adb reverse`: set `HOST=0.0.0.0` in `.env` and build with `EXPO_PUBLIC_API_URL=http://<laptop-ip>:4000`,
on a Wi-Fi network you trust.

## Before real customers
Set `TEST_PRODUCT=0`; host the API with HTTPS and `NODE_ENV=production`; add store address and GSTIN;
check the dispatch PIN (`apps/mobile/src/config/store.ts`, Vrindavan 281121, which decides delivery
charge and CGST/IGST); replace sample prices and stock; write the policies and support contacts.

## Checks
    cd services/api && set -a && . ../../.env && npm test
    cd apps/mobile && npx tsc --noEmit && npx expo lint

## Testing from your phone without a cable (Tailscale)

Laptop and phone signed in to the same Tailscale account, shop server running. Once on the laptop:

    tailscale up
    tailscale serve --bg --tcp 4000 tcp://localhost:4000

The app has the server address built in. Build the remote APK with the laptop's `tailscale ip -4` address
(from `apps/mobile/android`, with JDK 17 and ANDROID_HOME set):

    EXPO_PUBLIC_API_URL=http://<that address>:4000 ./gradlew assembleRelease

The current one is `apps/mobile/dist/gopi-prem-sansaar-remote.apk`. To stop sharing: `tailscale serve reset`.

## Free test hosting (Render + Neon)

For internal testers only. Render says not to use free instances for production.

1. Put this project in a **private** GitHub repository (`.env` is ignored and must stay out).
2. neon.com: create a project in Singapore. Copy the **direct** connection string (not the pooled one).
3. render.com: New > Blueprint, pick the repository. It reads `render.yaml`. Enter `DATABASE_URL` (from Neon)
   and a new, strong `ADMIN_PASSWORD`. The admin page is public once hosted.
4. Open `https://<your service>.onrender.com/health`. It must show `"payments":"simulated"`.
5. Build the app with that address (from `apps/mobile/android`, JDK 17 and ANDROID_HOME set) and share the APK:

       EXPO_PUBLIC_API_URL=https://<your service>.onrender.com ./gradlew assembleRelease

After the first deploy, check: a profile photo upload leaves no restart in Render's log; a product photo added
in the admin survives a restart; two different networks don't share the sign-up limit (`TRUST_PROXY`).

Free limits: the server sleeps after 15 quiet minutes and takes about a minute to wake; the admin is signed
out after each sleep; a profile photo check takes 15 to 45 seconds and other requests wait for it. The hosted
shop starts with a fresh catalogue: local orders and admin edits are not copied. Payments are simulated, so
testers should not enter real personal details.
