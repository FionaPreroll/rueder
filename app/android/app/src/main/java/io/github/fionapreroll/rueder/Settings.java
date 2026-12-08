package io.github.fionapreroll.rueder;

import android.content.Context;
import android.content.SharedPreferences;

/**
 * What the app keeps: the address of the reader's rueder, whether the app
 * looks for new versions of itself at every start (off until the reader says so),
 * and how links to other sites open (Links.java): in a tab over rueder or in the
 * browser, which is the default one until the reader chooses another.
 */
final class Settings {
    private static final String FILE = "rueder";
    private static final String SERVER = "server";
    private static final String CHECK_UPDATES = "checkUpdates";
    private static final String LINKS_IN_TAB = "linksInTab";
    private static final String BROWSER = "browser";

    private Settings() {}

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(FILE, Context.MODE_PRIVATE);
    }

    /** The origin of the server, or null before the reader named one. */
    static String server(Context context) {
        return Address.origin(prefs(context).getString(SERVER, null));
    }

    /** Keeps the server; false if the address is no https address. */
    static boolean setServer(Context context, String typed) {
        String origin = Address.origin(typed);
        if (origin == null) return false;
        prefs(context).edit().putString(SERVER, origin).apply();
        return true;
    }

    static boolean checksUpdates(Context context) {
        return Updates.AVAILABLE && prefs(context).getBoolean(CHECK_UPDATES, false);
    }

    static void setChecksUpdates(Context context, boolean on) {
        prefs(context).edit().putBoolean(CHECK_UPDATES, on && Updates.AVAILABLE).apply();
    }

    static boolean linksInTab(Context context) {
        return prefs(context).getBoolean(LINKS_IN_TAB, false);
    }

    static void setLinksInTab(Context context, boolean on) {
        prefs(context).edit().putBoolean(LINKS_IN_TAB, on).apply();
    }

    /** The package of the browser the reader chose, or null for the default one. */
    static String browser(Context context) {
        return prefs(context).getString(BROWSER, null);
    }

    /** Keeps the browser by its package; null for the default one. */
    static void setBrowser(Context context, String browser) {
        prefs(context).edit().putString(BROWSER, browser).apply();
    }
}
