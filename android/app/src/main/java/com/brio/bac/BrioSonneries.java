package com.brio.bac;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.Context;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;

/** Les deux sonneries de Brio (fichiers res/raw/brio_appel.ogg et res/raw/brio_message.ogg). */
final class BrioSonneries {
    static final String APPELS = "brio_appels_v1";
    static final String MESSAGES = "brio_messages_v1";
    static final long[] VIB_APPEL = {0, 220, 110, 220, 110, 700, 450, 220, 110, 220, 110, 700, 450, 220, 110, 220, 110, 900};
    static final long[] VIB_MSG = {0, 140, 70, 140, 70, 320};

    private BrioSonneries() {}

    static Uri son(Context c, int res) {
        return Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + c.getPackageName() + "/" + res);
    }

    static void creerCanaux(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        if (nm.getNotificationChannel(APPELS) == null) {
            NotificationChannel ch = new NotificationChannel(APPELS, "Appels de la classe", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Sonnerie Brio quand un appel de classe commence");
            ch.setSound(son(c, R.raw.brio_appel), new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            ch.enableVibration(true);
            ch.setVibrationPattern(VIB_APPEL);
            ch.enableLights(true);
            ch.setLightColor(0xFF6C5CE7);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            ch.setShowBadge(true);
            nm.createNotificationChannel(ch);
        }
        if (nm.getNotificationChannel(MESSAGES) == null) {
            NotificationChannel ch = new NotificationChannel(MESSAGES, "Messages, devoirs et rappels", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Petit son Brio pour les messages, devoirs, quiz et rappels");
            ch.setSound(son(c, R.raw.brio_message), new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            ch.enableVibration(true);
            ch.setVibrationPattern(VIB_MSG);
            ch.setShowBadge(true);
            nm.createNotificationChannel(ch);
        }
    }

    /** Un appel = notification avec le bouton « Rejoindre », ou étiquette « -appel ». */
    static boolean estAppel(String tag, Notification n) {
        if (tag != null && (tag.contains("-appel") || tag.contains("test-appel"))) return true;
        if (n.actions != null) {
            for (Notification.Action a : n.actions) {
                if (a != null && a.title != null && a.title.toString().contains("Rejoindre")) return true;
            }
        }
        CharSequence t = n.extras != null ? n.extras.getCharSequence(Notification.EXTRA_TITLE) : null;
        if (t != null && t.toString().startsWith("📞")) return true;
        return n.category != null && Notification.CATEGORY_CALL.equals(n.category);
    }
}
