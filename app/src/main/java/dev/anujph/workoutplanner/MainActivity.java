package dev.anujph.workoutplanner;

import android.app.Activity;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private static final int SURFACE_BG = 0xFFF5F6F1;
    private WebView page;
    private String cachedHtml;
    private OnBackInvokedCallback backCallback;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        cachedHtml = readAssetHtml();
        attachWebView();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            backCallback = this::handleBackNavigation;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, backCallback);
        }
    }

    private void handleBackNavigation() {
        if (page == null) {
            finish();
            return;
        }
        page.evaluateJavascript(
                "typeof window.handleAndroidBack === 'function' ? window.handleAndroidBack() : false",
                value -> {
                    if (!"true".equals(value)) {
                        finish();
                    }
                });
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        handleBackNavigation();
    }

    private void attachWebView() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(SURFACE_BG);
        root.setClipToPadding(true);

        WebView webView = new WebView(this);
        webView.setBackgroundColor(SURFACE_BG);
        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        page = webView;
        setContentView(root);

        View decor = getWindow().getDecorView();
        decor.setBackgroundColor(SURFACE_BG);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsAppearance(
                        WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                                | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS,
                        WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                                | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
            }
        } else {
            @SuppressWarnings("deprecation")
            int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            decor.setSystemUiVisibility(flags);
        }

        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars()
                                | WindowInsets.Type.displayCutout()
                                | WindowInsets.Type.ime());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            } else {
                @SuppressWarnings("deprecation")
                int l = insets.getSystemWindowInsetLeft();
                @SuppressWarnings("deprecation")
                int t = insets.getSystemWindowInsetTop();
                @SuppressWarnings("deprecation")
                int r = insets.getSystemWindowInsetRight();
                @SuppressWarnings("deprecation")
                int b = insets.getSystemWindowInsetBottom();
                view.setPadding(l, t, r, b);
                return insets;
            }
        });
        root.requestApplyInsets();

        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setAllowFileAccess(false);
        webView.getSettings().setAllowContentAccess(false);
        webView.getSettings().setBlockNetworkLoads(true);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (view != page) return true;
                destroyWebView();
                if (!isFinishing() && !isDestroyed()) {
                    attachWebView();
                }
                return true;
            }
        });

        webView.loadDataWithBaseURL(
                "https://appassets.androidplatform.net/",
                cachedHtml,
                "text/html",
                "UTF-8",
                null);
    }

    private String readAssetText(String name) {
        try (InputStream input = getAssets().open(name);
             ByteArrayOutputStream data = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[4096];
            int n;
            while ((n = input.read(buffer)) != -1) data.write(buffer, 0, n);
            return new String(data.toByteArray(), StandardCharsets.UTF_8);
        } catch (IOException error) {
            throw new IllegalStateException(error);
        }
    }

    private String readAssetHtml() {
        String html = readAssetText("index.html");
        String engine = readAssetText("anim_engine.js");
        String catalog = readAssetText("catalog_part2.js") + "\n" + readAssetText("catalog_part1.js");
        return html
                .replace("/*__ANIM_ENGINE_JS__*/", engine)
                .replace("/*__CATALOG_JS__*/", catalog);
    }

    private void destroyWebView() {
        if (page != null) {
            ViewGroup parent = (ViewGroup) page.getParent();
            if (parent != null) parent.removeView(page);
            page.stopLoading();
            page.destroy();
            page = null;
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (page != null) page.onResume();
    }

    @Override
    protected void onPause() {
        if (page != null) page.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && backCallback != null) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback(backCallback);
            backCallback = null;
        }
        destroyWebView();
        super.onDestroy();
    }
}
