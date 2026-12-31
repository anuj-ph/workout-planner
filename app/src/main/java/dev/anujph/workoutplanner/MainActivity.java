package dev.anujph.workoutplanner;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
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
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public class MainActivity extends Activity {
    private static final int SURFACE_BG = 0xFFF5F6F1;
    private static final int REQUEST_EXPORT = 1001;
    private static final int REQUEST_IMPORT = 1002;
    private static final int MAX_IMPORT_BYTES = 10 * 1024 * 1024;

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
        webView.addJavascriptInterface(new BackupBridge(), "AndroidBackup");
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
        String engine = readAssetText("anim_engine.js") + "\n" + readAssetText("studio_renderer.js");
        String catalog = readAssetText("catalog_part2.js") + "\n" + readAssetText("catalog_part1.js");
        return html
                .replace("/*__ANIM_ENGINE_JS__*/", engine)
                .replace("/*__CATALOG_JS__*/", catalog);
    }

    private void destroyWebView() {
        if (page != null) {
            page.removeJavascriptInterface("AndroidBackup");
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
