package com.brio.bac;

import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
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
