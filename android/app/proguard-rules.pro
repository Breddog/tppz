# JavaScript-міст (WebView викликає ці методи через рефлексію)
-keepattributes JavascriptInterface
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
