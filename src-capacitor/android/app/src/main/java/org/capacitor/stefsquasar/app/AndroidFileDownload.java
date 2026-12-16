package org.capacitor.stefsquasar.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.util.Log;
import android.webkit.MimeTypeMap;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.json.JSONObject;

@CapacitorPlugin(name = "AndroidFileDownload")
public class AndroidFileDownload extends Plugin {
    @PluginMethod
    public void download(PluginCall call) {
        if (call.getString("url") == null || call.getString("filename") == null ||
            call.getString("name") == null) {
            call.reject("Missing download parameters");
            return;
        }

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        String name = call.getString("name");
        int dot = name.lastIndexOf('.');
        String extension = dot >= 0 ? name.substring(dot + 1).toLowerCase(Locale.ROOT) : "";
        String mimeType = MimeTypeMap.getSingleton().getMimeTypeFromExtension(extension);
        intent.setType(mimeType != null ? mimeType : "application/octet-stream");
        intent.putExtra(Intent.EXTRA_TITLE, name);
        startActivityForResult(call, intent, "documentSelected");
    }

    @ActivityCallback
    private void documentSelected(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) {
            call.reject("Download abgebrochen");
            return;
        }

        Uri destination = data.getData();
        new Thread(() -> saveFile(call, destination)).start();
    }

    private void saveFile(PluginCall call, Uri destination) {
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(call.getString("url")).openConnection();
            connection.setRequestMethod("POST");
            connection.setConnectTimeout(30000);
            connection.setReadTimeout(60000);
            connection.setDoOutput(true);
            connection.setRequestProperty("Content-Type", "application/json, application/x-www-form-urlencoded");
            String token = call.getString("token");
            if (token != null) connection.setRequestProperty("token", token);
            byte[] body = new JSONObject().put("filename", call.getString("filename"))
                .toString().getBytes(StandardCharsets.UTF_8);
            try (OutputStream output = connection.getOutputStream()) {
                output.write(body);
            }

            int status = connection.getResponseCode();
            if (status < 200 || status >= 300) {
                throw new IOException("Download fehlgeschlagen: HTTP " + status);
            }
            String contentType = connection.getContentType();
            if (contentType != null && contentType.toLowerCase(Locale.ROOT).contains("application/json")) {
                throw new IOException("Der Server hat keine Datei zurückgegeben");
            }
            long total = 0;
            try (InputStream input = connection.getInputStream();
                 OutputStream output = getContext().getContentResolver().openOutputStream(destination, "w")) {
                if (output == null) throw new IOException("Datei konnte nicht geöffnet werden");
                byte[] buffer = new byte[16384];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    output.write(buffer, 0, count);
                    total += count;
                }
            }
            if (total == 0) throw new IOException("Die heruntergeladene Datei ist leer");
            call.resolve();
        } catch (Exception e) {
            try {
                if (!DocumentsContract.deleteDocument(getContext().getContentResolver(), destination)) {
                    Log.w("AndroidFileDownload", "Could not remove incomplete download");
                }
            } catch (Exception cleanupError) {
                Log.w("AndroidFileDownload", "Could not remove incomplete download", cleanupError);
                e.addSuppressed(cleanupError);
            }
            call.reject("Download fehlgeschlagen: " + e.getMessage(), e);
        } finally {
            if (connection != null) connection.disconnect();
        }
    }
}
