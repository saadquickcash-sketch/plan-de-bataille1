package com.brio.bac;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;

import com.google.firebase.messaging.FirebaseMessaging;

/** Jeton Firebase Cloud Messaging de ce téléphone (adresse directe de l'appli pour les notifications). */
final class BrioFcm {
    private static final String PREFS = "brio_fcm", KEY = "token";

    private BrioFcm() {}

    static String token(Context c) {
        return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null);
    }

    static void save(Context c, String t) {
        if (t == null || t.isEmpty()) return;
        SharedPreferences.Editor e = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit();
        e.putString(KEY, t).apply();
    }

    /** Demande le jeton (au plus « attente » ms), puis exécute « ensuite » une seule fois sur le fil principal. */
    static void fetch(Context c, long attente, Runnable ensuite) {
        final Context app = c.getApplicationContext();
        final Handler h = new Handler(Looper.getMainLooper());
        final boolean[] fait = { false };
        final Runnable once = () -> { if (!fait[0]) { fait[0] = true; ensuite.run(); } };
        h.postDelayed(once, attente);
        try {
            FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
                if (task.isSuccessful() && task.getResult() != null) save(app, task.getResult());
                h.post(once);
            });
        } catch (Throwable e) {
            // Firebase non configuré (pas de google-services.json) : on continue sans
            h.post(once);
        }
    }
}
