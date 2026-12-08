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
    public void takesTheChosenBrowserOnlyWhileItIsInstalled() {
        List<String> installed = List.of("org.mozilla.firefox", "com.brave.browser");
        assertEquals("com.brave.browser", Links.chosen("com.brave.browser", installed));
        assertNull(Links.chosen("com.android.chrome", installed));
        assertNull(Links.chosen(null, installed));
        assertNull(Links.chosen("org.mozilla.firefox", List.of()));
    }
}
