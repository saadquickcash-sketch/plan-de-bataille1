package com.brio.bac;

import android.app.Notification;
import android.app.NotificationManager;
import android.os.Build;

import androidx.annotation.NonNull;
import androidx.core.app.NotificationManagerCompat;

/**
 * Reçoit les notifications du site Brio (envoyées par Chrome) et les affiche
 * avec les sonneries Brio : sonnerie longue pour les appels, petit son pour le reste.
 */
public class DelegationService extends com.google.androidbrowserhelper.trusted.DelegationService {

    @Override
    public boolean onNotifyNotificationWithChannel(@NonNull String platformTag, int platformId,
                                                   @NonNull Notification notification, @NonNull String channelName) {
        if (!NotificationManagerCompat.from(this).areNotificationsEnabled()) return false;
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return false;
        Notification n = notification;
        boolean appel = BrioSonneries.estAppel(platformTag, notification);
        try {
            if (Build.VERSION.SDK_INT >= 26) {
                BrioSonneries.creerCanaux(this);
                String canal = appel ? BrioSonneries.APPELS : BrioSonneries.MESSAGES;
                Notification.Builder b = Notification.Builder.recoverBuilder(this, notification);
                b.setChannelId(canal);
                if (appel) {
                    b.setCategory(Notification.CATEGORY_CALL);
                    b.setTimeoutAfter(45000);            // la sonnerie s'arrête au bout de 45 s
                }
                n = b.build();
                if (appel) n.flags |= Notification.FLAG_INSISTENT;   // sonne en boucle comme un vrai appel
                android.app.NotificationChannel ch = nm.getNotificationChannel(canal);
                if (ch != null && ch.getImportance() == NotificationManager.IMPORTANCE_NONE) return false;
            } else {
                n.sound = BrioSonneries.son(this, appel ? R.raw.brio_appel : R.raw.brio_message);
                n.vibrate = appel ? BrioSonneries.VIB_APPEL : BrioSonneries.VIB_MSG;
                if (appel) n.flags |= Notification.FLAG_INSISTENT;
            }
        } catch (Exception e) {
            // en cas de souci, on laisse la bibliothèque afficher la notification normalement
            return super.onNotifyNotificationWithChannel(platformTag, platformId, notification, channelName);
        }
        nm.notify(platformTag, platformId, n);
        return true;
    }
}
