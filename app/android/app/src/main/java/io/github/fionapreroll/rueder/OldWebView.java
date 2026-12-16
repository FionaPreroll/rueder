package io.github.fionapreroll.rueder;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.webkit.WebView;

/**
 * What the app says where the WebView is too old to keep Capacitor's bridge to
 * the app's own page (ServerClient.safe): update the WebView, which Android
 * does in the Play Store, and open rueder again. Until then the server's page
 * does not load, so that no page of the internet gets at the app's plugins.
 */
final class OldWebView {
    /** The WebView of devices that do not say which one they use. */
    private static final String WEBVIEW = "com.google.android.webview";

    private OldWebView() {}

    static void explain(Activity activity) {
        new AlertDialog.Builder(activity)
            .setTitle(R.string.old_webview_title)
            .setMessage(R.string.old_webview_text)
            .setCancelable(false)
            .setPositiveButton(R.string.old_webview_update, (dialog, which) -> {
                update(activity, provider());
                activity.finish();
            })
            .setNegativeButton(R.string.old_webview_close, (dialog, which) -> activity.finish())
            .show();
    }

    /** The package of the WebView in use, which Android 8 and later name. */
    private static String provider() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            PackageInfo info = WebView.getCurrentWebViewPackage();
            if (info != null) return info.packageName;
        }
        return WEBVIEW;
    }

    /** Its page in the Play Store, or in the browser where there is no store. */
    private static void update(Activity activity, String pkg) {
        try {
            activity.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pkg)));
        } catch (ActivityNotFoundException e) {
            Uri page = Uri.parse("https://play.google.com/store/apps/details?id=" + pkg);
            try {
                activity.startActivity(new Intent(Intent.ACTION_VIEW, page));
            } catch (ActivityNotFoundException none) {
                // Neither store nor browser: the text says what to do.
            }
        }
    }
}
