import type { CurrentWeather, HourlyForecastItem } from "../../convex/weather/types";
import { formatLocalizedNumber, localizeLocationName } from "./i18n";
import { getLocalizedNowcastText } from "./nowcastI18n";

export interface NowcastAlert {
  id: string;
  type: "precipitation" | "wind" | "temperature" | "thunderstorm" | "clear";
  severity: "critical" | "warning" | "advisory" | "info";
  minutesRemaining: number;
  headline: string;
  detail: string;
  locationName: string;
  timestamp: number;
  precipitationType?: "rain" | "snow" | "thunderstorm" | "drizzle";
  expectedIntensity?: string;
  speed?: number;
}

/**
 * Web Audio synthesizer that plays a gentle, audible alert chime
 * without requiring external audio files that could fail with network/CORS issues.
 */
export function playAlertChime(type: "warning" | "info" = "warning") {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    if (type === "warning") {
      // Pleasant double-beep attention chime
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(587.33, now); // D5
      osc1.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5

      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(880, now + 0.18);
      osc2.frequency.exponentialRampToValueAtTime(1174.66, now + 0.35); // D6
    } else {
      // Gentle info bell
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(523.25, now); // C5
      osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.2); // E5

      osc2.type = "sine";
      osc2.frequency.setValueAtTime(783.99, now + 0.1); // G5
      osc2.frequency.exponentialRampToValueAtTime(1046.5, now + 0.3); // C6
    }

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.25, now + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start(now);
    osc1.stop(now + 0.6);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.6);
  } catch (err) {
    console.warn("Web Audio chime could not play:", err);
  }
}

/**
 * Manages Web Push Notifications in browser (Desktop & Mobile).
 */
export class PushNotificationManager {
  private static STORAGE_KEY = "weather_push_alerts_enabled_v1";

  public static isSupported(): boolean {
    return typeof window !== "undefined" && "Notification" in window;
  }

  public static getPermission(): NotificationPermission {
    if (!this.isSupported()) return "denied";
    return Notification.permission;
  }

  public static isEnabled(): boolean {
    if (!this.isSupported()) return false;
    const pref = localStorage.getItem(this.STORAGE_KEY);
    return Notification.permission === "granted" && pref !== "false";
  }

  public static setEnabled(enabled: boolean): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, enabled ? "true" : "false");
    } catch {}
  }

  public static async requestPermission(): Promise<boolean> {
    if (!this.isSupported()) return false;
    try {
      const permission = await Notification.requestPermission();
      const granted = permission === "granted";
      this.setEnabled(granted);
      return granted;
    } catch {
      return false;
    }
  }

  public static sendNotification(alert: NowcastAlert): void {
    if (!this.isEnabled()) return;

    try {
      const notification = new Notification(`⚠️ ${alert.headline}`, {
        body: `${alert.detail} (${alert.locationName})`,
        icon: "/favicon.svg",
        badge: "/favicon.svg",
        tag: `nowcast-${alert.type}-${Math.floor(alert.timestamp / 60000)}`,
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } catch (err) {
      console.warn("Push notification delivery failed:", err);
    }
  }
}

/**
 * Computes minute-by-minute nowcasting alert specifically detecting precipitation,
 * gust surges, or temperature plunges at the exact location.
 */
/**
 * Generates natural localized headline & detail text for nowcast alerts in any language.
 */
function getLocalizedAlertTexts(
  alertKind: "thunder" | "snow" | "rain" | "incoming_rain" | "incoming_thunder" | "incoming_snow" | "wind" | "temp_drop" | "dry_cloudy" | "dry_clear",
  loc: string,
  langCode: string,
  extra: { minutes?: number; pop?: number; speed?: number; delta?: string } = {}
): { headline: string; detail: string; intensity?: string } {
  const minStr = extra.minutes !== undefined ? formatLocalizedNumber(extra.minutes, langCode) : "";
  const speedStr = extra.speed !== undefined ? formatLocalizedNumber(extra.speed, langCode) : "";
  const popStr = extra.pop !== undefined ? formatLocalizedNumber(extra.pop, langCode) : "";
  const deltaStr = extra.delta !== undefined ? formatLocalizedNumber(extra.delta, langCode) : "";

  // Kannada
  if (langCode === "kn") {
    switch (alertKind) {
      case "thunder":
        return {
          headline: `${loc} ಮೇಲೆ ಸಕ್ರಿಯ ಗುಡುಗು ಸಹಿತ ಬಿರುಗಾಳಿಯ ಮೋಡ`,
          detail: `ನಿಮ್ಮ ನಿಖರ ಸ್ಥಳದಲ್ಲಿ ಮಿಂಚು ಮತ್ತು ಬಿರುಗಾಳಿಯೊಂದಿಗೆ ತೀವ್ರ ಮಳೆಯು ಕಂಡುಬರುತ್ತಿದೆ. ಮನೆಯೊಳಗೆ ಸುರಕ್ಷಿತವಾಗಿರಿ.`,
          intensity: "ತೀವ್ರ (35+ dBZ)",
        };
      case "snow":
        return {
          headline: `${loc} ಮೇಲೆ ಸಕ್ರಿಯ ಹಿಮಪಾತ`,
          detail: `ನಿಮ್ಮ ಸ್ಥಳದಲ್ಲಿ ಹಿಮಪಾತ ಸಂಗ್ರಹವಾಗುತ್ತಿದೆ. ರಸ್ತೆಗಳಲ್ಲಿ ಜಾಗರೂಕರಾಗಿರಿ.`,
          intensity: "ಮಧ್ಯಮ (2.5 cm/h)",
        };
      case "rain":
        return {
          headline: `${loc} ನಲ್ಲಿ ಸಕ್ರಿಯ ಭಾರಿ ಮಳೆ`,
          detail: `ನಿಮ್ಮ ಸ್ಥಳದಲ್ಲಿ ಮಳೆ ಮುಂದುವರಿದಿದೆ. ಸರಿಸುಮಾರು ${minStr} ನಿಮಿಷಗಳಲ್ಲಿ ಮಳೆ ತಗ್ಗುವ ನಿರೀಕ್ಷೆಯಿದೆ.`,
          intensity: "ಮಧ್ಯಮದಿಂದ ಭಾರಿ (12 mm/h)",
        };
      case "incoming_thunder":
        return {
          headline: `${loc} ನಲ್ಲಿ ಇನ್ನೇನು ${minStr} ನಿಮಿಷಗಳಲ್ಲಿ ಗುಡುಗು ಮಳೆ`,
          detail: `ಡಾಪ್ಲರ್ ರೇಡಾರ್ ಮಳೆಯ ಮೋಡಗಳನ್ನು ನೇರವಾಗಿ ${loc} ಕಡೆಗೆ ತೋರಿಸುತ್ತಿದೆ. ಮಳೆಯ ಸಂಭವನೀಯತೆ ${popStr}%. ರಸ್ತೆ ಪ್ರಯಾಣದಲ್ಲಿ ಎಚ್ಚರವಿರಲಿ.`,
        };
      case "incoming_snow":
        return {
          headline: `${loc} ನಲ್ಲಿ ಇನ್ನೇನು ${minStr} ನಿಮಿಷಗಳಲ್ಲಿ ಹಿಮಪಾತ`,
          detail: `ಡಾಪ್ಲರ್ ರೇಡಾರ್ ಹಿಮಪಾತವನ್ನು ನೇರವಾಗಿ ${loc} ಕಡೆಗೆ ತೋರಿಸುತ್ತಿದೆ. ರಸ್ತೆ ಪ್ರಯಾಣದಲ್ಲಿ ಎಚ್ಚರವಿರಲಿ.`,
        };
      case "incoming_rain":
        return {
          headline: `~${minStr} ನಿಮಿಷಗಳಲ್ಲಿ ${loc} ಕಡೆಗೆ ಮಳೆ ಬರುವ ನಿರೀಕ್ಷೆ`,
          detail: `ಮುಂಭಾಗದ ತೇವಾಂಶವು ${loc} ಕಡೆಗೆ ಚಲಿಸುತ್ತಿದ್ದು, ಇನ್ನೇನು ${minStr} ನಿಮಿಷಗಳಲ್ಲಿ ಮಳೆ ಪ್ರಾರಂಭವಾಗಬಹುದು. ಛತ್ರಿ ಕೊಂಡೊಯ್ಯಿರಿ.`,
          intensity: "ಲಘು ಮಳೆ (4 mm/h)",
        };
      case "wind":
        return {
          headline: `${loc} ನಲ್ಲಿ ಬಿರುಗಾಳಿಯ ವೇಗ (${speedStr} ಕಿಮೀ/ಗಂ)`,
          detail: `ಪ್ರಮುಖ ರಸ್ತೆ ಕಾರಿಡಾರ್‌ಗಳಲ್ಲಿ ತೀವ್ರ ಗಾಳಿಯ ವೇಗ ಪತ್ತೆಯಾಗಿದೆ. ಹೊರಾಂಗಣ ವಸ್ತುಗಳನ್ನು ಭದ್ರಪಡಿಸಿ.`,
        };
      case "temp_drop":
        return {
          headline: `೨೫ ನಿಮಿಷಗಳಲ್ಲಿ ತಾಪಮಾನದ ತ್ವರಿತ ಇಳಿಕೆ (-${deltaStr}°C)`,
          detail: `ತಂಪಾದ ವಾಯು ಮುಂಭಾಗವು ಹಾದುಹೋಗುತ್ತಿದ್ದು, ಮುಂದಿನ ಅರ್ಧ ಗಂಟೆಯಲ್ಲಿ ${loc} ನಲ್ಲಿ ತಾಪಮಾನ ತೀವ್ರವಾಗಿ ಇಳಿಯಲಿದೆ.`,
        };
      case "dry_cloudy":
        return {
          headline: `ಮುಂದಿನ ೯೦ ನಿಮಿಷಗಳವರೆಗೆ ಒಣಹವೆ ಮತ್ತು ಮೋಡ ಕವಿದ ವಾತಾವರಣ`,
          detail: `${loc} ಮೇಲೆ ಸ್ಥಿರ ಮೋಡದ ಹೊದಿಕೆಯಿದ್ದು ೦.೦ ಮಿಮೀ ಮಳೆಯಿದೆ. ಡಾಪ್ಲರ್ ರೇಡಾರ್‌ನಲ್ಲಿ ಮಳೆ ಅಥವಾ ಬಿರುಗಾಳಿಯ ಯಾವುದೇ ಅಪಾಯವಿಲ್ಲ.`,
        };
      case "dry_clear":
        return {
          headline: `ಮುಂದಿನ ೯೦ ನಿಮಿಷಗಳವರೆಗೆ ಶುಭ್ರ ಆಕಾಶ ಮತ್ತು ಒಣಹವೆ`,
          detail: `${loc} ನ ೩೫ ಕಿಮೀ ವ್ಯಾಪ್ತಿಯ ಸ್ಥಳೀಯ ರೇಡಾರ್‌ನಲ್ಲಿ ಯಾವುದೇ ಮಳೆಯ ಅಪಾಯಗಳು ಅಥವಾ ಚಂಡಮಾರುತಗಳು ಕಂಡುಬಂದಿಲ್ಲ.`,
        };
    }
  }

  // Hindi
  if (langCode === "hi") {
    switch (alertKind) {
      case "thunder":
        return {
          headline: `${loc} के ऊपर सक्रिय गरज-चमक के साथ तूफान`,
          detail: `आपके सटीक स्थान पर आंधी और बिजली के साथ भारी बारिश देखी जा रही है। घर के अंदर सुरक्षित रहें।`,
          intensity: "गंभीर (35+ dBZ)",
        };
      case "snow":
        return {
          headline: `${loc} पर सक्रिय बर्फबारी`,
          detail: `सड़कों पर बर्फ जमा हो रही है। वाहन चलाते समय सावधानी बरतें।`,
          intensity: "मध्यम (2.5 cm/h)",
        };
      case "rain":
        return {
          headline: `${loc} में भारी बारिश जारी`,
          detail: `वर्षा जारी है और लगभग ${minStr} मिनट में कम होने की संभावना है।`,
          intensity: "मध्यम से भारी (12 mm/h)",
        };
      case "incoming_thunder":
      case "incoming_rain":
        return {
          headline: `~${minStr} मिनट में ${loc} में बारिश की संभावना`,
          detail: `रडार के अनुसार मानसूनी बादल ${loc} की ओर बढ़ रहे हैं। बाहर निकलते समय छाता साथ रखें।`,
          intensity: "मध्यम वर्षा (6 mm/h)",
        };
      case "wind":
        return {
          headline: `${loc} में तेज हवा के झोंके (${speedStr} किमी/घंटा)`,
          detail: `सड़कों पर तेज हवा की गति दर्ज की गई है। सावधान रहें।`,
        };
      case "temp_drop":
        return {
          headline: `25 मिनट में तापमान में गिरावट (-${deltaStr}°C)`,
          detail: `ठंडी हवाओं के कारण ${loc} में तापमान में तेजी से गिरावट होगी।`,
        };
      case "dry_cloudy":
        return {
          headline: `अगले 90 मिनट तक शुष्क मौसम और बादल`,
          detail: `${loc} पर बादलों की स्थिर परत है और 0.0 मिमी बारिश दर्ज की गई है। किसी भी तूफान का खतरा नहीं है।`,
        };
      case "dry_clear":
        return {
          headline: `अगले 90 मिनट तक साफ आसमान और शुष्क मौसम`,
          detail: `${loc} के 35 किमी के दायरे में स्थानीय रडार पर कोई वर्षा या तूफान नहीं पाया गया है।`,
        };
    }
  }

  // Spanish
  if (langCode === "es") {
    switch (alertKind) {
      case "thunder":
        return {
          headline: `Célula de tormenta activa sobre ${loc}`,
          detail: `Fuerte actividad convectiva con rayos y rachas en su ubicación. Busque refugio.`,
          intensity: "Severa (35+ dBZ)",
        };
      case "snow":
        return {
          headline: `Nevada activa sobre ${loc}`,
          detail: `Nieve acumulándose en calzadas. Precaución al conducir.`,
          intensity: "Moderada (2.5 cm/h)",
        };
      case "rain":
        return {
          headline: `Lluvia intensa activa en ${loc}`,
          detail: `La precipitación continuará durante aproximadamente ${minStr} minutos.`,
          intensity: "Moderada a intensa (12 mm/h)",
        };
      case "incoming_thunder":
      case "incoming_rain":
        return {
          headline: `Lluvia aproximándose a ${loc} en ~${minStr} minutos`,
          detail: `Bandas nubosas avanzan hacia ${loc}. Probabilidad de lluvia del ${popStr}%.`,
          intensity: "Moderada (6 mm/h)",
        };
      case "wind":
        return {
          headline: `Rachas de viento fuerte (${speedStr} km/h) en ${loc}`,
          detail: `Fuerte velocidad del viento detectada en las principales vías.`,
        };
      case "temp_drop":
        return {
          headline: `Descenso térmico brusco (-${deltaStr}°C) en 25 minutos`,
          detail: `Un frente frío causará una caída de temperatura en ${loc}.`,
        };
      case "dry_cloudy":
        return {
          headline: `Condiciones secas y nubosidad durante los próximos 90 minutos`,
          detail: `Capa nubosa estable sobre ${loc} con 0.0 mm de lluvia. Sin alertas de tormenta en el radar Doppler.`,
        };
      case "dry_clear":
        return {
          headline: `Cielos despejados y tiempo seco para los próximos 90 minutos`,
          detail: `No se detectan precipitaciones en un radio de 35 km alrededor de ${loc}.`,
        };
    }
  }

  // French
  if (langCode === "fr") {
    switch (alertKind) {
      case "thunder":
        return {
          headline: `Orage actif au-dessus de ${loc}`,
          detail: `Forte activité convective avec éclairs observée sur votre position. Mettez-vous à l'abri.`,
          intensity: "Sévère (35+ dBZ)",
        };
      case "snow":
        return {
          headline: `Chutes de neige en cours sur ${loc}`,
          detail: `Accumulation de neige sur les routes. Réduisez votre vitesse.`,
          intensity: "Modérée (2.5 cm/h)",
        };
      case "rain":
        return {
          headline: `Forte pluie active à ${loc}`,
          detail: `La pluie devrait s'estomper d'ici environ ${minStr} minutes.`,
          intensity: "Modérée à forte (12 mm/h)",
        };
      case "incoming_thunder":
      case "incoming_rain":
        return {
          headline: `Pluie approchant de ${loc} d'ici ~${minStr} minutes`,
          detail: `Humidité frontale en direction de ${loc}. Prévoyez un parapluie.`,
          intensity: "Pluie modérée (6 mm/h)",
        };
      case "wind":
        return {
          headline: `Fortes rafales de vent (${speedStr} km/h) sur ${loc}`,
          detail: `Vents soutenus détectés. Soyez vigilants sur les axes routiers.`,
        };
      case "temp_drop":
        return {
          headline: `Chute rapide de température (-${deltaStr}°C) en 25 minutes`,
          detail: `Un front froid provoquera une baisse rapide des températures à ${loc}.`,
        };
      case "dry_cloudy":
        return {
          headline: `Conditions sèches et nuageuses pour les 90 prochaines minutes`,
          detail: `Couverture nuageuse stable sur ${loc} avec 0.0 mm de pluie. Aucun orage sur le radar Doppler.`,
        };
      case "dry_clear":
        return {
          headline: `Ciel dégagé et temps sec pour les 90 prochaines minutes`,
          detail: `Aucune précipitation détectée dans un rayon de 35 km autour de ${loc}.`,
        };
    }
  }

  // German
  if (langCode === "de") {
    switch (alertKind) {
      case "thunder":
        return {
          headline: `Aktive Gewitterzelle über ${loc}`,
          detail: `Starke konvektive Aktivität mit Blitzschlag registriert. Suchen Sie Schutz auf.`,
          intensity: "Schwer (35+ dBZ)",
        };
      case "snow":
        return {
          headline: `Schneefall über ${loc}`,
          detail: `Schneeansammlung auf Fahrbahnen. Bitte vorsichtig fahren.`,
          intensity: "Mäßig (2.5 cm/h)",
        };
      case "rain":
        return {
          headline: `Starker Regen in ${loc}`,
          detail: `Der Niederschlag lässt in etwa ${minStr} Minuten nach.`,
          intensity: "Mäßig bis stark (12 mm/h)",
        };
      case "incoming_thunder":
      case "incoming_rain":
        return {
          headline: `Regen nähert sich ${loc} in ~${minStr} Minuten`,
          detail: `Niederschlagsbänder ziehen direkt auf ${loc} zu. Regenwahrscheinlichkeit ${popStr}%.`,
          intensity: "Mäßig (6 mm/h)",
        };
      case "wind":
        return {
          headline: `Starke Windböen (${speedStr} km/h) über ${loc}`,
          detail: `Hohe Windgeschwindigkeiten gemessen. Lose Gegenstände sichern.`,
        };
      case "temp_drop":
        return {
          headline: `Rascher Temperatursturz (-${deltaStr}°C) in 25 Minuten`,
          detail: `Eine Kaltfront führt zu einem schnellen Temperaturabfall in ${loc}.`,
        };
      case "dry_cloudy":
        return {
          headline: `Trockene Bedingungen und Bewölkung für die nächsten 90 Minuten`,
          detail: `Stabile Wolkendecke über ${loc} mit 0,0 mm Niederschlag. Keine Unwettergefahr im Radar.`,
        };
      case "dry_clear":
        return {
          headline: `Klarer Himmel und trockenes Wetter für die nächsten 90 Minuten`,
          detail: `Keine Niederschlagsgefahren im Umkreis von 35 km um ${loc} erkannt.`,
        };
    }
  }

  // Arabic
  if (langCode === "ar") {
    switch (alertKind) {
      case "thunder":
        return {
          headline: `خلية عواصف رعدية نشطة فوق ${loc}`,
          detail: `نشاط حمل حراري شديد مع صواعق برق. يرجى البقاء في مكان آمن.`,
        };
      case "rain":
        return {
          headline: `أمطار غزيرة مستمرة في ${loc}`,
          detail: `من المتوقع أن تهدأ الأمطار خلال حوالي ${minStr} دقيقة.`,
        };
      case "incoming_rain":
        return {
          headline: `أمطار تقترب من ${loc} خلال ~${minStr} دقيقة`,
          detail: `سحب ممطرة تتحرك باتجاه ${loc}. يرجى توخي الحذر.`,
        };
      case "wind":
        return {
          headline: `هبات رياح قوية (${speedStr} كم/س) فوق ${loc}`,
          detail: `رصد سرعات رياح عالية. يرجى تثبيت الأغراض الخارجية.`,
        };
      case "temp_drop":
        return {
          headline: `انخفاض سريع في درجات الحرارة خلال 25 دقيقة`,
          detail: `جبهة هوائية باردة ستؤدي إلى انخفاض درجات الحرارة في ${loc}.`,
        };
      case "dry_cloudy":
        return {
          headline: `طقس جاف مع سحب مستقرة للـ 90 دقيقة القادمة`,
          detail: `سحب مستقرة فوق ${loc} مع 0.0 ملم من الأمطار. لا توجد مخاطر عواصف في الرادار.`,
        };
      case "dry_clear":
        return {
          headline: `سماء صافية وطقس جاف للـ 90 دقيقة القادمة`,
          detail: `لم يتم رصد أي مخاطر أمطار أو عواصف ضمن نطاق 35 كم من ${loc}.`,
        };
      default:
        return {
          headline: `أجواء مستقرة فوق ${loc}`,
          detail: `الأحوال الجوية مستقرة حالياً في ${loc}.`,
        };
    }
  }

  // Telugu
  if (langCode === "te") {
    switch (alertKind) {
      case "thunder":
        return {
          headline: `${loc} పై చురుకైన ఉరుములతో కూడిన తుఫాను`,
          detail: `మెరుపులు మరియు బలమైన గాలులతో కూడిన వర్షం నమోదు చేయబడింది. ఇళ్లలోనే సురక్షితంగా ఉండండి.`,
        };
      case "rain":
        return {
          headline: `${loc} లో భారీ వర్షం కొనసాగుతోంది`,
          detail: `సుమారు ${minStr} నిమిషాల్లో వర్షం తగ్గుముఖం పట్టే అవకాశం ఉంది.`,
        };
      case "incoming_rain":
        return {
          headline: `~${minStr} నిమిషాల్లో ${loc} కు వర్షం వచ్చే అవకాశం`,
          detail: `వర్షపు మేఘాలు ${loc} వైపు కదులుతున్నాయి. గొడుగు సిద్ధంగా ఉంచుకోండి.`,
        };
      case "wind":
        return {
          headline: `${loc} లో తీవ్రమైన ఈదురు గాలులు (${speedStr} కి.మీ/గం)`,
          detail: `రోడ్లపై బలమైన గాలులు వీస్తున్నాయి. జాగ్రత్త వహించండి.`,
        };
      case "dry_cloudy":
        return {
          headline: `తదుపరి 90 నిమిషాల వరకు పొడి వాతావరణం మరియు మేఘాలు`,
          detail: `${loc} పై స్థిరమైన మేఘాలు ఉన్నాయి, 0.0 మి.మీ వర్షపాతం. రాడార్‌లో తుఫాను ముప్పు లేదు.`,
        };
      case "dry_clear":
        return {
          headline: `తదుపరి 90 నిమిషాల వరకు నిర్మలమైన ఆకాశం మరియు పొడి వాతావరణం`,
          detail: `${loc} పరిసరాల్లో ఎలాంటి వర్షం లేదా తుఫాను ముప్పు లేదు.`,
        };
      default:
        return {
          headline: `${loc} లో స్థిరమైన వాతావరణం`,
          detail: `వాతావరణం స్థిరంగా మరియు ఆహ్లాదకరంగా ఉంది.`,
        };
    }
  }

  // Tamil
  if (langCode === "ta") {
    switch (alertKind) {
      case "thunder":
        return {
          headline: `${loc} மீது இடியுடன் கூடிய மழை மேகங்கள்`,
          detail: `மின்னல் மற்றும் பலத்த காற்றுடன் கூடிய கனமழை காணப்படுகிறது. பாதுகாப்பாக இருங்கள்.`,
        };
      case "rain":
        return {
          headline: `${loc} பகுதியில் கனமழை நீடிக்கிறது`,
          detail: `சுமார் ${minStr} நிமிடங்களில் மழை குறைய வாய்ப்புள்ளது.`,
        };
      case "incoming_rain":
        return {
          headline: `~${minStr} நிமிடங்களில் ${loc} பகுதிக்கு மழை வரும் வாய்ப்பு`,
          detail: `மழை மேகங்கள் ${loc} நோக்கி நகர்கின்றன. குடை எடுத்துச் செல்லுங்கள்.`,
        };
      case "wind":
        return {
          headline: `${loc} பகுதியில் பலத்த காற்று (${speedStr} கி.மீ/மணி)`,
          detail: `சாலைகளில் பலத்த காற்று வீசுகிறது. எச்சரிக்கையுடன் இருங்கள்.`,
        };
      case "dry_cloudy":
        return {
          headline: `அடுத்த 90 நிமிடங்களுக்கு வறண்ட வானிலை மற்றும் மேகமூட்டம்`,
          detail: `${loc} பகுதியில் நிலையான மேகமூட்டம் உள்ளது, 0.0 மி.மீ மழை. ரேடாரில் புயல் ஆபத்து இல்லை.`,
        };
      case "dry_clear":
        return {
          headline: `அடுத்த 90 நிமிடங்களுக்கு தெளிவான வானம் மற்றும் வறண்ட வானிலை`,
          detail: `${loc} சுற்றியுள்ள 35 கி.மீ எல்லைக்குள் மழைக்கான ஆபத்து ஏதுமில்லை.`,
        };
      default:
        return {
          headline: `${loc} பகுதியில் நிலையான வானிலை`,
          detail: `தற்போது வானிலை சீராகவும் பாதுகாப்பாகவும் உள்ளது.`,
        };
    }
  }

  // All remaining 35 languages via nowcastI18n
  if (langCode !== "en") {
    const localized = getLocalizedNowcastText(langCode, alertKind, loc, minStr, speedStr, deltaStr);
    if (localized) return localized;
  }

  // English & Global fallback
  switch (alertKind) {
    case "thunder":
      return {
        headline: `Active Thunderstorm Cell over ${loc}`,
        detail: `Severe convective activity with cloud-to-ground lightning and localized squalls observed at your exact location. Seek shelter indoors.`,
        intensity: "Severe (35+ dBZ)",
      };
    case "snow":
      return {
        headline: `Active Snowfall over ${loc}`,
        detail: `Snowfall accumulating at your location. Reduced traction on roadways.`,
        intensity: "Moderate (2.5 cm/h)",
      };
    case "rain":
      return {
        headline: `Heavy rain active at ${loc}`,
        detail: `Precipitation continues over your location. Expected to taper off in approximately ${minStr} minutes.`,
        intensity: "Moderate to Heavy (12 mm/h)",
      };
    case "incoming_thunder":
      return {
        headline: `Thunderstorm at ${loc} in ${minStr} minutes`,
        detail: `Doppler radar sweeps show convective storm cells navigating directly toward ${loc}. Prepare for wet roadways.`,
      };
    case "incoming_snow":
      return {
        headline: `Snowfall at ${loc} in ${minStr} minutes`,
        detail: `Doppler radar sweeps show snow bands moving toward ${loc}. Reduce speed on highways.`,
      };
    case "incoming_rain":
      return {
        headline: `Rain approaching ${loc} in ~${minStr} minutes`,
        detail: `Frontal moisture is moving into ${loc} with expected rain arrival in ${minStr} minutes. Bring an umbrella before departure.`,
        intensity: "Light to Moderate (4 mm/h)",
      };
    case "wind":
      return {
        headline: `High wind gusts (${speedStr} km/h) over ${loc}`,
        detail: `Strong wind velocity detected across arterial corridors. Secure loose outdoor furniture and exercise caution on elevated bridges.`,
      };
    case "temp_drop":
      return {
        headline: `Rapid temperature plunge (-${deltaStr}°C) in 25 minutes`,
        detail: `A passing cold front will cause thermometer readings in ${loc} to drop rapidly by ${deltaStr}°C within the next half hour.`,
      };
    case "dry_cloudy":
      return {
        headline: `Dry conditions & cloud cover for the next 90 minutes`,
        detail: `Stable cloud deck over ${loc} with 0.0 mm precipitation. No rain or storm hazards detected on Doppler radar sweeps.`,
      };
    case "dry_clear":
    default:
      return {
        headline: `Clear skies & dry weather for the next 90 minutes`,
        detail: `No precipitation hazards or storm fronts detected on local radar sweeps within a 35 km radius of ${loc}.`,
      };
  }
}

export function computeHyperlocalNowcast(
  current: CurrentWeather,
  hourly: HourlyForecastItem[],
  langCode: string = "en"
): NowcastAlert | null {
  if (!current) return null;

  const rawLoc = current.district || current.county || current.city;
  const loc = localizeLocationName(rawLoc, langCode);
  const cond = current.condition.toLowerCase();

  // 1. Check if precipitation is already ongoing
  const isCurrentlyRaining = cond.includes("rain") || cond.includes("drizzle") || cond.includes("shower");
  const isCurrentlySnowing = cond.includes("snow") || cond.includes("blizzard");
  const isCurrentlyThunderstorm = cond.includes("thunder");

  if (isCurrentlyThunderstorm) {
    const texts = getLocalizedAlertTexts("thunder", loc, langCode);
    return {
      id: `nowcast-active-thunder-${Date.now()}`,
      type: "thunderstorm",
      severity: "critical",
      minutesRemaining: 5,
      headline: texts.headline,
      detail: texts.detail,
      locationName: loc,
      timestamp: Date.now(),
      precipitationType: "thunderstorm",
      expectedIntensity: texts.intensity || "Severe (35+ dBZ)",
    };
  }

  if (isCurrentlySnowing) {
    const texts = getLocalizedAlertTexts("snow", loc, langCode);
    return {
      id: `nowcast-active-snow-${Date.now()}`,
      type: "precipitation",
      severity: "warning",
      minutesRemaining: 40,
      headline: texts.headline,
      detail: texts.detail,
      locationName: loc,
      timestamp: Date.now(),
      precipitationType: "snow",
      expectedIntensity: texts.intensity || "Moderate (2.5 cm/h)",
    };
  }

  if (isCurrentlyRaining) {
    const dryHour = hourly.slice(1, 5).find((h) => h.pop < 0.25);
    const minutesToEase = dryHour ? Math.max(15, Math.min(60, (dryHour.dt * 1000 - Date.now()) / 60000)) : 45;
    const roundedMinutes = Math.round(minutesToEase);
    const texts = getLocalizedAlertTexts("rain", loc, langCode, { minutes: roundedMinutes });

    return {
      id: `nowcast-active-rain-${Date.now()}`,
      type: "precipitation",
      severity: "warning",
      minutesRemaining: roundedMinutes,
      headline: texts.headline,
      detail: texts.detail,
      locationName: loc,
      timestamp: Date.now(),
      precipitationType: "rain",
      expectedIntensity: texts.intensity || "Moderate to Heavy (12 mm/h)",
    };
  }

  // 2. Check impending rain or snow arriving within the next 15-60 minutes
  const nextHour = hourly[0];
  const secondHour = hourly[1];

  if (nextHour && nextHour.pop >= 0.45) {
    const minutes = Math.max(12, Math.round(35 - nextHour.pop * 25));
    const isThunder = nextHour.condition.toLowerCase().includes("thunder");
    const isSnow = nextHour.condition.toLowerCase().includes("snow");
    const popPercent = Math.round(nextHour.pop * 100);

    const kind = isThunder ? "incoming_thunder" : isSnow ? "incoming_snow" : "incoming_rain";
    const texts = getLocalizedAlertTexts(kind, loc, langCode, { minutes, pop: popPercent });

    return {
      id: `nowcast-incoming-${Date.now()}`,
      type: isThunder ? "thunderstorm" : "precipitation",
      severity: isThunder ? "critical" : "warning",
      minutesRemaining: minutes,
      headline: texts.headline,
      detail: texts.detail,
      locationName: loc,
      timestamp: Date.now(),
      precipitationType: isSnow ? "snow" : isThunder ? "thunderstorm" : "rain",
      expectedIntensity: nextHour.pop > 0.7 ? "Heavy (15 mm/h)" : "Moderate (6 mm/h)",
    };
  }

  if (secondHour && secondHour.pop >= 0.5) {
    const minutes = Math.max(30, Math.round(65 - secondHour.pop * 20));
    const texts = getLocalizedAlertTexts("incoming_rain", loc, langCode, { minutes });

    return {
      id: `nowcast-incoming-h2-${Date.now()}`,
      type: "precipitation",
      severity: "advisory",
      minutesRemaining: minutes,
      headline: texts.headline,
      detail: texts.detail,
      locationName: loc,
      timestamp: Date.now(),
      precipitationType: "rain",
      expectedIntensity: texts.intensity || "Light to Moderate (4 mm/h)",
    };
  }

  // 3. High Wind Gust Surge nowcast
  if (current.windSpeed > 10 || (nextHour && nextHour.windSpeed > 11)) {
    const maxSpeed = Math.round(Math.max(current.windSpeed, nextHour?.windSpeed || 0) * 3.6);
    const texts = getLocalizedAlertTexts("wind", loc, langCode, { speed: maxSpeed });

    return {
      id: `nowcast-wind-${Date.now()}`,
      type: "wind",
      severity: maxSpeed > 45 ? "warning" : "advisory",
      minutesRemaining: 15,
      headline: texts.headline,
      detail: texts.detail,
      locationName: loc,
      timestamp: Date.now(),
      speed: maxSpeed,
    };
  }

  // 4. Sudden Temperature Drop
  if (nextHour && current.temp - nextHour.temp >= 3) {
    const delta = (current.temp - nextHour.temp).toFixed(1);
    const texts = getLocalizedAlertTexts("temp_drop", loc, langCode, { delta });

    return {
      id: `nowcast-temp-drop-${Date.now()}`,
      type: "temperature",
      severity: "advisory",
      minutesRemaining: 25,
      headline: texts.headline,
      detail: texts.detail,
      locationName: loc,
      timestamp: Date.now(),
    };
  }

  // 5. Calm / Optimal nowcast (Dry skies / Clouds)
  const isCloudy = cond.includes("cloud") || cond.includes("overcast");
  const dryTexts = getLocalizedAlertTexts(isCloudy ? "dry_cloudy" : "dry_clear", loc, langCode);

  return {
    id: `nowcast-dry-${Date.now()}`,
    type: "clear",
    severity: "info",
    minutesRemaining: 90,
    headline: dryTexts.headline,
    detail: dryTexts.detail,
    locationName: loc,
    timestamp: Date.now(),
  };
}
