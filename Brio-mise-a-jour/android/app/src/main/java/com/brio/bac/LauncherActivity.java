package com.brio.bac;

import android.os.Bundle;

public class LauncherActivity extends com.google.androidbrowserhelper.trusted.LauncherActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        BrioSonneries.creerCanaux(this);   // crée les canaux « Appels » et « Messages » dès la 1re ouverture
        super.onCreate(savedInstanceState);
    }
}
