package io.github.fionapreroll.rueder;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import java.util.List;
import org.junit.Test;

public class LinksTest {
    @Test
    public void opensWebPagesItself() {
        assertTrue(Links.web("https://news.example/article"));
        assertTrue(Links.web("HTTP://news.example/"));
        String[] other = {
            "mailto:ada@news.example", "tel:+491234", "intent://x#Intent;end", "javascript:alert(1)",
            "file:///etc/passwd", "httpx://news.example", ""
        };
        for (String url : other) assertFalse(url, Links.web(url));
    }

    @Test
    public void leavesRuederOnlyAfterATap() {
        String server = "https://rueder.example";
        String local = "https://localhost";
        for (boolean tapped : new boolean[] {true, false}) {
            assertEquals(Links.Way.STAY, Links.way(server + "/reader", server, local, tapped));
        }
        String[] away = {
            "https://news.example/article", "tel:+491234", "intent://x#Intent;end", "mailto:ada@news.example"
        };
        for (String url : away) assertEquals(url, Links.Way.REFUSED, Links.way(url, server, local, false));
        assertEquals(Links.Way.BROWSER, Links.way("https://news.example/a", server, local, true));
        assertEquals(Links.Way.ELSEWHERE, Links.way("tel:+491234", server, local, true));
        for (boolean tapped : new boolean[] {true, false}) {
            assertEquals(Links.Way.ELSEWHERE, Links.way(local + "/index.html", server, local, tapped));
        }
    }

    @Test
    public void takesTheChosenBrowserOnlyWhileItIsInstalled() {
        List<String> installed = List.of("org.mozilla.firefox", "com.brave.browser");
        assertEquals("com.brave.browser", Links.chosen("com.brave.browser", installed));
        assertNull(Links.chosen("com.android.chrome", installed));
        assertNull(Links.chosen(null, installed));
        assertNull(Links.chosen("org.mozilla.firefox", List.of()));
    }
}
