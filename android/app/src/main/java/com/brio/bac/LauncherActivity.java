package com.brio.bac;

import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;

import com.google.androidbrowserhelper.trusted.TwaLauncher;

public class LauncherActivity extends com.google.androidbrowserhelper.trusted.LauncherActivity {

    /* Les notifications d'une appli web ne passent par l'appli Brio (et ses sonneries)
       que si elle est ouverte avec Google Chrome. Sur les Samsung, le navigateur par défaut
       est souvent « Samsung Internet » : on choisit donc Chrome dès qu'il est installé. */
    private static final String[] CHROMES = { "com.android.chrome", "com.chrome.beta", "com.chrome.dev", "com.chrome.canary" };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        BrioSonneries.creerCanaux(this);   // crée les canaux « Appels » et « Messages » dès la 1re ouverture
        super.onCreate(savedInstanceState);
    }

    /* Le site doit connaître l'adresse directe (jeton FCM) de ce téléphone : on la lui passe dans l'URL
       au lancement. La 1re fois, on attend le jeton (2,5 s au plus) avant d'ouvrir Brio. */
    private boolean lance = false;

    @Override
    protected boolean shouldLaunchImmediately() {
        if (BrioFcm.token(this) != null) return true;
        BrioFcm.fetch(this, 2500, () -> { if (!lance && !isFinishing()) launchTwa(); });
        return false;
    }

    @Override
    protected void launchTwa() {
        lance = true;
        super.launchTwa();
        BrioFcm.fetch(this, 10000, () -> {});   // rafraîchit le jeton pour la prochaine ouverture
    }

    @Override
    protected Uri getLaunchingUrl() {
        Uri u = super.getLaunchingUrl();
        String t = BrioFcm.token(this);
        if (u == null || t == null) return u;
        try { return u.buildUpon().appendQueryParameter("brio_fcm", t).build(); } catch (Exception e) { return u; }
    }

    @Override
    protected TwaLauncher createTwaLauncher() {
        String chrome = chrome();
        return chrome != null ? new TwaLauncher(this, chrome) : super.createTwaLauncher();
    }

    private String chrome() {
        PackageManager pm = getPackageManager();
        for (String p : CHROMES) {
            try {
                ApplicationInfo ai = pm.getApplicationInfo(p, 0);
                if (ai.enabled) return p;
            } catch (PackageManager.NameNotFoundException e) {
                // pas installé
            }
        }
        return null;
    }
}
