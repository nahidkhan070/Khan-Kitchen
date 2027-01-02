# Khan Kitchen — Firestore Security Rules

Paste this into **Firebase Console → Build → Firestore Database → Rules**,
then click **Publish**.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /orders/{orderId} {
      allow create: if true;   // anyone can place an order
      allow get: if true;      // customer tracking: fetch ONE order by its known ID
      allow list: if true;     // needed so the admin dashboard can see all orders
      allow update, delete: if true; // needed for admin status updates / Clear All
    }

    match /reservations/{reservationId} {
      allow create: if true;
      allow read: if true;     // admin dashboard needs to list these
      allow update, delete: if true; // needed for admin Clear All
    }

    match /reviews/{reviewId} {
      allow create: if true;   // anyone can leave a review
      allow read: if true;     // shown publicly on the site
      allow update, delete: if true; // needed for admin Clear All
    }

    // Everything else stays locked down.
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## Why these rules are this open — and what it means

There's no real staff login yet (you chose to keep the PIN-only admin page
for now, and add real accounts later). Firestore rules can't tell "the PIN
page" apart from anyone else making the same request directly against your
database — there's no way to check "did this request come through my
website's admin page" without actual authentication.

So, concretely, **right now**:

- Anyone who knows your Firebase project's public config (the same config
  embedded in your site's JS — not a secret) could read every order,
  reservation and review directly, bypassing the PIN entirely.
- They could also change an order's status, or delete all your data, the
  same way.

This matches what you asked for ("keep it simple for now, add real login
later") — it gets you real shared, multi-device data *today*, at the cost of
that data not being truly private or tamper-proof yet. For a small
restaurant site where the main win right now is "my staff can see orders
from any device," this is a reasonable first step — just not where to stop.

## The real fix, when you're ready

Switch the admin PIN for **Firebase Authentication** (email + password):

1. In the Firebase Console, enable **Authentication → Sign-in method → Email/Password**.
2. Create one account per staff member there.
3. Replace `admin.js`'s PIN check with `firebase.auth().signInWithEmailAndPassword(email, password)`.
4. Tighten the rules above to require login for anything sensitive, e.g.:

```
match /orders/{orderId} {
  allow create: if true;             // customers can still place orders
  allow get: if true;                // customers can still track by ID
  allow list, update, delete: if request.auth != null; // staff only
}
```

(similarly for `reservations` and `reviews`, except reviews should probably
stay publicly readable since they're meant to be shown on the site).

Ask me any time to make this change — it's a bigger step (you'd need to
create staff accounts and I'd rework the admin login screen), so it's worth
doing deliberately rather than folding it into a quick update.
