package dev.anujph.workoutplanner;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final int SURFACE_BG_LIGHT = 0xFFF5F6F1;
    private static final int SURFACE_BG_DARK = 0xFF0F1612;
    private static final int REQUEST_EXPORT = 1001;
    private static final int REQUEST_IMPORT = 1002;
    private static final int MAX_IMPORT_BYTES = 10 * 1024 * 1024;

    private FrameLayout rootContainer;
    private WebView page;
    private String cachedHtml;
    private OnBackInvokedCallback backCallback;
    private volatile String pendingExportContent;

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

    private final class BackupBridge {
        @JavascriptInterface
        public void exportFile(String filename, String mimeType, String content) {
            String safeName = (filename == null || filename.trim().isEmpty())
                    ? "workout-trainer-backup.json" : filename.trim();
            String safeMime = "text/csv".equals(mimeType) ? "text/csv" : "application/json";
            String payload = content == null ? "" : content;
            runOnUiThread(() -> {
                pendingExportContent = payload;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(safeMime);
                intent.putExtra(Intent.EXTRA_TITLE, safeName);
                try {
                    startActivityForResult(intent, REQUEST_EXPORT);
                } catch (ActivityNotFoundException e) {
                    pendingExportContent = null;
                    notifyJs("onNativeExportResult", false, "No file picker found on this device.");
                }
            });
        }

        @JavascriptInterface
        public void importFile() {
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
                        "application/json", "text/plain", "application/octet-stream"
                });
                try {
                    startActivityForResult(intent, REQUEST_IMPORT);
                } catch (ActivityNotFoundException e) {
                    notifyJs("onNativeImportResult", false, "No file picker found on this device.");
                }
            });
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_EXPORT) {
            String payload = pendingExportContent;
            pendingExportContent = null;
            if (resultCode != RESULT_OK || data == null || data.getData() == null) {
                notifyJs("onNativeExportResult", false, "cancelled");
                return;
            }
            Uri uri = data.getData();
            String toWrite = payload == null ? "" : payload;
            new Thread(() -> {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out == null) throw new IOException("Unable to open destination file.");
                    out.write(toWrite.getBytes(StandardCharsets.UTF_8));
                    out.flush();
                    runOnUiThread(() -> notifyJs("onNativeExportResult", true, "Backup exported successfully."));
                } catch (Exception e) {
                    String msg = e.getMessage() != null ? e.getMessage() : "Could not write backup file.";
                    runOnUiThread(() -> notifyJs("onNativeExportResult", false, msg));
                }
            }, "backup-export").start();
        } else if (requestCode == REQUEST_IMPORT) {
            if (resultCode != RESULT_OK || data == null || data.getData() == null) {
                notifyJs("onNativeImportResult", false, "cancelled");
                return;
            }
            Uri uri = data.getData();
            new Thread(() -> {
                try (InputStream in = getContentResolver().openInputStream(uri);
                     ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                    if (in == null) throw new IOException("Unable to open selected file.");
                    byte[] buffer = new byte[8192];
                    int total = 0;
                    int n;
                    while ((n = in.read(buffer)) != -1) {
                        total += n;
                        if (total > MAX_IMPORT_BYTES) {
                            throw new IOException("File is too large (max 10 MB).");
                        }
                        out.write(buffer, 0, n);
                    }
                    String text = new String(out.toByteArray(), StandardCharsets.UTF_8);
                    runOnUiThread(() -> notifyJs("onNativeImportResult", true, text));
                } catch (Exception e) {
                    String msg = e.getMessage() != null ? e.getMessage() : "Could not read selected file.";
                    runOnUiThread(() -> notifyJs("onNativeImportResult", false, msg));
                }
            }, "backup-import").start();
        }
    }

    private void notifyJs(String fnName, boolean ok, String payload) {
        if (page == null || isFinishing() || isDestroyed()) return;
        String js = "if(typeof window." + fnName + "==='function'){window."
                + fnName + "(" + (ok ? "true" : "false") + ","
                + JSONObject.quote(payload == null ? "" : payload) + ");}";
        page.evaluateJavascript(js, null);
    }

    private boolean isNightMode(Configuration config) {
        if (config == null) return false;
        return (config.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    private void applySystemSurfaceTheme(Configuration config) {
        boolean dark = isNightMode(config);
        int bg = dark ? SURFACE_BG_DARK : SURFACE_BG_LIGHT;
        if (rootContainer != null) rootContainer.setBackgroundColor(bg);
        if (page != null) page.setBackgroundColor(bg);
        View decor = getWindow().getDecorView();
        decor.setBackgroundColor(bg);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                controller.setSystemBarsAppearance(dark ? 0 : mask, mask);
            }
        } else {
            @SuppressWarnings("deprecation")
            int flags = dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            decor.setSystemUiVisibility(flags);
        }
        if (page != null) {
            page.evaluateJavascript(
                    "if(typeof window.onAndroidThemeChange==='function'){window.onAndroidThemeChange(" + (dark ? "true" : "false") + ");}",
                    null);
        }
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        applySystemSurfaceTheme(newConfig);
    }

    private void attachWebView() {
        FrameLayout root = new FrameLayout(this);
        rootContainer = root;
        root.setClipToPadding(true);

        WebView webView = new WebView(this);
        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        page = webView;
        setContentView(root);
        applySystemSurfaceTheme(getResources().getConfiguration());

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
        // Local APK assets are served offline via shouldInterceptRequest on appassets.androidplatform.net;
        // all external hosts are strictly blocked below with 403 Forbidden.
        webView.getSettings().setBlockNetworkLoads(false);
        webView.addJavascriptInterface(new BackupBridge(), "AndroidBackup");
        webView.addJavascriptInterface(new AssetBridge(), "AndroidAssets");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri == null) return blockedResponse();
                String host = uri.getHost();
                String path = uri.getPath();
                if (!"appassets.androidplatform.net".equals(host)) {
                    return blockedResponse();
                }
                if (path == null || !path.startsWith("/assets/")) {
                    return notFoundResponse("Not an asset path");
                }
                String relPath = sanitizeAssetPath(path.substring("/assets/".length()));
                if (relPath == null) {
                    return blockedResponse();
                }
                Map<String, String> headers = new HashMap<>();
                headers.put("Access-Control-Allow-Origin", "https://appassets.androidplatform.net");
                headers.put("Cache-Control", "no-cache");
                try {
                    if ("index.html".equals(relPath)) {
                        return new WebResourceResponse(
                                "text/html",
                                "UTF-8",
                                200,
                                "OK",
                                headers,
                                new ByteArrayInputStream(cachedHtml.getBytes(StandardCharsets.UTF_8)));
                    }
                    InputStream stream = getAssets().open(relPath);
                    String mime = guessMimeType(relPath);
                    String encoding = isBinaryMime(mime) ? null : "UTF-8";
                    return new WebResourceResponse(mime, encoding, 200, "OK", headers, stream);
                } catch (IOException missing) {
                    return notFoundResponse("Missing bundled asset: " + relPath);
                }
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

        webView.loadUrl("https://appassets.androidplatform.net/assets/index.html");
    }

    private final class AssetBridge {
        @JavascriptInterface
        public String inspect(String relPath) {
            JSONObject out = new JSONObject();
            String safe = sanitizeAssetPath(relPath);
            try {
                if (safe == null) {
                    out.put("exists", false);
                    out.put("bytes", 0);
                    out.put("error", "Invalid path");
                    return out.toString();
                }
                try (InputStream in = getAssets().open(safe)) {
                    long total = 0;
                    byte[] buf = new byte[4096];
                    int n;
                    while ((n = in.read(buf)) != -1) total += n;
                    out.put("exists", true);
                    out.put("bytes", total);
                } catch (IOException e) {
                    out.put("exists", false);
                    out.put("bytes", 0);
                }
            } catch (Exception ignored) {
                return "{\"exists\":false,\"bytes\":0}";
            }
            return out.toString();
        }
    }

    private static String sanitizeAssetPath(String raw) {
        if (raw == null || raw.isEmpty()) return null;
        String clean = raw.startsWith("/") ? raw.substring(1) : raw;
        if (clean.contains("..") || clean.contains("\\") || clean.startsWith("/")) return null;
        return clean;
    }

    private static String guessMimeType(String path) {
        String low = path.toLowerCase(Locale.US);
        if (low.endsWith(".glb")) return "model/gltf-binary";
        if (low.endsWith(".gltf")) return "model/gltf+json";
        if (low.endsWith(".bin") || low.endsWith(".hdr") || low.endsWith(".exr")) return "application/octet-stream";
        if (low.endsWith(".png")) return "image/png";
        if (low.endsWith(".jpg") || low.endsWith(".jpeg")) return "image/jpeg";
        if (low.endsWith(".webp")) return "image/webp";
        if (low.endsWith(".js")) return "application/javascript";
        if (low.endsWith(".json")) return "application/json";
        if (low.endsWith(".css")) return "text/css";
        if (low.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }

    private static boolean isBinaryMime(String mime) {
        return mime.startsWith("model/gltf-binary")
                || mime.startsWith("application/octet-stream")
                || mime.startsWith("image/png")
                || mime.startsWith("image/jpeg")
                || mime.startsWith("image/webp");
    }

    private static WebResourceResponse notFoundResponse(String msg) {
        Map<String, String> headers = new HashMap<>();
        headers.put("Access-Control-Allow-Origin", "https://appassets.androidplatform.net");
        return new WebResourceResponse(
                "text/plain",
                "UTF-8",
                404,
                "Not Found",
                headers,
                new ByteArrayInputStream(msg.getBytes(StandardCharsets.UTF_8)));
    }

    private static WebResourceResponse blockedResponse() {
        return new WebResourceResponse(
                "text/plain",
                "UTF-8",
                403,
                "Forbidden",
                new HashMap<>(),
                new ByteArrayInputStream(new byte[0]));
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
        String engine = readAssetText("anim_engine.js")
                + "\n" + readAssetText("equipment_registry.js")
                + "\n" + readAssetText("muscle_exercise_library.js")
                + "\n" + readAssetText("gym3d_procedural_props.js")
                + "\n" + readAssetText("core30_manifest.js")
                + "\n" + readAssetText("exercise_model_map.js")
                + "\n" + readAssetText("machine_contact_profiles.js")
                + "\n" + readAssetText("core30_motion_profiles.js")
                + "\n" + readAssetText("exercise_rig_controller.js")
                + "\n" + readAssetText("three_asset_pipeline.js");
        String catalog = readAssetText("catalog_part2.js") + "\n" + readAssetText("catalog_part1.js");
        return html
                .replace("/*__ANIM_ENGINE_JS__*/", engine)
                .replace("/*__CATALOG_JS__*/", catalog);
    }

    private void destroyWebView() {
        if (page != null) {
            page.removeJavascriptInterface("AndroidBackup");
            page.removeJavascriptInterface("AndroidAssets");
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
