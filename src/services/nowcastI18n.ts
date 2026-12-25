type NowcastAlertKind =
  | "thunder"
  | "snow"
  | "rain"
  | "incoming_thunder"
  | "incoming_snow"
  | "incoming_rain"
  | "wind"
  | "temp_drop"
  | "dry_cloudy"
  | "dry_clear";

interface NowcastTextResult {
  headline: string;
  detail: string;
  intensity?: string;
}

interface LangNowcastPack {
  thunderH: (loc: string) => string;
  thunderD: string;
  snowH: (loc: string) => string;
  snowD: string;
  rainH: (loc: string) => string;
  rainD: (min: string) => string;
  inThunderH: (loc: string, min: string) => string;
  inThunderD: (loc: string) => string;
  inSnowH: (loc: string, min: string) => string;
  inSnowD: (loc: string) => string;
  inRainH: (loc: string, min: string) => string;
  inRainD: (loc: string, min: string) => string;
  windH: (loc: string, spd: string) => string;
  windD: string;
  tempDropH: (delta: string) => string;
  tempDropD: (loc: string, delta: string) => string;
  dryCloudyH: string;
  dryCloudyD: (loc: string) => string;
  dryClearH: string;
  dryClearD: (loc: string) => string;
}

const PACKS: Record<string, LangNowcastPack> = {
  ja: {
    thunderH: (loc) => `${loc}周辺で活発な雷雨セルを観測中`,
    thunderD: `現在地で落雷を伴う激しい対流活動と局地的な突風を観測しています。屋内に避難してください。`,
    snowH: (loc) => `${loc}周辺で降雪を観測中`,
    snowD: `現在地で積雪が進行中です。路面の滑りやすさにご注意ください。`,
    rainH: (loc) => `${loc}で強い雨が降っています`,
    rainD: (min) => `現在地で降水が続いています。約${min}分後に弱まる見込みです。`,
    inThunderH: (loc, min) => `約${min}分後に${loc}へ雷雨が接近`,
    inThunderD: (loc) => `ドップラーレーダーで${loc}方面へ進む積乱雲を検出しました。`,
    inSnowH: (loc, min) => `約${min}分後に${loc}へ降雪域が接近`,
    inSnowD: (loc) => `ドップラーレーダーで${loc}方面へ向かう雪雲を検出しました。`,
    inRainH: (loc, min) => `約${min}分後に${loc}で雨が降り始める見込み`,
    inRainD: (loc, min) => `湿った空気が${loc}に接近しており、約${min}分後に雨が予想されます。傘をご用意ください。`,
    windH: (loc, spd) => `${loc}で強風・突風 (${spd} km/h)`,
    windD: `主要幹線道路で強い風速を検出しました。高架橋や橋梁では横風にご注意ください。`,
    tempDropH: (delta) => `25分以内に急激な気温低下 (-${delta}°C)`,
    tempDropD: (loc, delta) => `寒冷前線の通過に伴い、${loc}では今後30分以内に気温が${delta}°C急降下する見込みです。`,
    dryCloudyH: `今後90分間は曇天・乾燥した天候が継続`,
    dryCloudyD: (loc) => `${loc}上空は安定した雲に覆われており、降水量0.0 mm。レーダー上に雨雲や嵐の兆候はありません。`,
    dryClearH: `今後90分間は快晴・乾燥した天候が継続`,
    dryClearD: (loc) => `${loc}から半径35 km以内のレーダー監視範囲に降水や前線の接近はありません。`,
  },
  th: {
    thunderH: (loc) => `พายุฝนฟ้าคะนองกำลังเกิดขึ้นเหนือพื้นที่ ${loc}`,
    thunderD: `ตรวจพบพายุฝนฟ้าคะนองและลมกระโชกแรงในพื้นที่ของคุณ โปรดหลบเข้าภายในอาคาร`,
    snowH: (loc) => `หิมะกำลังตกในพื้นที่ ${loc}`,
    snowD: `มีหิมะสะสมในพื้นที่ของคุณ ถนนอาจลื่น โปรดใช้ความระมัดระวัง`,
    rainH: (loc) => `ฝนตกหนักในพื้นที่ ${loc}`,
    rainD: (min) => `ยังมีฝนตกต่อเนื่อง คาดว่าจะเบาลงภายในประมาณ ${min} นาที`,
    inThunderH: (loc, min) => `พายุฝนฟ้าคะนองกำลังเคลื่อนเข้าสู่ ${loc} ในอีก ${min} นาที`,
    inThunderD: (loc) => `เรดาร์ตรวจพบกลุ่มพายุฝนฟ้าคะนองมุ่งหน้าสู่ ${loc} โปรดเตรียมรับมือถนนเปียกลื่น`,
    inSnowH: (loc, min) => `หิมะกำลังเคลื่อนเข้าสู่ ${loc} ในอีก ${min} นาที`,
    inSnowD: (loc) => `เรดาร์ตรวจพบแนวหิมะเคลื่อนเข้าหา ${loc} โปรดลดความเร็วในการขับขี่`,
    inRainH: (loc, min) => `ฝนกำลังเคลื่อนเข้าสู่ ${loc} ในอีก ~${min} นาที`,
    inRainD: (loc, min) => `กลุ่มฝนกำลังเคลื่อนเข้าสู่ ${loc} และคาดว่าจะเริ่มตกในอีก ${min} นาที โปรดพกร่มก่อนเดินทาง`,
    windH: (loc, spd) => `ลมกระโชกแรง (${spd} กม./ชม.) เหนือพื้นที่ ${loc}`,
    windD: `ตรวจพบความเร็วลมสูงตามเส้นทางจราจรหลัก โปรดระมัดระวังบนสะพานสูง`,
    tempDropH: (delta) => `อุณหภูมิลดลงอย่างรวดเร็ว (-${delta}°C) ภายใน 25 นาที`,
    tempDropD: (loc, delta) => `มวลอากาศเย็นเคลื่อนผ่าน ทำให้ ${loc} มีอุณหภูมิลดลง ${delta}°C ภายในครึ่งชั่วโมง`,
    dryCloudyH: `ท้องฟ้ามีเมฆมากและอากาศแห้งในอีก 90 นาทีข้างหน้า`,
    dryCloudyD: (loc) => `มีเมฆปกคลุมคงที่เหนือ ${loc} ปริมาณฝน 0.0 มม. ไม่พบกลุ่มฝนหรือพายุในรัศมีเรดาร์`,
    dryClearH: `ท้องฟ้าแจ่มใสและอากาศแห้งในอีก 90 นาทีข้างหน้า`,
    dryClearD: (loc) => `ไม่พบกลุ่มฝนหรือแนวพายุในรัศมี 35 กม. รอบพื้นที่ ${loc}`,
  },
  zh: {
    thunderH: (loc) => `${loc} 上空出现强雷暴单体`,
    thunderD: `您所在位置监测到强对流闪电及局部阵风，请立即前往室内躲避。`,
    snowH: (loc) => `${loc} 正在降雪`,
    snowD: `您所在位置正在积雪，路面湿滑，请注意出行安全。`,
    rainH: (loc) => `${loc} 正在下大雨`,
    rainD: (min) => `降水仍在持续，预计约 ${min} 分钟后减弱。`,
    inThunderH: (loc, min) => `雷暴将于 ${min} 分钟后抵达 ${loc}`,
    inThunderD: (loc) => `多普勒雷达显示对流风暴正移向 ${loc}，请做好防雨防风准备。`,
    inSnowH: (loc, min) => `降雪将于 ${min} 分钟后抵达 ${loc}`,
    inSnowD: (loc) => `雷达显示雪带正移向 ${loc}，高速行驶请减速。`,
    inRainH: (loc, min) => `降雨将于约 ${min} 分钟后抵达 ${loc}`,
    inRainD: (loc, min) => `锋面水汽正移入 ${loc}，预计 ${min} 分钟后开始降雨，出行请带伞。`,
    windH: (loc, spd) => `${loc} 出现强阵风 (${spd} km/h)`,
    windD: `主干道监测到强风，请固定户外物品并在高架桥上谨慎驾驶。`,
    tempDropH: (delta) => `25 分钟内气温将骤降 (-${delta}°C)`,
    tempDropD: (loc, delta) => `受冷锋过境影响，${loc} 未来半小时内气温将骤降 ${delta}°C。`,
    dryCloudyH: `未来 90 分钟多云干燥`,
    dryCloudyD: (loc) => `${loc} 上空云层稳定，降水量 0.0 mm，雷达未监测到降雨或风暴。`,
    dryClearH: `未来 90 分钟晴朗干燥`,
    dryClearD: (loc) => `${loc} 周边 35 公里雷达扫描范围内未发现降水或风暴锋面。`,
  },
  "zh-TW": {
    thunderH: (loc) => `${loc} 上空出現強雷雨胞`,
    thunderD: `您所在位置觀測到強對流閃電與陣風，請至室內避難。`,
    snowH: (loc) => `${loc} 正在降雪`,
    snowD: `您所在位置正在積雪，路面濕滑，請注意安全。`,
    rainH: (loc) => `${loc} 正在下大雨`,
    rainD: (min) => `降雨持續中，預計約 ${min} 分鐘後趨緩。`,
    inThunderH: (loc, min) => `雷雨將於 ${min} 分鐘後抵達 ${loc}`,
    inThunderD: (loc) => `都卜勒雷達顯示對流風暴正移向 ${loc}。`,
    inSnowH: (loc, min) => `降雪將於 ${min} 分鐘後抵達 ${loc}`,
    inSnowD: (loc) => `雷達顯示雪帶正移向 ${loc}，行車請減速。`,
    inRainH: (loc, min) => `降雨將於約 ${min} 分鐘後抵達 ${loc}`,
    inRainD: (loc, min) => `鋒面水氣正移入 ${loc}，預計 ${min} 分鐘後降雨，出門請攜帶雨具。`,
    windH: (loc, spd) => `${loc} 出現強陣風 (${spd} km/h)`,
    windD: `主要幹道偵測到強風，請注意高架橋行車安全。`,
    tempDropH: (delta) => `25 分鐘內氣溫驟降 (-${delta}°C)`,
    tempDropD: (loc, delta) => `冷鋒過境，${loc} 未來半小時氣溫將驟降 ${delta}°C。`,
    dryCloudyH: `未來 90 分鐘多雲乾燥`,
    dryCloudyD: (loc) => `${loc} 上空雲層穩定，降水量 0.0 mm，雷達無降雨或風暴訊號。`,
    dryClearH: `未來 90 分鐘晴朗乾燥`,
    dryClearD: (loc) => `${loc} 周邊 35 公里雷達範圍內未偵測到降水或風暴鋒面。`,
  },
  ko: {
    thunderH: (loc) => `${loc} 상공에 활발한 뇌우 발생`,
    thunderD: `현재 위치에 낙뢰와 국지성 돌풍이 관측되었습니다. 실내로 대피하세요.`,
    snowH: (loc) => `${loc} 지역 눈 내림`,
    snowD: `현재 위치에 눈이 쌓이고 있습니다. 도로 결빙에 유의하세요.`,
    rainH: (loc) => `${loc} 지역 강한 비`,
    rainD: (min) => `강수가 이어지고 있으며 약 ${min}분 후 잦아들 전망입니다.`,
    inThunderH: (loc, min) => `${min}분 후 ${loc}에 뇌우 접근`,
    inThunderD: (loc) => `도플러 레이더상 뇌우가 ${loc} 방향으로 이동 중입니다.`,
    inSnowH: (loc, min) => `${min}분 후 ${loc}에 눈 접근`,
    inSnowD: (loc) => `레이더상 눈구름이 ${loc} 방향으로 이동 중입니다.`,
    inRainH: (loc, min) => `약 ${min}분 후 ${loc}에 비 예상`,
    inRainD: (loc, min) => `비구름이 ${loc}으로 유입되어 ${min}분 내 비가 내릴 전망입니다.`,
    windH: (loc, spd) => `${loc} 강풍 주의 (${spd} km/h)`,
    windD: `주요 도로에 강한 바람이 감지되었습니다. 교량 주행 시 주의하세요.`,
    tempDropH: (delta) => `25분 내 기온 급강하 (-${delta}°C)`,
    tempDropD: (loc, delta) => `한랭 전선 통과로 ${loc} 기온이 30분 내 ${delta}°C 떨어질 예정입니다.`,
    dryCloudyH: `향후 90분간 구름 많고 건조한 날씨`,
    dryCloudyD: (loc) => `${loc} 상공 구름층이 안정적이며 강수량 0.0 mm입니다.`,
    dryClearH: `향후 90분간 맑고 건조한 날씨`,
    dryClearD: (loc) => `${loc} 반경 35 km 레이더 범위 내 강수나 폭풍 전선이 감지되지 않았습니다.`,
  },
  ru: {
    thunderH: (loc) => `Активная гроза над ${loc}`,
    thunderD: `Зафиксирована грозовая активность и порывистый ветер. Укройтесь в помещении.`,
    snowH: (loc) => `Снегопад в районе ${loc}`,
    snowD: `Идёт снег, возможно ухудшение сцепления на дорогах.`,
    rainH: (loc) => `Сильный дождь в ${loc}`,
    rainD: (min) => `Осадки продолжаются, ослабление ожидается примерно через ${min} мин.`,
    inThunderH: (loc, min) => `Гроза в ${loc} через ${min} мин`,
    inThunderD: (loc) => `Радар фиксирует приближение грозового фронта к ${loc}.`,
    inSnowH: (loc, min) => `Снегопад в ${loc} через ${min} мин`,
    inSnowD: (loc) => `Радар фиксирует снежную полосу в направлении ${loc}.`,
    inRainH: (loc, min) => `Дождь в ${loc} примерно через ${min} мин`,
    inRainD: (loc, min) => `Ожидается подход дождевого фронта к ${loc} через ${min} мин. Возьмите зонт.`,
    windH: (loc, spd) => `Сильные порывы ветра (${spd} км/ч) в ${loc}`,
    windD: `На магистралях зафиксирован сильный ветер. Будьте осторожны на мостах.`,
    tempDropH: (delta) => `Резкое похолодание (-${delta}°C) за 25 мин`,
    tempDropD: (loc, delta) => `Холодный фронт вызовет снижение температуры в ${loc} на ${delta}°C в течение получаса.`,
    dryCloudyH: `Облачно и без осадков в ближайшие 90 минут`,
    dryCloudyD: (loc) => `Над ${loc} стабильная облачность, осадки 0.0 мм. Грозовых фронтов нет.`,
    dryClearH: `Ясно и сухо в ближайшие 90 минут`,
    dryClearD: (loc) => `В радиусе 35 км вокруг ${loc} осадков и штормовых фронтов не обнаружено.`,
  },
  it: {
    thunderH: (loc) => `Temporale attivo su ${loc}`,
    thunderD: `Attività convettiva intensa con fulmini e raffiche di vento. Ripararsi al chiuso.`,
    snowH: (loc) => `Nevicata in corso su ${loc}`,
    snowD: `Accumulo nevoso in corso. Ridotta aderenza sulle strade.`,
    rainH: (loc) => `Pioggia intensa su ${loc}`,
    rainD: (min) => `Precipitazioni in corso, attenuazione prevista tra circa ${min} minuti.`,
    inThunderH: (loc, min) => `Temporale su ${loc} tra ${min} minuti`,
    inThunderD: (loc) => `Il radar rileva celle temporalesche dirette verso ${loc}.`,
    inSnowH: (loc, min) => `Nevicata su ${loc} tra ${min} minuti`,
    inSnowD: (loc) => `Bande nevose in avvicinamento verso ${loc}.`,
    inRainH: (loc, min) => `Pioggia in arrivo su ${loc} tra ~${min} minuti`,
    inRainD: (loc, min) => `Fronte umido in ingresso su ${loc} tra ${min} minuti. Portare un ombrello.`,
    windH: (loc, spd) => `Forti raffiche di vento (${spd} km/h) su ${loc}`,
    windD: `Vento intenso lungo le arterie principali. Prudenza sui viadotti.`,
    tempDropH: (delta) => `Brusco calo termico (-${delta}°C) in 25 minuti`,
    tempDropD: (loc, delta) => `Un fronte freddo farà calare la temperatura a ${loc} di ${delta}°C entro mezz'ora.`,
    dryCloudyH: `Cielo nuvoloso e asciutto per i prossimi 90 minuti`,
    dryCloudyD: (loc) => `Copertura nuvolosa stabile su ${loc} con 0,0 mm di pioggia. Nessun fronte perturbato.`,
    dryClearH: `Cielo sereno e tempo asciutto per i prossimi 90 minuti`,
    dryClearD: (loc) => `Nessuna precipitazione o fronte temporalesco rilevato entro 35 km da ${loc}.`,
  },
  pt: {
    thunderH: (loc) => `Tempestade ativa sobre ${loc}`,
    thunderD: `Atividade convectiva intensa com raios e rajadas de vento. Procure abrigo.`,
    snowH: (loc) => `Neve ativa sobre ${loc}`,
    snowD: `Acúmulo de neve na sua localização. Reduza a velocidade nas vias.`,
    rainH: (loc) => `Chuva forte em ${loc}`,
    rainD: (min) => `Precipitação contínua, com previsão de redução em cerca de ${min} minutos.`,
    inThunderH: (loc, min) => `Tempestade em ${loc} em ${min} minutos`,
    inThunderD: (loc) => `O radar indica células de tempestade seguindo em direção a ${loc}.`,
    inSnowH: (loc, min) => `Neve em ${loc} em ${min} minutos`,
    inSnowD: (loc) => `O radar indica faixas de neve se aproximando de ${loc}.`,
    inRainH: (loc, min) => `Chuva se aproximando de ${loc} em ~${min} minutos`,
    inRainD: (loc, min) => `Umidade frontal chegando a ${loc} em ${min} minutos. Leve guarda-chuva.`,
    windH: (loc, spd) => `Rajadas fortes (${spd} km/h) sobre ${loc}`,
    windD: `Ventos intensos detectados nas vias principais. Cuidado em pontes e viadutos.`,
    tempDropH: (delta) => `Queda rápida de temperatura (-${delta}°C) em 25 minutos`,
    tempDropD: (loc, delta) => `Frente fria fará a temperatura em ${loc} cair ${delta}°C na próxima meia hora.`,
    dryCloudyH: `Tempo seco e nublado pelos próximos 90 minutos`,
    dryCloudyD: (loc) => `Nebulosidade estável sobre ${loc} com 0,0 mm de chuva. Sem riscos no radar.`,
    dryClearH: `Céu limpo e tempo seco pelos próximos 90 minutos`,
    dryClearD: (loc) => `Sem chuvas ou frentes de tempestade detectadas num raio de 35 km de ${loc}.`,
  },
};

export function getLocalizedNowcastText(
  langCode: string,
  alertKind: NowcastAlertKind,
  loc: string,
  minStr: string,
  speedStr: string,
  deltaStr: string
): NowcastTextResult | null {
  const p = PACKS[langCode];
  if (p) {
    switch (alertKind) {
      case "thunder":
        return { headline: p.thunderH(loc), detail: p.thunderD };
      case "snow":
        return { headline: p.snowH(loc), detail: p.snowD };
      case "rain":
        return { headline: p.rainH(loc), detail: p.rainD(minStr) };
      case "incoming_thunder":
        return { headline: p.inThunderH(loc, minStr), detail: p.inThunderD(loc) };
      case "incoming_snow":
        return { headline: p.inSnowH(loc, minStr), detail: p.inSnowD(loc) };
      case "incoming_rain":
        return { headline: p.inRainH(loc, minStr), detail: p.inRainD(loc, minStr) };
      case "wind":
        return { headline: p.windH(loc, speedStr), detail: p.windD };
      case "temp_drop":
        return { headline: p.tempDropH(deltaStr), detail: p.tempDropD(loc, deltaStr) };
      case "dry_cloudy":
        return { headline: p.dryCloudyH, detail: p.dryCloudyD(loc) };
      case "dry_clear":
      default:
        return { headline: p.dryClearH, detail: p.dryClearD(loc) };
    }
  }

  // Universal fallback for the remaining languages using concise native clear/rain/wind/thunder phrases
  const genericMap: Record<string, { clearH: string; clearD: (l: string) => string; cloudyH: string; rainH: (l: string, m: string) => string; rainD: (l: string, m: string) => string; thunderH: (l: string) => string; windH: (l: string, s: string) => string }> = {
    bn: {
      clearH: "আগামী ৯০ মিনিট পরিষ্কার ও শুষ্ক আবহাওয়া",
      clearD: (l) => `${l}-এর ৩৫ কিমি ব্যাসার্ধে রাডারে কোনো বৃষ্টি বা ঝড়ের সংকেত নেই।`,
      cloudyH: "আগামী ৯০ মিনিট মেঘলা ও শুষ্ক আবহাওয়া",
      rainH: (l, m) => `${l}-এ ~${m} মিনিটের মধ্যে বৃষ্টির সম্ভাবনা`,
      rainD: (l, m) => `${l}-এর দিকে মেঘ অগ্রসর হচ্ছে; ${m} মিনিটে বৃষ্টি শুরু হতে পারে।`,
      thunderH: (l) => `${l}-এ সক্রিয় বজ্রঝড়`,
      windH: (l, s) => `${l}-এ তীব্র দমকা হাওয়া (${s} km/h)`,
    },
    mr: {
      clearH: "पुढील ९० मिनिटे स्वच्छ व कोरडे हवामान",
      clearD: (l) => `${l} च्या ३५ किमी परिसरात रडारवर पाऊस किंवा वादळाची कोणतीही शक्यता नाही.`,
      cloudyH: "पुढील ९० मिनिटे ढगाळ व कोरडे हवामान",
      rainH: (l, m) => `${l} मध्ये ~${m} मिनिटांत पाऊस येण्याची शक्यता`,
      rainD: (l, m) => `${l} कडे पावसाचे ढग येत आहेत; ${m} मिनिटांत पाऊस सुरू होऊ शकतो.`,
      thunderH: (l) => `${l} वर सक्रिय मेघगर्जनेसह वादळ`,
      windH: (l, s) => `${l} मध्ये जोरदार वारे (${s} km/h)`,
    },
    gu: {
      clearH: "આગામી ૯૦ મિનિટ સુધી સ્વચ્છ અને સૂકું હવામાન",
      clearD: (l) => `${l} ના ૩૫ કિમી વિસ્તારમાં રડાર પર વરસાદ કે તોફાનના કોઈ સંકેત નથી.`,
      cloudyH: "આગામી ૯૦ મિનિટ વાદળછાયું અને સૂકું હવામાન",
      rainH: (l, m) => `${l} માં ~${m} મિનિટમાં વરસાદની શક્યતા`,
      rainD: (l, m) => `${l} તરફ વરસાદી વાદળો આવી રહ્યા છે; ${m} મિનિટમાં વરસાદ પડી શકે છે.`,
      thunderH: (l) => `${l} પર ગાજવીજ સાથે તોફાન`,
      windH: (l, s) => `${l} માં ભારે પવન (${s} km/h)`,
    },
    ml: {
      clearH: "അടുത്ത 90 മിനിറ്റ് തെളിഞ്ഞതും വരണ്ടതുമായ കാലാവസ്ഥ",
      clearD: (l) => `${l}-ന്റെ 35 കി.മീ ചുറ്റളവിൽ റഡാറിൽ മഴയോ കൊടുങ്കാറ്റോ കണ്ടെത്തിയില്ല.`,
      cloudyH: "അടുത്ത 90 മിനിറ്റ് മേഘാവൃതവും വരണ്ടതുമായ കാലാവസ്ഥ",
      rainH: (l, m) => `${l}-ൽ ~${m} മിനിറ്റിനുള്ളിൽ മഴയ്ക്ക് സാധ്യത`,
      rainD: (l, m) => `${l}-ലേക്ക് മഴമേഘങ്ങൾ നീങ്ങുന്നു; ${m} മിനിറ്റിൽ മഴ പ്രതീക്ഷിക്കാം.`,
      thunderH: (l) => `${l}-ൽ ഇടിമിന്നലോട് കൂടിയ മഴ`,
      windH: (l, s) => `${l}-ൽ ശക്തമായ കാറ്റ് (${s} km/h)`,
    },
    pa: {
      clearH: "ਅਗਲੇ 90 ਮਿੰਟ ਸਾਫ਼ ਅਤੇ ਖੁਸ਼ਕ ਮੌਸਮ",
      clearD: (l) => `${l} ਦੇ 35 ਕਿਲੋਮੀਟਰ ਘੇਰੇ ਵਿੱਚ ਰਡਾਰ 'ਤੇ ਮੀਂਹ ਜਾਂ ਤੂਫ਼ਾਨ ਦਾ ਕੋਈ ਸੰਕੇਤ ਨਹੀਂ ਹੈ।`,
      cloudyH: "ਅਗਲੇ 90 ਮਿੰਟ ਬੱਦਲਵਾਈ ਅਤੇ ਖੁਸ਼ਕ ਮੌਸਮ",
      rainH: (l, m) => `${l} ਵਿੱਚ ~${m} ਮਿੰਟਾਂ ਵਿੱਚ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ`,
      rainD: (l, m) => `${l} ਵੱਲ ਬੱਦਲ ਵਧ ਰਹੇ ਹਨ; ${m} ਮਿੰਟਾਂ ਵਿੱਚ ਮੀਂਹ ਪੈ ਸਕਦਾ ਹੈ।`,
      thunderH: (l) => `${l} ਉੱਤੇ ਤੇਜ਼ ਗਰਜ-ਚਮਕ ਵਾਲਾ ਤੂਫ਼ਾਨ`,
      windH: (l, s) => `${l} ਵਿੱਚ ਤੇਜ਼ ਹਵਾਵਾਂ (${s} km/h)`,
    },
    ur: {
      clearH: "اگلے 90 منٹ تک مطلع صاف اور موسم خشک",
      clearD: (l) => `${l} کے 35 کلومیٹر دائرے میں ریڈار پر بارش یا طوفان کے کوئی آثار نہیں۔`,
      cloudyH: "اگلے 90 منٹ تک ابر آلود اور خشک موسم",
      rainH: (l, m) => `${l} میں تقریباً ${m} منٹ میں بارش کا امکان`,
      rainD: (l, m) => `بادل ${l} کی طرف بڑھ رہے ہیں؛ ${m} منٹ میں بارش متوقع ہے۔`,
      thunderH: (l) => `${l} پر گرج چمک کے ساتھ طوفان`,
      windH: (l, s) => `${l} میں تیز ہوائیں (${s} km/h)`,
    },
    tr: {
      clearH: "Önümüzdeki 90 dakika boyunca açık ve kuru hava",
      clearD: (l) => `${l} çevresinde 35 km yarıçapta radarda yağış veya fırtına cephesi tespit edilmedi.`,
      cloudyH: "Önümüzdeki 90 dakika boyunca bulutlu ve kuru hava",
      rainH: (l, m) => `${l} bölgesinde ~${m} dakika içinde yağmur bekleniyor`,
      rainD: (l, m) => `Yağışlı cephe ${l} yönüne ilerliyor; ${m} dakika içinde yağmur başlayabilir.`,
      thunderH: (l) => `${l} üzerinde aktif gök gürültülü fırtına`,
      windH: (l, s) => `${l} bölgesinde kuvvetli rüzgar (${s} km/h)`,
    },
    nl: {
      clearH: "Heldere hemel en droog weer voor de komende 90 minuten",
      clearD: (l) => `Geen neerslag of stormfronten gedetecteerd op de radar binnen 35 km van ${l}.`,
      cloudyH: "Bewolkt en droog weer voor de komende 90 minuten",
      rainH: (l, m) => `Regen nadert ${l} over ~${m} minuten`,
      rainD: (l, m) => `Regenzone beweegt richting ${l}; verwachte aankomst over ${m} minuten.`,
      thunderH: (l) => `Actief onweer boven ${l}`,
      windH: (l, s) => `Krachtige windstoten (${s} km/h) boven ${l}`,
    },
    pl: {
      clearH: "Bezchmurnie i sucho przez najbliższe 90 minut",
      clearD: (l) => `Brak opadów i frontów burzowych na radarze w promieniu 35 km od ${l}.`,
      cloudyH: "Pochmurno i sucho przez najbliższe 90 minut",
      rainH: (l, m) => `Deszcz zbliża się do ${l} za ~${m} min`,
      rainD: (l, m) => `Strefa opadów zmierza nad ${l}; deszcz spodziewany za ${m} min.`,
      thunderH: (l) => `Aktywna burza nad ${l}`,
      windH: (l, s) => `Silne porywy wiatru (${s} km/h) nad ${l}`,
    },
    vi: {
      clearH: "Trời quang và khô ráo trong 90 phút tới",
      clearD: (l) => `Không phát hiện mưa hay bão trên radar trong bán kính 35 km quanh ${l}.`,
      cloudyH: "Nhiều mây và khô ráo trong 90 phút tới",
      rainH: (l, m) => `Mưa sắp đến ${l} trong ~${m} phút nữa`,
      rainD: (l, m) => `Mây ẩm đang tiến vào ${l}, dự kiến có mưa trong ${m} phút.`,
      thunderH: (l) => `Cảnh báo giông sét tại ${l}`,
      windH: (l, s) => `Gió giật mạnh (${s} km/h) tại ${l}`,
    },
    id: {
      clearH: "Langit cerah & cuaca kering selama 90 menit ke depan",
      clearD: (l) => `Tidak ada potensi hujan atau badai terdeteksi radar dalam radius 35 km dari ${l}.`,
      cloudyH: "Berawan & kering selama 90 menit ke depan",
      rainH: (l, m) => `Hujan mendekati ${l} dalam ~${m} menit`,
      rainD: (l, m) => `Awan hujan bergerak menuju ${l}, diperkirakan tiba dalam ${m} menit.`,
      thunderH: (l) => `Badai petir aktif di atas ${l}`,
      windH: (l, s) => `Angin kencang (${s} km/h) di ${l}`,
    },
    ms: {
      clearH: "Langit cerah & cuaca kering untuk 90 minit seterusnya",
      clearD: (l) => `Tiada hujan atau ribut dikesan pada radar dalam radius 35 km dari ${l}.`,
      cloudyH: "Mendung & kering untuk 90 minit seterusnya",
      rainH: (l, m) => `Hujan menghampiri ${l} dalam ~${m} minit`,
      rainD: (l, m) => `Awan hujan bergerak ke ${l}, dijangka tiba dalam ${m} minit.`,
      thunderH: (l) => `Ribut petir aktif di ${l}`,
      windH: (l, s) => `Angin kencang (${s} km/h) di ${l}`,
    },
    tl: {
      clearH: "Maaliwalas at tuyong panahon sa susunod na 90 minuto",
      clearD: (l) => `Walang ulan o bagyo na nakita sa radar sa loob ng 35 km mula sa ${l}.`,
      cloudyH: "Maulap at tuyo sa susunod na 90 minuto",
      rainH: (l, m) => `Paparating ang ulan sa ${l} sa loob ng ~${m} minuto`,
      rainD: (l, m) => `Papalapit ang ulan sa ${l} at inaasahang babagsak sa ${m} minuto.`,
      thunderH: (l) => `Aktibong bagyo at kidlat sa ${l}`,
      windH: (l, s) => `Malakas na hangin (${s} km/h) sa ${l}`,
    },
    el: {
      clearH: "Αίθριος και ξηρός καιρός για τα επόμενα 90 λεπτά",
      clearD: (l) => `Δεν εντοπίστηκαν βροχοπτώσεις ή καταιγίδες στο ραντάρ σε ακτίνα 35 χλμ. από ${l}.`,
      cloudyH: "Συννεφιασμένος και ξηρός καιρός για τα επόμενα 90 λεπτά",
      rainH: (l, m) => `Βροχή πλησιάζει την περιοχή ${l} σε ~${m} λεπτά`,
      rainD: (l, m) => `Μέτωπο βροχής κινείται προς ${l} σε ${m} λεπτά.`,
      thunderH: (l) => `Ενεργή καταιγίδα πάνω από ${l}`,
      windH: (l, s) => `Ισχυροί άνεμοι (${s} km/h) στην περιοχή ${l}`,
    },
    sv: {
      clearH: "Klart och torrt väder de kommande 90 minuterna",
      clearD: (l) => `Ingen nederbörd eller stormfront upptäckt på radar inom 35 km från ${l}.`,
      cloudyH: "Molnigt och torrt de kommande 90 minuterna",
      rainH: (l, m) => `Regn närmar sig ${l} om ~${m} minuter`,
      rainD: (l, m) => `Regnområde rör sig mot ${l}, väntas om ${m} minuter.`,
      thunderH: (l) => `Aktivt åskväder över ${l}`,
      windH: (l, s) => `Kraftiga vindbyar (${s} km/h) över ${l}`,
    },
    da: {
      clearH: "Klart og tørt vejr de næste 90 minutter",
      clearD: (l) => `Ingen nedbør eller stormfronter registreret på radar inden for 35 km fra ${l}.`,
      cloudyH: "Skyet og tørt de næste 90 minutter",
      rainH: (l, m) => `Regn nærmer sig ${l} om ~${m} minutter`,
      rainD: (l, m) => `Regnfront bevæger sig mod ${l} om ${m} minutter.`,
      thunderH: (l) => `Aktivt tordenvejr over ${l}`,
      windH: (l, s) => `Kraftige vindstød (${s} km/h) over ${l}`,
    },
    fi: {
      clearH: "Selkeää ja kuivaa seuraavat 90 minuuttia",
      clearD: (l) => `Tutkassa ei havaittu sadetta tai myrskyrintamia 35 km säteellä kohteesta ${l}.`,
      cloudyH: "Pilvistä ja kuivaa seuraavat 90 minuuttia",
      rainH: (l, m) => `Sadetta lähestyy kohdetta ${l} ~${m} minuutin kuluttua`,
      rainD: (l, m) => `Saderintama liikkuu kohti aluetta ${l} (${m} min).`,
      thunderH: (l) => `Aktiivinen ukkoskuuro alueella ${l}`,
      windH: (l, s) => `Voimakkaita puuskia (${s} km/h) alueella ${l}`,
    },
    no: {
      clearH: "Klart og tørt vær de neste 90 minuttene",
      clearD: (l) => `Ingen nedbør eller stormfronter oppdaget på radar innen 35 km fra ${l}.`,
      cloudyH: "Overskyet og tørt de neste 90 minuttene",
      rainH: (l, m) => `Regn nærmer seg ${l} om ~${m} minutter`,
      rainD: (l, m) => `Regnfront beveger seg mot ${l} om ${m} minutter.`,
      thunderH: (l) => `Aktivt tordenvær over ${l}`,
      windH: (l, s) => `Kraftige vindkast (${s} km/h) over ${l}`,
    },
    cs: {
      clearH: "Jasno a sucho po dobu příštích 90 minut",
      clearD: (l) => `Na radaru v okruhu 35 km od ${l} nebyly zjištěny žádné srážky ani bouřky.`,
      cloudyH: "Oblačno a sucho po dobu příštích 90 minut",
      rainH: (l, m) => `Déšť se blíží k ${l} za ~${m} min`,
      rainD: (l, m) => `Dešťová fronta postupuje na ${l} za ${m} minut.`,
      thunderH: (l) => `Aktivní bouřka nad ${l}`,
      windH: (l, s) => `Silné nárazy větru (${s} km/h) nad ${l}`,
    },
    ro: {
      clearH: "Cer senin și vreme uscată în următoarele 90 de minute",
      clearD: (l) => `Fără precipitații sau fronturi de furtună pe radar pe o rază de 35 km în jurul ${l}.`,
      cloudyH: "Înnorat și uscat în următoarele 90 de minute",
      rainH: (l, m) => `Ploaia se apropie de ${l} în ~${m} minute`,
      rainD: (l, m) => `Frontul de ploaie se îndreaptă spre ${l} în ${m} minute.`,
      thunderH: (l) => `Furtună activă deasupra ${l}`,
      windH: (l, s) => `Rafale puternice (${s} km/h) în ${l}`,
    },
    hu: {
      clearH: "Derült és száraz idő a következő 90 percben",
      clearD: (l) => `A radar nem észlelt csapadékot vagy viharfrontot ${l} 35 km-es körzetében.`,
      cloudyH: "Felhős és száraz idő a következő 90 percben",
      rainH: (l, m) => `Eső közeledik ${l} felé ~${m} percen belül`,
      rainD: (l, m) => `Csapadékzóna tart ${l} felé; ${m} percen belül várható.`,
      thunderH: (l) => `Aktív zivatar ${l} felett`,
      windH: (l, s) => `Erős széllökések (${s} km/h) ${l} térségében`,
    },
    uk: {
      clearH: "Ясно та сухо протягом наступних 90 хвилин",
      clearD: (l) => `На радарі в радіусі 35 км навколо ${l} опадів та грозових фронтів не виявлено.`,
      cloudyH: "Хмарно та сухо протягом наступних 90 хвилин",
      rainH: (l, m) => `Дощ наближається до ${l} через ~${m} хв`,
      rainD: (l, m) => `Дощовий фронт рухається до ${l}, очікується через ${m} хв.`,
      thunderH: (l) => `Активна гроза над ${l}`,
      windH: (l, s) => `Сильні пориви вітру (${s} км/год) над ${l}`,
    },
    he: {
      clearH: "שמיים בהירים ומזג אוויר יבש ב-90 הדקות הקרובות",
      clearD: (l) => `לא זוהו משקעים או חזיתות סערה במכ״ם ברדיוס 35 ק״מ סביב ${l}.`,
      cloudyH: "מעונן ויבש ב-90 הדקות הקרובות",
      rainH: (l, m) => `גשם מתקרב אל ${l} בעוד כ-${m} דקות`,
      rainD: (l, m) => `חזית גשם נעה לעבר ${l} וצפויה בעוד ${m} דקות.`,
      thunderH: (l) => `סופת רעמים פעילה מעל ${l}`,
      windH: (l, s) => `משבי רוח חזקים (${s} קמ״ש) מעל ${l}`,
    },
    fa: {
      clearH: "آسمان صاف و هوای خشک برای ۹۰ دقیقه آینده",
      clearD: (l) => `در شعاع ۳۵ کیلومتری ${l} هیچ بارش یا جبهه طوفانی در رادار مشاهده نشده است.`,
      cloudyH: "ابری و خشک برای ۹۰ دقیقه آینده",
      rainH: (l, m) => `باران تا حدود ${m} دقیقه دیگر به ${l} می‌رسد`,
      rainD: (l, m) => `توده بارشی به سمت ${l} در حرکت است و تا ${m} دقیقه دیگر می‌رسد.`,
      thunderH: (l) => `رعدوبرق فعال در ${l}`,
      windH: (l, s) => `تندباد شدید (${s} کیلومتر بر ساعت) در ${l}`,
    },
    sw: {
      clearH: "Anga safi na hali kavu kwa dakika 90 zijazo",
      clearD: (l) => `Hakuna mvua au dhoruba iliyogunduliwa kwenye rada ndani ya km 35 za ${l}.`,
      cloudyH: "Mawingu na hali kavu kwa dakika 90 zijazo",
      rainH: (l, m) => `Mvua inakaribia ${l} ndani ya dakika ~${m}`,
      rainD: (l, m) => `Mawingu ya mvua yanaelekea ${l} ndani ya dakika ${m}.`,
      thunderH: (l) => `Ngurumo za radi juu ya ${l}`,
      windH: (l, s) => `Upepo mkali (${s} km/h) katika ${l}`,
    },
    af: {
      clearH: "Helder lug en droë weer vir die volgende 90 minute",
      clearD: (l) => `Geen neerslag of stormfronte op radar binne 35 km van ${l} opgespoor nie.`,
      cloudyH: "Bewolk en droog vir die volgende 90 minute",
      rainH: (l, m) => `Reën nader ${l} oor ~${m} minute`,
      rainD: (l, m) => `Reënfront beweeg na ${l}; aankoms binne ${m} minute.`,
      thunderH: (l) => `Aktiewe donderstorm oor ${l}`,
      windH: (l, s) => `Sterk rukwinde (${s} km/h) oor ${l}`,
    },
  };

  const g = genericMap[langCode];
  if (!g) return null;

  switch (alertKind) {
    case "thunder":
    case "incoming_thunder":
      return { headline: g.thunderH(loc), detail: g.rainD(loc, minStr) };
    case "rain":
    case "incoming_rain":
    case "snow":
    case "incoming_snow":
      return { headline: g.rainH(loc, minStr), detail: g.rainD(loc, minStr) };
    case "wind":
      return { headline: g.windH(loc, speedStr), detail: g.clearD(loc) };
    case "dry_cloudy":
      return { headline: g.cloudyH, detail: g.clearD(loc) };
    case "dry_clear":
    default:
      return { headline: g.clearH, detail: g.clearD(loc) };
  }
}
