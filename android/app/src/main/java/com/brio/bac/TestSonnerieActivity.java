package com.brio.bac;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Toast;

/**
 * Ouvert depuis le site (lien « brio://test-sonnerie » ou « brio://reglages ») :
 *  - test-sonnerie : fait sonner le canal « Appels de la classe » SANS Internet,
 *    pour vérifier le son et la vibration du téléphone ;
 *  - reglages : ouvre les réglages de notification de l'appli Brio.
 */
public class TestSonnerieActivity extends Activity {
    private static final int REQ = 42;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        BrioSonneries.creerCanaux(this);
        Uri data = getIntent() != null ? getIntent().getData() : null;
        String host = data != null && data.getHost() != null ? data.getHost() : "test-sonnerie";
        if ("reglages".equals(host)) { ouvrirReglages(); finish(); return; }
        if ("fcm".equals(host)) { transmettreAdresse(data); return; }
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, REQ);
            return;
        }
        sonner();
        finish();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) sonner();
        else { Toast.makeText(this, "Autorise les notifications de Brio pour entendre la sonnerie.", Toast.LENGTH_LONG).show(); ouvrirReglages(); }
        finish();
    }

    /* « brio://fcm?back=… » : récupère l'adresse directe (jeton FCM) du téléphone et la renvoie au site */
    private void transmettreAdresse(Uri data) {
        String back = data != null ? data.getQueryParameter("back") : null;
        if (back == null || !back.startsWith(BrioFcmService.SITE)) back = BrioFcmService.SITE + "classe.html";
        final String retour = back;
        Toast.makeText(this, "🔗 Activation de la réception directe…", Toast.LENGTH_SHORT).show();
        BrioFcm.fetch(this, 9000, () -> {
            String t = BrioFcm.token(this);
            Uri.Builder u = Uri.parse(retour).buildUpon();
            if (t != null) u.appendQueryParameter("brio_fcm", t); else u.appendQueryParameter("brio_fcm_err", "1");
            Intent i = new Intent(Intent.ACTION_VIEW, u.build(), this, LauncherActivity.class);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try { startActivity(i); } catch (Exception e) { /* rien */ }
            finish();
        });
    }

    private void ouvrirReglages() {
        try {
            Intent i;
            if (Build.VERSION.SDK_INT >= 26) {
                i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
            } else {
                i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
            }
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception e) {
            Toast.makeText(this, "Ouvre Paramètres → Applis → Brio → Notifications.", Toast.LENGTH_LONG).show();
        }
    }

    private void sonner() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm == null) return;
        Intent open = new Intent(this, LauncherActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, BrioSonneries.APPELS) : new Notification.Builder(this);
        b.setSmallIcon(R.drawable.ic_brio_notif)
                .setContentTitle("📞 Test de sonnerie Brio")
                .setContentText("Si ton téléphone sonne et vibre, l'appli Brio fonctionne.")
                .setCategory(Notification.CATEGORY_CALL)
                .setAutoCancel(true)
                .setContentIntent(pi);
        if (Build.VERSION.SDK_INT >= 26) b.setTimeoutAfter(15000);
        else {
            b.setSound(BrioSonneries.son(this, R.raw.brio_appel)).setVibrate(BrioSonneries.VIB_APPEL).setPriority(Notification.PRIORITY_MAX);
        }
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT;
        nm.notify("brio-test-natif", 7, n);
        boolean muet = false;
        if (Build.VERSION.SDK_INT >= 26) {
            android.app.NotificationChannel ch = nm.getNotificationChannel(BrioSonneries.APPELS);
            muet = ch != null && (ch.getImportance() < NotificationManager.IMPORTANCE_DEFAULT || ch.getSound() == null);
        }
        Toast.makeText(this, muet ? "⚠️ Le canal « Appels de la classe » est en silencieux : active le son dans les réglages de Brio." : "📞 Test envoyé : le téléphone doit sonner et vibrer.", Toast.LENGTH_LONG).show();
        if (muet) ouvrirReglages();
    }
}
