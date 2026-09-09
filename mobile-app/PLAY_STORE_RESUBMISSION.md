# Google Play resubmission notes

## Release

- Package: `com.niazi.khpalwak.motors`
- Version name: `2.0.3`
- Version code: `11`

## Social Features policy resolution

The public app is a vehicle-showroom experience with official dealership contact
actions. Phone, WhatsApp, email, social-network, and vehicle-sharing actions
remain available.

- The Contact and vehicle-detail screens prominently show an online-safety
  reminder before the relevant contact and sharing actions.
- The reminder explains the real-world risks of online interaction.
- It tells children not to share their name, address, phone number, photos,
  location, or other personal information with unknown people.
- It tells children to ask a parent or guardian before calling, messaging,
  sharing, or opening social networks.
- Unneeded microphone and legacy storage permissions were removed from the
  release manifest.

These contact actions open external applications and are not an in-app chat
system. The app does not contain peer-to-peer, anonymous, or group chat.

## Play Console declarations to update before resubmitting

This app is a vehicle sales/showroom and dealership-management product intended
for adult vehicle buyers, sellers, and authorized dealership staff. In **Policy
and programs → App content → Target audience and content**, select only the
accurate adult age groups (normally **18 and over**) and remove child age groups.

Also review these declarations so they match version 11:

1. In the IARC content-rating questionnaire, accurately disclose the external
   contact and sharing actions.
2. In Data safety, keep disclosures for account, vehicle, customer, and image
   data used by authorized staff.
3. In App access, provide valid staff login instructions if Google needs to
   review the authenticated dealership-management area.
4. In the review notes, paste the policy-resolution summary above and direct the
   reviewer to the Contact and vehicle-detail screens.

Do not declare an adult-only audience unless that accurately reflects the
intended users and store listing.
