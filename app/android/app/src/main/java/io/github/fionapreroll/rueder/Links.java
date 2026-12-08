package io.github.fionapreroll.rueder;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;
import androidx.browser.customtabs.CustomTabsIntent;
import java.util.Collection;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;

/**
 * Opens a link that does not lead to the reader's rueder: in the browser the
 * reader chose on the start page, or else Android's default one, and, where the
 * reader wants it, as a Custom Tab of that browser over rueder, with the
 * browser's logins and its ad blocker. Back in the tab returns to rueder. A
 * browser that cannot do Custom Tabs ignores what makes the tab and opens the
 * link as usual; a chosen browser that is gone gives way to the default one.
 */
final class Links {
    /** A page any browser opens: what the app asks Android about to list them. */
    private static final String ANY_PAGE = "https://example.com/";

    private Links() {}

    /** Whether the address is a web page, which the browser opens; mail, phone and the like are not. */
    static boolean web(String url) {
        String lower = url.toLowerCase(Locale.ROOT);
        return lower.startsWith("https://") || lower.startsWith("http://");
    }

    /** The browser saved on the start page while it is installed, else null for the default one. */
    static String chosen(String saved, Collection<String> installed) {
        return saved != null && installed.contains(saved) ? saved : null;
    }

    /** The installed browsers, by package, with their names, sorted by package. */
    @SuppressWarnings("deprecation") // The flags as a long only came with Android 13.
    static Map<String, String> installed(Context context) {
        PackageManager packages = context.getPackageManager();
        Intent view = new Intent(Intent.ACTION_VIEW, Uri.parse(ANY_PAGE))
            .addCategory(Intent.CATEGORY_BROWSABLE);
        Map<String, String> browsers = new TreeMap<>();
        for (ResolveInfo found : packages.queryIntentActivities(view, PackageManager.MATCH_ALL)) {
            browsers.put(
                found.activityInfo.packageName,
                found.activityInfo.applicationInfo.loadLabel(packages).toString());
        }
        return browsers;
    }

    /** The browser to open links in: the one saved, while it is installed, else null for the default one. */
    static String browser(Context context) {
        return chosen(Settings.browser(context), installed(context).keySet());
    }

    static void open(Activity activity, Uri url) {
        Intent intent = Settings.linksInTab(activity)
            ? new CustomTabsIntent.Builder()
                .setShowTitle(true)
                .setShareState(CustomTabsIntent.SHARE_STATE_ON)
                .build()
                .intent
            : new Intent(Intent.ACTION_VIEW);
        intent.setData(url);
        intent.setPackage(browser(activity));
        try {
            activity.startActivity(intent);
        } catch (ActivityNotFoundException e) {
            // No browser at all: the link stays unopened, as before.
        }
    }
}
