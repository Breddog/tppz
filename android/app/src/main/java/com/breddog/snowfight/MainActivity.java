package com.breddog.snowfight;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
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
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/** Обгортка: гра (index.html з assets) у WebView. Камера + гіроскоп, без ARCore. */
public class MainActivity extends Activity {
    private static final int REQ_CAMERA = 7;
    private WebView web;
    private PermissionRequest pendingPerm;

    // ---- реклама (AdMob) ----
    private final Handler ui = new Handler(Looper.getMainLooper());
    private volatile InterstitialAd interstitial;
    private volatile RewardedAd rewarded;
    private boolean adsInit = false;
    private boolean rewardEarned = false;
    private volatile String intErr = "завантаження…", rewErr = "завантаження…";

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
                return loader.shouldInterceptRequest(r.getUrl());
            }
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

        // камеру просимо одразу, щоб діалог не заважав грі
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMERA);
        }
        web.addJavascriptInterface(new AdsBridge(), "AndroidAds");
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
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) hideBars(); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override public void onBackPressed() { moveTaskToBack(true); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    // ================= реклама =================
    /** Міст для гри: AndroidAds.isReady('rewarded'|'interstitial'), AndroidAds.show(...) */
    private class AdsBridge {
        @JavascriptInterface public boolean isReady(String kind) {
            return "rewarded".equals(kind) ? rewarded != null : interstitial != null;
        }
        @JavascriptInterface public String status() {
            return "SDK: " + (adsInit ? "запущено" : "чекає згоди") + "; нагорода: " + (rewarded != null ? "готова" : rewErr) + "; міжсторінкова: " + (interstitial != null ? "готова" : intErr);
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
        MobileAds.initialize(this, status -> { loadInterstitial(); loadRewarded(); });
    }

    private void loadInterstitial() {
        InterstitialAd.load(this, BuildConfig.AD_INTERSTITIAL, new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull InterstitialAd ad) { interstitial = ad; intErr = "готова"; }
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { interstitial = null; intErr = "помилка " + e.getCode() + " " + e.getMessage(); ui.postDelayed(MainActivity.this::loadInterstitial, 30000); }
        });
    }

    private void loadRewarded() {
        RewardedAd.load(this, BuildConfig.AD_REWARDED, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(@NonNull RewardedAd ad) { rewarded = ad; rewErr = "готова"; }
            @Override public void onAdFailedToLoad(@NonNull LoadAdError e) { rewarded = null; rewErr = "помилка " + e.getCode() + " " + e.getMessage(); ui.postDelayed(MainActivity.this::loadRewarded, 30000); }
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
