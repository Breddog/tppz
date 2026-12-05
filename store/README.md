# Snow Battle — Google Play materials

Privacy policy URL: https://breddog.github.io/tppz/privacy/
Package: `com.breddog.snowfight` · Category: Games → Action (or Casual) · Free, with ads · Contains ads: YES

## Store listing (English, default)
**App name (≤30):** Snow Battle
**Short description (≤80):** Throw snowballs at elves, snowmen, penguins and Santa. Endless winter fun!
**Full description:**
Snow Battle is a fast, funny snowball fight set at the North Pole. Elves, snowmen, penguins, polar bears and even Santa rush at you on parachutes, sleds and little planes — knock them all back with snowballs!

• Endless levels that get busier and trickier, with 10 different attackers
• Three hearts — don't let anyone reach you
• Catch falling tokens: big snowballs, burst fire, laser, freeze bucket, protective cape and a holiday-fireworks blast
• Watch an optional ad to get the Cryo Turret, a sci-fi snowball machine gun that lasts until you lose a heart
• Play in the cosy North Pole demo room, or turn on your camera and fight in your own room (gyroscope view, no extra gear)
• Beat your own high score. Works offline, no sign-in, small download

Fun for all ages. Play with adults nearby, clear the floor and watch your step in camera mode.

## Store listing (Ukrainian)
**Назва:** Снігова битва
**Коротко:** Кидай сніжки в ельфів, сніговиків, пінгвінів і Санту. Нескінченна зимова гра!
**Повний опис:**
Снігова битва — швидка й весела сніжкова бійка на Північному полюсі. Ельфи, сніговики, пінгвіни, білі ведмеді і навіть Санта біжать до тебе на парашутах, санчатах і літачках — відбийся сніжками!

• Нескінченні рівні, дедалі гарячіші, 10 різних нападників
• Три серця — не дай нікому добігти
• Збивай жетони: велика сніжка, черга, лазер, відро заморозки, плащ і різдвяний салют
• За бажанням подивись рекламу й отримай Кріо-турель — снігову «космічну» кулеметну установку до втрати серця
• Грай у затишній кімнаті на Північному полюсі або вмикай камеру й воюй у власній кімнаті (гіроскоп, додаткове обладнання не потрібне)
• Побий власний рекорд. Працює офлайн, без реєстрації, невеликий розмір

Для всіх віків. Грай із дорослими поруч, прибери з підлоги речі й дивись під ноги в режимі камери.

## Graphics (in this folder)
- App icon 512×512: `../android/store_icon_512.png`
- Feature graphic 1024×500: `feature_graphic_1024x500.png`
- Phone screenshots (1080×1920): `screenshots/*.png`

## Play Console answers
- **Target audience:** 13+ (13–15, 16–17, 18+). NOT "under 13" — that triggers the Families policy and restricts ads.
- **Ads:** Yes, contains ads. **App access:** all functionality available without sign-in.
- **Content rating (IARC questionnaire):** cartoon/fantasy violence only (snowballs), no blood, no user-generated content, no purchases, no location sharing → expected rating Everyone / PEGI 3 (cartoon violence may give "Everyone 10+" — answer honestly).
- **Data safety:** Data collected — Device or other IDs (advertising ID), collected by Google AdMob for advertising; not required to be deleted by developer. Data is encrypted in transit. Camera: used on device only, not collected or shared. No account, no purchases, no personal info collected by the developer.
- **Permissions declared:** CAMERA (optional camera mode), INTERNET/ACCESS_NETWORK_STATE (ads), VIBRATE, WAKE_LOCK. Advertising ID permission is added by the AdMob SDK — answer "Yes" in the Advertising ID declaration (purpose: advertising).
- **News / government / health / financial apps:** No.

## Publishing checklist (only the owner can do these)
1. Create a Google Play Developer account ($25 one-off) and verify identity.
2. Create an AdMob account → add app "Snow Battle" (Android) → create 2 ad units: *Rewarded* and *Interstitial*.
3. Add GitHub repo secrets (Settings → Secrets and variables → Actions): `KEYSTORE_B64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` (= `upload`), `KEY_PASSWORD`, `ADMOB_APP_ID`, `ADMOB_REWARDED_ID`, `ADMOB_INTERSTITIAL_ID`.
4. Re-run workflow "Build APK and AAB" → download `snowfight-release.aab` from the `test-apk` release.
5. Play Console → create app → fill the listing above → upload the AAB to **Closed testing** (enrol in Play App Signing when asked).
6. New personal accounts (created after 13 Nov 2023) must run a closed test with ≥12 testers opted in for 14 continuous days before applying for production. Organisation accounts are exempt.
7. Promote to Production. Every later push to `master` that touches `android/**` builds a new AAB with a higher `versionCode`; upload it, and Google Play delivers the update to players automatically (the app also asks Play for flexible updates on start; set update priority ≥ 4 in Play Console for a forced update).
