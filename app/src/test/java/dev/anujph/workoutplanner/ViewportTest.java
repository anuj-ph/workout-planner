package dev.anujph.workoutplanner;

import android.graphics.Insets;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.WebView;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.annotation.Config;

import static org.junit.Assert.*;

@RunWith(RobolectricTestRunner.class)
@Config(sdk = 35)
public class ViewportTest {
    @Test public void systemBarsAndKeyboardConstrainTheBrowserItself() {
        try (org.robolectric.android.controller.ActivityController<MainActivity> controller = Robolectric.buildActivity(MainActivity.class).setup()) {
            ViewGroup content = controller.get().findViewById(android.R.id.content);
            ViewGroup frame = (ViewGroup) content.getChildAt(0);
            ViewGroup bounds = (ViewGroup) frame.getChildAt(0);
            assertTrue(bounds.getClipChildren());
            assertTrue(bounds.getChildAt(0) instanceof WebView);
            ViewGroup.LayoutParams surface = bounds.getChildAt(0).getLayoutParams();
            assertEquals(ViewGroup.LayoutParams.MATCH_PARENT, surface.width);
            assertEquals(ViewGroup.LayoutParams.MATCH_PARENT, surface.height);
            // Drive layout manually so the simulated window cannot redispatch
            // its own zero-inset values when the padding requests layout.
            content.removeView(frame);
            check(frame, 0, 72, 0, 144, 0);    // three-button navigation
            check(frame, 0, 72, 0, 144, 810);  // keyboard covers navigation
            check(frame, 0, 72, 0, 144, 0);    // keyboard dismissed
            check(frame, 0, 80, 0, 36, 0);     // gesture navigation
            check(frame, 88, 48, 96, 0, 0);    // cutout and side navigation
        }
    }

    private static void check(ViewGroup frame, int left, int top, int right, int nav, int keyboard) {
        WindowInsets insets = new WindowInsets.Builder()
                .setInsets(WindowInsets.Type.statusBars(), Insets.of(0, top, 0, 0))
                .setInsets(WindowInsets.Type.navigationBars(), Insets.of(0, 0, right, nav))
                .setInsets(WindowInsets.Type.displayCutout(), Insets.of(left, 0, 0, 0))
                .setInsets(WindowInsets.Type.ime(), Insets.of(0, 0, 0, keyboard))
                .build();
        assertEquals("injected status bar", top, insets.getInsets(WindowInsets.Type.statusBars()).top);
        assertTrue("parent consumed insets", frame.dispatchApplyWindowInsets(insets).isConsumed());
        assertEquals("container padding", top, frame.getPaddingTop());
        frame.forceLayout();
        frame.measure(View.MeasureSpec.makeMeasureSpec(1080, View.MeasureSpec.EXACTLY),
                View.MeasureSpec.makeMeasureSpec(1920, View.MeasureSpec.EXACTLY));
        frame.layout(0, 0, 1080, 1920);
        View bounds = frame.getChildAt(0);
        assertEquals(left, bounds.getLeft());
        assertEquals(top, bounds.getTop());
        assertEquals(1080 - right, bounds.getRight());
        assertEquals(1920 - Math.max(nav, keyboard), bounds.getBottom());
    }
}
