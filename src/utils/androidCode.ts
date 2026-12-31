export interface KotlinFile {
  name: string;
  path: string;
  content: string;
  description: string;
}

export const ANDROID_FILES: KotlinFile[] = [
  {
    name: 'JarvisEngine.kt',
    path: 'app/src/main/java/com/example/jarvis/core/JarvisEngine.kt',
    description: 'Natural language intent parser with English & Hinglish rule evaluation',
    content: `package com.example.jarvis.core

enum class CommandType {
    FLASHLIGHT_ON,
    FLASHLIGHT_OFF,
    OPEN_APP,
    BATTERY_STATUS,
    LAPTOP_SCREENSHOT,
    CALL,
    VIDEO_CALL,
    WIKIPEDIA,
    AI_CHAT,
    UNKNOWN
}

data class JarvisCommand(
    val type: CommandType,
    val originalText: String
)

class JarvisEngine {

    fun processCommand(text: String): JarvisCommand {
        val command = text.lowercase().trim()

        return when {
            command.contains("flashlight on") ||
            command.contains("torch on") ||
            command.contains("टॉर्च चालू") ->
                JarvisCommand(CommandType.FLASHLIGHT_ON, text)

            command.contains("flashlight off") ||
            command.contains("torch off") ||
            command.contains("टॉर्च बंद") ->
                JarvisCommand(CommandType.FLASHLIGHT_OFF, text)

            command.contains("battery") ||
            command.contains("बैटरी") ||
            command.contains("charge") ->
                JarvisCommand(CommandType.BATTERY_STATUS, text)

            command.contains("screenshot") ||
            command.contains("स्क्रीनशॉट") ->
                JarvisCommand(CommandType.LAPTOP_SCREENSHOT, text)

            command.contains("open") ||
            command.contains("खोलो") ||
            command.contains("kholo") ->
                JarvisCommand(CommandType.OPEN_APP, text)

            command.contains("call") ||
            command.contains("कॉल") ||
            command.contains("dial") ->
                JarvisCommand(CommandType.CALL, text)

            command.contains("video call") ||
            command.contains("meet") ||
            command.contains("वीडियो कॉल") ->
                JarvisCommand(CommandType.VIDEO_CALL, text)

            command.contains("who is") ||
            command.contains("wikipedia") ||
            command.contains("wiki") ->
                JarvisCommand(CommandType.WIKIPEDIA, text)

            else ->
                JarvisCommand(CommandType.AI_CHAT, text)
        }
    }
}
`,
  },
  {
    name: 'JarvisVoice.kt',
    path: 'app/src/main/java/com/example/jarvis/core/JarvisVoice.kt',
    description: 'SpeechRecognizer & TextToSpeech with British & Hindi vocal synthesis',
    content: `package com.example.jarvis.core

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.media.MediaPlayer
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale

class JarvisVoice(
    private val context: Context,
    private val laptopBaseUrl: String? = null,   // set it to use your cloned voice
    private val laptopToken: String = "",
    private val onCommand: (String) -> Unit
) {
    private val handler = Handler(Looper.getMainLooper())
    private var recognizer: SpeechRecognizer? = null
    private var active = false

    private lateinit var tts: TextToSpeech

    init {
        tts = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                // deep, calm, British: the closest on-device Jarvis feel
                setVoice(Locale.UK)
                tts.setPitch(0.75f)
                tts.setSpeechRate(0.95f)
            }
        }
    }

    private fun setVoice(locale: Locale) {
        tts.language = locale
    }

    private var player: MediaPlayer? = null

    fun speak(text: String) {
        if (laptopBaseUrl == null) {
            speakBuiltIn(text)
            return
        }
        // cloned voice is made on the laptop; fall back to the phone voice if it fails
        Thread {
            val file = fetchClonedVoice(text)
            handler.post { if (file != null) play(file) else speakBuiltIn(text) }
        }.start()
    }

    private fun speakBuiltIn(text: String) {
        val hindi = text.any { it in '\\u0900'..'\\u097F' }
        setVoice(if (hindi) Locale("hi", "IN") else Locale.UK)
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "jarvis")
    }

    private fun fetchClonedVoice(text: String): File? = runCatching {
        val conn = URL("$laptopBaseUrl/tts").openConnection() as HttpURLConnection
        conn.requestMethod = "POST"
        conn.doOutput = true
        conn.setRequestProperty("Content-Type", "application/json")
        conn.setRequestProperty("X-Token", laptopToken)
        conn.connectTimeout = 3000
        conn.readTimeout = 60000
        conn.outputStream.use {
            it.write(JSONObject().put("text", text).toString().toByteArray())
        }
        val out = File(context.cacheDir, "jarvis_voice.wav")
        conn.inputStream.use { input -> out.outputStream().use { input.copyTo(it) } }
        conn.disconnect()
        out
    }.getOrNull()

    private fun play(file: File) {
        runCatching {
            player?.release()
            player = MediaPlayer().apply {
                setDataSource(file.absolutePath)
                setOnCompletionListener { it.release() }
                prepare()
                start()
            }
        }
    }

    fun startListening() {
        active = true
        listenOnce()
    }

    fun stop() {
        active = false
        recognizer?.destroy()
        player?.release()
        tts.shutdown()
    }

    private fun listenOnce() {
        if (!active) return
        recognizer?.destroy()
        recognizer = SpeechRecognizer.createSpeechRecognizer(context).apply {
            setRecognitionListener(object : RecognitionListener {
                override fun onResults(results: Bundle?) {
                    val heard = results
                        ?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        ?.firstOrNull()?.lowercase()
                    if (heard != null && heard.contains("jarvis")) {
                        onCommand(heard.replace("jarvis", "").trim())
                    }
                    handler.postDelayed({ listenOnce() }, 600)
                }

                override fun onError(error: Int) {
                    handler.postDelayed({ listenOnce() }, 800)
                }

                override fun onReadyForSpeech(params: Bundle?) {}
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {}
                override fun onPartialResults(partialResults: Bundle?) {}
                override fun onEvent(eventType: Int, params: Bundle?) {}
            })
        }
        recognizer?.startListening(
            Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(
                    RecognizerIntent.EXTRA_LANGUAGE_MODEL,
                    RecognizerIntent.LANGUAGE_MODEL_FREE_FORM
                )
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-IN")
            }
        )
    }
}
`,
  },
  {
    name: 'JarvisActions.kt',
    path: 'app/src/main/java/com/example/jarvis/core/JarvisActions.kt',
    description: 'Hardware control (Camera Torch, Battery, Contact dialer, App launcher)',
    content: `package com.example.jarvis.core

import android.content.Context
import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.ContactsContract
import org.json.JSONObject
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import android.os.BatteryManager
import android.util.Log
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.net.HttpURLConnection
import java.net.URL

class JarvisActions(
    private val context: Context,
    private val speak: (String) -> Unit,
    private val laptopBaseUrl: String = "http://192.168.1.10:5000",
    private val laptopToken: String = "change-me"
) {

    private val cameraManager =
        context.getSystemService(Context.CAMERA_SERVICE) as CameraManager

    // Hindi app names -> label to search for among installed apps
    private val appAliases = mapOf(
        "यूट्यूब" to "youtube",
        "व्हाट्सएप" to "whatsapp",
        "कैमरा" to "camera",
        "सेटिंग" to "settings",
        "क्रोम" to "chrome"
    )

    private val torchCameraId: String? by lazy {
        runCatching {
            cameraManager.cameraIdList.firstOrNull { id ->
                val c = cameraManager.getCameraCharacteristics(id)
                c.get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true &&
                    c.get(CameraCharacteristics.LENS_FACING) ==
                    CameraCharacteristics.LENS_FACING_BACK
            }
        }.getOrNull()
    }

    suspend fun handle(cmd: JarvisCommand) {
        when (cmd.type) {
            CommandType.FLASHLIGHT_ON -> setTorch(true)
            CommandType.FLASHLIGHT_OFF -> setTorch(false)
            CommandType.BATTERY_STATUS -> batteryStatus()
            CommandType.OPEN_APP -> openApp(cmd.originalText)
            CommandType.LAPTOP_SCREENSHOT -> laptopScreenshot()
            CommandType.AI_CHAT, CommandType.WIKIPEDIA -> speak(askLaptop(cmd.originalText))
            CommandType.CALL -> callContact(cmd.originalText)
            CommandType.VIDEO_CALL -> videoCall()
            CommandType.UNKNOWN -> speak("Samajh nahi aaya.")
            else -> speak(askLaptop(cmd.originalText))
        }
    }

    private fun callContact(text: String) {
        val filler = setOf("call", "कॉल", "karo", "kar", "do", "ko", "to", "please",
            "करो", "कर", "को", "dial")
        val name = text.lowercase().trim().split(" ")
            .filter { it.isNotBlank() && it !in filler }
            .joinToString(" ")
        if (name.isEmpty()) {
            speak("Kisko call karna hai?")
            return
        }
        if (context.checkSelfPermission(Manifest.permission.READ_CONTACTS)
            != PackageManager.PERMISSION_GRANTED
        ) {
            speak("Contacts ki permission chahiye.")
            return
        }
        val number = context.contentResolver.query(
            ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
            arrayOf(ContactsContract.CommonDataKinds.Phone.NUMBER),
            "\${ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME} LIKE ?",
            arrayOf("%$name%"),
            null
        )?.use { if (it.moveToFirst()) it.getString(0) else null }

        if (number == null) {
            speak("$name contacts mein nahi mila.")
            return
        }
        val canCall = context.checkSelfPermission(Manifest.permission.CALL_PHONE) ==
            PackageManager.PERMISSION_GRANTED
        val intent = Intent(
            if (canCall) Intent.ACTION_CALL else Intent.ACTION_DIAL,
            Uri.fromParts("tel", number, null)
        ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        speak("$name ko call kar raha hoon.")
    }

    private fun videoCall() {
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse("https://meet.google.com/new"))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        speak("Google Meet khol raha hoon. Link share karke call shuru karo.")
    }

    private suspend fun askLaptop(text: String): String = withContext(Dispatchers.IO) {
        runCatching {
            val conn = URL("$laptopBaseUrl/command").openConnection() as HttpURLConnection
            conn.requestMethod = "POST"
            conn.doOutput = true
            conn.setRequestProperty("Content-Type", "application/json")
            conn.setRequestProperty("X-Token", laptopToken)
            conn.connectTimeout = 3000
            conn.readTimeout = 30000
            conn.outputStream.use {
                it.write(JSONObject().put("text", text).toString().toByteArray())
            }
            val body = conn.inputStream.bufferedReader().use { it.readText() }
            conn.disconnect()
            JSONObject(body).getString("reply")
        }.getOrDefault("Laptop se connect nahi ho paaya.")
    }

    private fun setTorch(on: Boolean) {
        val id = torchCameraId
        if (id == null) {
            speak("Is phone mein flashlight nahi mili.")
            return
        }
        try {
            cameraManager.setTorchMode(id, on)
            speak(if (on) "Torch chalu kar di." else "Torch band kar di.")
        } catch (e: Exception) {
            speak("Torch control nahi ho paayi.")
        }
    }

    private fun batteryStatus() {
        val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
        val level = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY)
        val charging = bm.isCharging
        speak(
            if (charging) "Battery $level percent hai aur charge ho rahi hai."
            else "Battery $level percent hai."
        )
    }

    private fun openApp(text: String) {
        val filler = setOf("open", "the", "app", "please", "kholo", "खोलो", "खोल", "दो", "ऐप", "एप")
        var name = text.lowercase().trim()
            .split(" ")
            .filter { it.isNotBlank() && it !in filler }
            .joinToString(" ")
        appAliases[name]?.let { name = it }
        Log.d("Jarvis", "openApp: heard='$text' searching='$name'")

        if (name.isEmpty()) {
            speak("Kaun si app kholni hai?")
            return
        }

        val pm = context.packageManager
        val launcher = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val apps = pm.queryIntentActivities(launcher, 0)
        if (apps.isEmpty()) {
            speak("Apps ki list khaali hai. Manifest mein queries check karo.")
            return
        }
        val key = name.replace(" ", "")
        val match = apps.firstOrNull {
            it.loadLabel(pm).toString().lowercase().replace(" ", "").contains(key)
        }
        val intent = match?.let { pm.getLaunchIntentForPackage(it.activityInfo.packageName) }

        if (intent == null) {
            speak("$name app nahi mila.")
            return
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        speak("$name khol raha hoon.")
    }

    private suspend fun laptopScreenshot() {
        val ok = withContext(Dispatchers.IO) {
            runCatching {
                val conn = URL("$laptopBaseUrl/screenshot").openConnection() as HttpURLConnection
                conn.setRequestProperty("X-Token", laptopToken)
                conn.connectTimeout = 3000
                conn.readTimeout = 8000
                val code = conn.responseCode
                conn.disconnect()
                code in 200..299
            }.getOrDefault(false)
        }
        speak(
            if (ok) "Laptop ka screenshot le liya."
            else "Laptop se connect nahi ho paaya."
        )
    }
}
`,
  },
  {
    name: 'BackgroundVoiceService.kt',
    path: 'app/src/main/java/com/sonu/jarvis/BackgroundVoiceService.kt',
    description: 'JARVIS AI 2.0 Android Foreground Microphone Service for continuous background listening',
    content: `package com.sonu.jarvis

import android.app.*
import android.content.Intent
import android.os.Build
import android.os.IBinder
import android.content.pm.ServiceInfo
import com.example.jarvis.core.JarvisActions
import com.example.jarvis.core.JarvisEngine
import com.example.jarvis.core.JarvisVoice
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

class BackgroundVoiceService : Service() {

    private val channelId = "jarvis_voice_channel"
    private val serviceScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private lateinit var voice: JarvisVoice
    private val engine = JarvisEngine()
    private lateinit var actions: JarvisActions

    override fun onCreate() {
        super.onCreate()

        createNotificationChannel()

        val notification = Notification.Builder(this, channelId)
            .setContentTitle("JARVIS AI 2.0")
            .setContentText("Sir, I am listening in background.")
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setOngoing(true)
            .build()

        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(
                101,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE
            )
        } else {
            startForeground(101, notification)
        }

        // Start Jarvis voice recognition engine
        actions = JarvisActions(
            context = applicationContext,
            speak = { voice.speak(it) },
            laptopBaseUrl = "http://192.168.1.10:5000",
            laptopToken = "JARVIS_TOKEN"
        )

        voice = JarvisVoice(
            context = applicationContext,
            laptopBaseUrl = null,
            laptopToken = ""
        ) { cmd ->
            if (cmd.isEmpty()) {
                voice.speak("Yes, sir?")
            } else {
                serviceScope.launch {
                    actions.handle(engine.processCommand(cmd))
                }
            }
        }
        voice.startListening()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            val channel = NotificationChannel(
                channelId,
                "JARVIS Voice Assistant",
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java)
                .createNotificationChannel(channel)
        }
    }

    override fun onStartCommand(
        intent: Intent?,
        flags: Int,
        startId: Int
    ): Int {
        return START_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onDestroy() {
        if (::voice.isInitialized) {
            voice.stop()
        }
        serviceScope.cancel()
        super.onDestroy()
    }
}
`,
  },
  {
    name: 'MainActivity.kt',
    path: 'app/src/main/java/com/example/jarvis/MainActivity.kt',
    description: 'Android Lifecycle Activity starting BackgroundVoiceService & handling runtime permissions',
    content: `package com.example.jarvis

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.lifecycle.lifecycleScope
import com.example.jarvis.core.JarvisActions
import com.example.jarvis.core.JarvisEngine
import com.example.jarvis.core.JarvisVoice
import com.sonu.jarvis.BackgroundVoiceService
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {

    private lateinit var voice: JarvisVoice
    private val engine = JarvisEngine()
    private lateinit var actions: JarvisActions

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        checkAndRequestPermissions()

        actions = JarvisActions(
            context = this,
            speak = { voice.speak(it) },
            laptopBaseUrl = "http://192.168.1.10:5000",
            laptopToken = "JARVIS_TOKEN"
        )

        voice = JarvisVoice(
            context = this,
            laptopBaseUrl = null, // Set to IP for laptop cloned voice
            laptopToken = ""
        ) { cmd ->
            val statusText = findViewById<TextView>(R.id.tvStatus)
            statusText?.text = "Command: $cmd"
            if (cmd.isEmpty()) {
                voice.speak("Yes, sir?")
            } else {
                lifecycleScope.launch {
                    actions.handle(engine.processCommand(cmd))
                }
            }
        }

        findViewById<Button>(R.id.btnListen)?.setOnClickListener {
            startBackgroundVoiceService()
        }
    }

    private fun startBackgroundVoiceService() {
        val serviceIntent = Intent(this, BackgroundVoiceService::class.java)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent)
        } else {
            startService(serviceIntent)
        }
    }

    private fun checkAndRequestPermissions() {
        val permissions = mutableListOf(
            Manifest.permission.RECORD_AUDIO,
            Manifest.permission.READ_CONTACTS,
            Manifest.permission.CALL_PHONE,
            Manifest.permission.CAMERA
        )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissions.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        val missing = permissions.filter {
            checkSelfPermission(it) != PackageManager.PERMISSION_GRANTED
        }
        if (missing.isNotEmpty()) {
            ActivityCompat.requestPermissions(this, missing.toTypedArray(), 101)
        }
    }

    override fun onDestroy() {
        voice.stop()
        super.onDestroy()
    }
}
`,
  },
  {
    name: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    description: 'Permissions, foreground service microphone type, and launcher queries declaration',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.example.jarvis">

    <!-- Permissions required for J.A.R.V.I.S. AI 2.0 Core -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.READ_CONTACTS" />
    <uses-permission android:name="android.permission.CALL_PHONE" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.BATTERY_STATS" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <queries>
        <intent>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent>
    </queries>

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="JARVIS AI 2.0"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.AppCompat.NoActionBar"
        android:usesCleartextTraffic="true">
        
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <service
            android:name="com.sonu.jarvis.BackgroundVoiceService"
            android:exported="false"
            android:foregroundServiceType="microphone" />
    </application>

</manifest>
`,
  },
  {
    name: 'build.gradle.kts',
    path: 'app/build.gradle.kts',
    description: 'Android Gradle dependencies & Kotlin coroutines setup',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
}

android {
    namespace = "com.example.jarvis"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.example.jarvis"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.constraintlayout:constraintlayout:2.1.4")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.0")
}
`,
  },
];
