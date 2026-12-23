package expo.modules.savedownload

import android.content.ContentValues
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File

// Copies a PDF the app made into the phone's Downloads folder. No storage permission needed from Android 10.
class SaveDownloadModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SaveDownload")

    // Returns the name it was saved under (Android adds "(1)" to a repeat). null: this Android is too old, so the caller offers the print screen instead.
    AsyncFunction("savePdf") { fileUri: String, name: String ->
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return@AsyncFunction null
      val source = File(requireNotNull(Uri.parse(fileUri).path))
      val resolver = requireNotNull(appContext.reactContext).contentResolver
      val values = ContentValues().apply {
        put(MediaStore.Downloads.DISPLAY_NAME, name)
        put(MediaStore.Downloads.MIME_TYPE, "application/pdf")
      }
      val target = requireNotNull(resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values))
      try {
        requireNotNull(resolver.openOutputStream(target)).use { out -> source.inputStream().use { it.copyTo(out) } }
      } catch (e: Exception) {
        resolver.delete(target, null, null) // no half-written invoice left behind
        throw e
      }
      resolver.query(target, arrayOf(MediaStore.Downloads.DISPLAY_NAME), null, null, null)
        ?.use { if (it.moveToFirst()) it.getString(0) else null } ?: name
    }
  }
}
