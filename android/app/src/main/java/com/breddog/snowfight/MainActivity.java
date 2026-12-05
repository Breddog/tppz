package com.breddog.snowfight;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.content.Intent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;

import androidx.annotation.NonNull;
import androidx.webkit.WebViewAssetLoader;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;
import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.InstallStateUpdatedListener;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.InstallStatus;
import com.google.android.play.core.install.model.UpdateAvailability;

/** Обгортка: гра (index.html з assets) у WebView. Камера + гіроскоп, без ARCore. */
public class MainActivity extends Activity {
    private static final int REQ_CAMERA = 7, REQ_UPDATE = 8;
    private WebView web;
    private PermissionRequest pendingPerm;

    // ---- реклама (AdMob) ----
    private final Handler ui = new Handler(Looper.getMainLooper());
    private volatile InterstitialAd interstitial;
    private volatile RewardedAd rewarded;
    private boolean adsInit = false;
    private boolean rewardEarned = false;
    // ---- автооновлення (Google Play in-app updates) ----
    private AppUpdateManager updMgr;
    private long lastUpdCheck = 0;
    private final InstallStateUpdatedListener updListener = st -> {
        if (st.installStatus() == InstallStatus.DOWNLOADED) notifyUpdateReady();
    };
    private volatile String intErr = "loading…", rewErr = "loading…";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideBars();

        // https-адреса потрібна, щоб працювали камера й датчики (secure context)
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                WebResourceResponse res = loader.shouldInterceptRequest(r.getUrl());
                // усе, що не з наших assets, не вантажимо (гра повністю офлайнова)
                return res != null ? res : new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest req) {
                runOnUiThread(() -> {
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                        req.grant(req.getResources());
                    } else {
                        pendingPerm = req;
                        requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMERA);
                    }
                });
            }
        });

        // камера запитується лише коли гравець обирає режим з камерою (див. onPermissionRequest)
        web.addJavascriptInterface(new AdsBridge(), "AndroidAds");
        web.addJavascriptInterface(new AppBridge(), "AndroidApp");
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, () -> moveTaskToBack(true));
        }
        updMgr = AppUpdateManagerFactory.create(this);
        updMgr.registerListener(updListener);
        startAds();
        web.loadUrl("https://appassets.androidplatform.net/assets/index.html");
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == REQ_CAMERA && pendingPerm != null) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) pendingPerm.grant(pendingPerm.getResources());
            else pendingPerm.deny();
            pendingPerm = null;
        }
    }

    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
            return;
        }
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hideBars(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); checkForUpdate(); }
    @Override public void onBackPressed() { moveTaskToBack(true); }
    @Override protected void onDestroy() {
        ui.removeCallbacksAndMessages(null);
        if (updMgr != null) updMgr.unregisterListener(updListener);
        web.destroy(); super.onDestroy();
    }

    // ================= автооновлення =================
    /** Раз на годину: якщо у Google Play є нова версія — тихо завантажуємо; критичні (priority ≥ 4) ставимо одразу. */
    private void checkForUpdate() {
        long now = System.currentTimeMillis();
        if (now - lastUpdCheck < 3600_000L) return;
        lastUpdCheck = now;
        updMgr.getAppUpdateInfo().addOnSuccessListener(info -> {
            int av = info.updateAvailability();
            if (info.installStatus() == InstallStatus.DOWNLOADED) { notifyUpdateReady(); return; }
            if (av == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS) { startUpdate(info, AppUpdateType.IMMEDIATE); return; }
            if (av != UpdateAvailability.UPDATE_AVAILABLE) return;
            if (info.updatePriority() >= 4 && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) startUpdate(info, AppUpdateType.IMMEDIATE);
            else if (info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)) startUpdate(info, AppUpdateType.FLEXIBLE);
        }); // помилки (не з Play, немає мережі) ігноруємо — це нормально для сторонніх збірок
    }

    private void startUpdate(AppUpdateInfo info, int type) {
        try { updMgr.startUpdateFlowForResult(info, this, AppUpdateOptions.newBuilder(type).build(), REQ_UPDATE); }
        catch (Exception ignored) { }
    }

    @Override protected void onActivityResult(int code, int res, Intent data) {
        super.onActivityResult(code, res, data);
        if (code == REQ_UPDATE && res != RESULT_OK) lastUpdCheck = System.currentTimeMillis(); // відмовився — не набридаємо годину
    }

    private void notifyUpdateReady() {
        runOnUiThread(() -> web.evaluateJavascript("window.__updateReady && window.__updateReady()", null));
    }

    /** Міст для гри: кнопка «Оновлення готове» → перезапуск і встановлення. */
    private class AppBridge {
        @JavascriptInterface public void installUpdate() { runOnUiThread(() -> updMgr.completeUpdate()); }
    }

    // ================= реклама =================
    /** Міст для гри: AndroidAds.isReady('rewarded'|'interstitial'), AndroidAds.show(...) */
    private class AdsBridge {
        @JavascriptInterface public boolean isReady(String kind) {
            return "rewarded".equals(kind) ? rewarded != null : interstitial != null;
        }
        @JavascriptInterface public String status() {
            return "SDK: " + (adsInit ? "started" : "waiting for consent") + "; rewarded: " + (rewarded != null ? "ready" : rewErr) + "; interstitial: " + (interstitial != null ? "ready" : intErr);
        }
        @JavascriptInterface public void show(final String kind) {
            runOnUiThread(() -> showAd(kind));
        }
    }

    /** Спершу згода користувача (GDPR/UMP), потім ініціалізація реклами. */
    private void startAds() {
        final ConsentInformation ci = UserMessagingPlatform.getConsentInformation(this);
        ConsentRequestParameters params = new ConsentRequestParameters.Builder().build();
        ci.requestConsentInfoUpdate(this, params,
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(this, err -> { if (ci.canRequestAds()) initAds(); }),
                err -> { if (ci.canRequestAds()) initAds(); });
        if (ci.canRequestAds()) initAds();
    }

    private synchronized void initAds() {
        if (adsInit) return;
        adsInit = true;
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder().setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_PG).build());
        MobileAds.initialize(this, status -> { loadInterstitial(); loadRewarded(); });
    }

    private void loadInterstitial() {
        InterstitialAd.load(this, BuildConfig.AD_INTERSTITIAL, new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull InterstitialAd ad) { interstitial = ad; intErr = "ready"; }
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { interstitial = null; intErr = "error " + e.getCode() + " " + e.getMessage(); ui.postDelayed(MainActivity.this::loadInterstitial, 30000); }
        });
    }

    private void loadRewarded() {
        RewardedAd.load(this, BuildConfig.AD_REWARDED, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull RewardedAd ad) { rewarded = ad; rewErr = "ready"; }
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { rewarded = null; rewErr = "error " + e.getCode() + " " + e.getMessage(); ui.postDelayed(MainActivity.this::loadRewarded, 30000); }
        });
    }

    private void showAd(final String kind) {
        if ("rewarded".equals(kind)) {
            final RewardedAd ad = rewarded;
            if (ad == null) { notifyJs(kind, false); return; }
            rewarded = null; rewardEarned = false;
            ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override public void onAdDismissedFullScreenContent() { loadRewarded(); notifyJs(kind, rewardEarned); }
                @Override public void onAdFailedToShowFullScreenContent(@NonNull AdError e) { loadRewarded(); notifyJs(kind, false); }
            });
            ad.show(this, item -> rewardEarned = true);
        } else {
            final InterstitialAd ad = interstitial;
            if (ad == null) { notifyJs(kind, false); return; }
            interstitial = null;
            ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                @Override public void onAdDismissedFullScreenContent() { loadInterstitial(); notifyJs(kind, true); }
                @Override public void onAdFailedToShowFullScreenContent(@NonNull AdError e) { loadInterstitial(); notifyJs(kind, false); }
            });
            ad.show(this);
        }
    }

    private void notifyJs(String kind, boolean ok) {
        web.evaluateJavascript("window.__adResult && window.__adResult('" + kind + "'," + ok + ")", null);
    }
}
