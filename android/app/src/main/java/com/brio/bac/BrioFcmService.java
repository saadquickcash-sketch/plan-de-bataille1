package com.brio.bac;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;

import androidx.annotation.NonNull;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import java.util.Map;

/**
 * Reçoit les notifications de classe DIRECTEMENT (Firebase Cloud Messaging, priorité haute),
 * sans passer par le navigateur : c'est ce qui fait sonner le téléphone de façon fiable,
 * même écran éteint et appli fermée.
 */
public class BrioFcmService extends FirebaseMessagingService {
    static final String SITE = "https://plan-de-bataille1.pages.dev/";

    @Override
    public void onNewToken(@NonNull String token) {
        BrioFcm.save(this, token);
    }

    @Override
    public void onMessageReceived(@NonNull RemoteMessage msg) {
        Map<String, String> d = msg.getData();
        if (d == null || d.isEmpty()) return;
        String k = val(d, "k", "msg"), titre = val(d, "t", "Brio"), texte = val(d, "b", ""), url = val(d, "u", "classe.html");
        String tag = val(d, "g", "brio-" + k);
        boolean appel = "appel".equals(k) || "test".equals(k);

        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return;
        BrioSonneries.creerCanaux(this);

        Intent open = new Intent(Intent.ACTION_VIEW, Uri.parse(url.startsWith("http") ? url : SITE + url), this, LauncherActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        PendingIntent pi = PendingIntent.getActivity(this, tag.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, appel ? BrioSonneries.APPELS : BrioSonneries.MESSAGES)
                : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_brio_notif)
                .setContentTitle(titre)
                .setContentText(texte)
                .setStyle(new Notification.BigTextStyle().bigText(texte))
                .setAutoCancel(true)
                .setContentIntent(pi)
                .setWhen(System.currentTimeMillis())
                .setShowWhen(true);
        if (appel) {
            b.setCategory(Notification.CATEGORY_CALL);
            b.addAction(new Notification.Action.Builder(R.drawable.ic_brio_notif, "🎙️ Rejoindre l'appel", pi).build());
            if (Build.VERSION.SDK_INT >= 26) b.setTimeoutAfter(45000);
        } else {
            b.setCategory(Notification.CATEGORY_MESSAGE);
        }
        if (Build.VERSION.SDK_INT < 26) {
            b.setSound(BrioSonneries.son(this, appel ? R.raw.brio_appel : R.raw.brio_message))
                    .setVibrate(appel ? BrioSonneries.VIB_APPEL : BrioSonneries.VIB_MSG)
                    .setPriority(Notification.PRIORITY_MAX);
        }
        Notification n = b.build();
        if (appel) n.flags |= Notification.FLAG_INSISTENT;   // sonne en boucle comme un vrai appel (45 s max)
        nm.notify(tag, 1, n);
    }

    private static String val(Map<String, String> d, String k, String def) {
        String v = d.get(k);
        return v == null || v.isEmpty() ? def : v;
    }
}
