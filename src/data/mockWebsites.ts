import { FavoriteItem, SampleSite, SunBrowserSettings } from '../types/browser';

export const DEFAULT_FAVORITES: FavoriteItem[] = [
  {
    id: 'fav-youtube',
    title: 'YouTube',
    subtitle: 'วิดีโอและสตรีมมิ่ง',
    url: 'https://m.youtube.com/watch?v=sun-browser-drive',
    monogram: 'YT',
    accentHex: '#EF4444',
    pinnedToPhone: true,
    pinnedToCar: true,
    isQuick: true,
  },
  {
    id: 'fav-tiktok',
    title: 'TikTok',
    subtitle: 'วิดีโอสั้นยอดนิยม',
    url: 'https://www.tiktok.com',
    monogram: 'TT',
    accentHex: '#F59E0B',
    pinnedToPhone: true,
    pinnedToCar: true,
    isQuick: true,
  },
];

export const SAMPLE_SITES: Record<string, SampleSite> = {
  'https://m.youtube.com/watch?v=sun-browser-drive': {
    domain: 'm.youtube.com',
    url: 'https://m.youtube.com/watch?v=sun-browser-drive',
    title: 'Night Drive Lo-Fi & Thailand Highway Scenic 4K — เล่นต่อเนื่องไร้โฆษณา',
    category: 'วิดีโอสตรีมมิ่ง',
    publishedAt: 'สตรีมสด · 2026',
    readMinutes: 12,
    originalKb: 18400,
    balancedKb: 4200,
    ultraTextKb: 680,
    adsCount: 6,
    trackersCount: 14,
    adBannerText: 'โฆษณาก่อนเริ่มคลิป 15 วินาที (Skip Ad in 5s) + แบนเนอร์แนะนำสินค้าด้านล่าง',
    adSponsorName: 'YouTube Pre-Roll Ad',
    summaryForAudio:
      'กำลังเล่นวิดีโอ Night Drive Lo-Fi และภาพวิวทางหลวง ผ่าน Sun Browser พร้อมระบบบล็อกโฆษณาคั่นวิดีโอและปรับความละเอียดอัตโนมัติตามโหมดประหยัดโควต้า',
    isVideoPortal: true,
    channelName: 'DriveSound Studio',
    videoDuration: '14:28',
    blocks: [
      {
        heading: 'การควบคุมคุณภาพสตรีมตามโหมดประหยัดโควต้า',
        body: 'โหมดปกติเล่นสูงสุด 1080p · โหมดสมดุลลดความละเอียดเป็น 360p เพื่อประหยัดเน็ต 75% · โหมดข้อความล้วนสลับเป็น Audio Stream เสียงอย่างเดียวบนบราวเซอร์',
      },
      {
        heading: 'ระบบบล็อกโฆษณาวิดีโอในตัว',
        body: 'Sun Shield ตัดคำขอโหลดสคริปต์โฆษณา Pre-roll และ Overlay Banner ของ YouTube ออกก่อนเริ่มเล่น ทำให้เปิดคลิปได้ทันทีไม่สะดุด',
      },
    ],
  },
  'https://www.tiktok.com': {
    domain: 'www.tiktok.com',
    url: 'https://www.tiktok.com',
    title: 'TikTok For You — คลิปสั้นโหลดไวพร้อมบล็อกโฆษณาคั่น',
    category: 'วิดีโอสั้น',
    publishedAt: 'ฟีดสด · 2026',
    readMinutes: 5,
    originalKb: 14200,
    balancedKb: 3100,
    ultraTextKb: 490,
    adsCount: 8,
    trackersCount: 16,
    adBannerText: 'โฆษณาโปรโมตสินค้าแทรกระหว่างคลิป (Sponsored Video Card)',
    adSponsorName: 'TikTok In-Feed Ad',
    summaryForAudio:
      'กำลังเปิดฟีดวิดีโอสั้น TikTok ผ่าน Sun Browser พร้อมตัดคลิปโฆษณาคั่นและตัวติดตามเบื้องหลังออกทั้งหมด',
    isVideoPortal: true,
    channelName: '@thai.drive.clips',
    videoDuration: '00:58',
    blocks: [
      {
        heading: 'ระบบบล็อกโฆษณา In-Feed บน TikTok Web',
        body: 'Sun Shield ตรวจจับและข้ามการ์ดวิดีโอ Sponsored รวมถึงสคริปต์วิเคราะห์พฤติกรรม ช่วยลดปริมาณดาต้าที่สูญเปล่าได้มากกว่า 70%',
      },
      {
        heading: 'โหมดประหยัดโควต้าสำหรับคลิปสั้น',
        body: 'ในโหมดสมดุลระบบจะจำกัดความละเอียดวิดีโอไม่ให้พรีโหลดคลิปถัดไปล่วงหน้าเกินจำเป็น ทำให้ประหยัดโควต้าอินเทอร์เน็ตมือถืออย่างต่อเนื่อง',
      },
    ],
  },
  'https://techdaily.th/android-auto-updates': {
    domain: 'techdaily.th',
    url: 'https://techdaily.th/android-auto-updates',
    title: 'สรุปแนวทางปรับปรุง Android Auto สำหรับแอปใช้งานส่วนตัวและระบบประหยัดเน็ต',
    category: 'เทคโนโลยีรถยนต์',
    publishedAt: '11 ธ.ค. 2026',
    readMinutes: 3,
    originalKb: 2480,
    balancedKb: 420,
    ultraTextKb: 38,
    adsCount: 14,
    trackersCount: 9,
    adBannerText: 'โปรโมชันพิเศษ สมัครเน็ตบ้านความเร็วสูง 1Gbps วันนี้ลด 50% คลิกเลย!',
    adSponsorName: 'AdNetworkBanner · Sponsored',
    summaryForAudio:
      'สรุปข่าวเทคโนโลยีรถยนต์ วันนี้ Google ขยายการรองรับระบบจอดรถและตัวอ่านข้อความเสียงบน Android Auto เพื่อลดการละสายตาขณะขับขี่ พร้อมเทคนิคการดักจับทราฟฟิกผ่าน WebView เพื่อประหยัดโควต้าอินเทอร์เน็ตมือถือได้สูงสุดถึง 85 เปอร์เซ็นต์',
    blocks: [
      {
        heading: 'ระบบจัดการทราฟฟิกบน Android WebView',
        body: 'บราวเซอร์ส่วนตัวที่พัฒนาด้วย Kotlin สามารถใช้เมธอด shouldInterceptRequest เพื่อตรวจสอบโดเมนโฆษณาและไฟล์มีเดียขนาดใหญ่ได้ก่อนที่ตัวเครื่องจะเริ่มดาวน์โหลด ทำให้ลดปริมาณการใช้โควต้าอินเทอร์เน็ตมือถือลงได้มากในพื้นที่ที่สัญญาณไม่เสถียร',
        imageLabel: 'แผนภาพการกรองคำขอเครือข่ายและตัดโฆษณา',
        imageSavedKb: 640,
      },
      {
        heading: 'การใช้งานร่วมกับ Android Auto Developer Mode',
        body: 'สำหรับการติดตั้งแอปใช้งานส่วนตัวบนหน้าจอรถยนต์ Android Auto ผู้ใช้สามารถเปิดโหมดนักพัฒนา (Unknown Sources) และเชื่อมหน้าจอลัด Favorite เข้ากับ CarAppService เพื่อเข้าถึงข้อมูลสำคัญขณะจอดรถหรือฟังสรุปข่าวด้วยเสียงระหว่างเดินทาง',
        imageLabel: 'ตัวอย่างหน้าจอ CarAppService บนเครื่องเสียงรถยนต์',
        imageSavedKb: 520,
      },
    ],
  },
  'https://th.wikipedia.org/wiki/Android_Auto': {
    domain: 'th.wikipedia.org',
    url: 'https://th.wikipedia.org/wiki/Android_Auto',
    title: 'Android Auto — โครงสร้างการทำงานและการเชื่อมต่อสมาร์ทโฟนสู่จอรถ',
    category: 'สารานุกรม',
    publishedAt: 'อัปเดตล่าสุด 2026',
    readMinutes: 4,
    originalKb: 1620,
    balancedKb: 310,
    ultraTextKb: 29,
    adsCount: 4,
    trackersCount: 3,
    adBannerText: 'สนับสนุนแคมเปญอุปกรณ์เสริมติดรถยนต์ลดราคาพิเศษเฉพาะสัปดาห์นี้',
    adSponsorName: 'PartnerAd · Display',
    summaryForAudio:
      'แอนดรอยด์ออโต้ เป็นระบบมาตรฐานที่พัฒนาโดยกูเกิล เพื่อฉายภาพอินเทอร์เฟซจากสมาร์ทโฟนแอนดรอยด์ขึ้นสู่หน้าจอแสดงผลภายในรถยนต์ โดยแบ่งการทำงานเป็นโหมดขณะขับขี่และโหมดขณะรถจอดสนิท',
    blocks: [
      {
        heading: 'หลักการฉายภาพ (Phone Projection)',
        body: 'ต่างจาก Android Automotive OS ที่ติดตั้งระบบปฏิบัติการไว้ในตัวรถโดยตรง Android Auto จะประมวลผลทุกอย่างบนสมาร์ทโฟนของผู้ใช้ แล้วส่งภาพและเสียงผ่านสาย USB หรือ Wi-Fi Direct ไปยังหน้าปัดรถยนต์',
        imageLabel: 'โครงสร้างการเชื่อมต่อ USB และ Wireless Projection',
        imageSavedKb: 410,
      },
      {
        heading: 'การควบคุมความปลอดภัยขณะขับขี่',
        body: 'ระบบจะรับสัญญาณสถานะเกียร์ (Gear Park vs Drive) จากตัวรถเพื่อจำกัดการแสดงผลหน้าเว็บและข้อความยาวๆ โดยอัตโนมัติ และอนุญาตให้ใช้การสั่งงานด้วยเสียงหรือรายการลัดขนาดใหญ่แทน',
      },
    ],
  },
  'https://weather.th/bangkok-radar': {
    domain: 'weather.th',
    url: 'https://weather.th/bangkok-radar',
    title: 'เรดาร์ตรวจกลุ่มฝนกรุงเทพฯ และปริมณฑล — อัปเดตรายชั่วโมง',
    category: 'สภาพอากาศ',
    publishedAt: 'วันนี้ · 08:00 น.',
    readMinutes: 2,
    originalKb: 3150,
    balancedKb: 490,
    ultraTextKb: 24,
    adsCount: 19,
    trackersCount: 12,
    adBannerText: 'ประกันภัยรถยนต์ชั้น 1 ผ่อน 0% นาน 10 เดือน เช็กเบี้ยฟรีใน 30 วินาที',
    adSponsorName: 'AutoInsure Ads',
    summaryForAudio:
      'พยากรณ์อากาศพื้นที่กรุงเทพมหานครและปริมณฑล ช่วงเช้าท้องฟ้าโปร่ง อุณหภูมิ 29 องศาเซลเซียส ช่วงบ่ายมีโอกาสเกิดฝนฟ้าคะนองร้อยละ 40 บริเวณฝั่งธนบุรีและสมุทรปราการ',
    blocks: [
      {
        heading: 'สรุปสภาพอากาศรายเขต',
        body: 'พื้นที่กรุงเทพฯ ชั้นใน มีเมฆบางส่วน ทัศนวิสัยการขับขี่ดีเยี่ยม 10 กิโลเมตร ความเร็วลมตะวันออกเฉียงใต้ 12 กม./ชม. แนะนำให้ตรวจสอบกลุ่มฝนช่วงเวลา 15:00 - 18:00 น. ก่อนออกเดินทาง',
        imageLabel: 'แผนที่เรดาร์ตรวจอากาศความละเอียดสูง',
        imageSavedKb: 1420,
      },
    ],
  },
  'https://traffic.th/expressway-live': {
    domain: 'traffic.th',
    url: 'https://traffic.th/expressway-live',
    title: 'รายงานสภาพจราจรทางด่วนและถนนสายหลัก — แบบประหยัดดาต้า',
    category: 'จราจร',
    publishedAt: 'รายงานสด · 08:05 น.',
    readMinutes: 2,
    originalKb: 2890,
    balancedKb: 380,
    ultraTextKb: 21,
    adsCount: 16,
    trackersCount: 11,
    adBannerText: 'กล้องติดรถยนต์ 4K รุ่นใหม่ล่าสุด ส่งฟรีทั่วไทย เก็บโค้ดส่วนลดเลย',
    adSponsorName: 'MallPromo Network',
    summaryForAudio:
      'รายงานสภาพจราจร ทางพิเศษศรีรัชขาเข้าช่วงประชาชื่นเคลื่อนตัวได้ช้าสลับหยุดนิ่ง ส่วนทางด่วนฉลองรัชมุ่งหน้าพระราม 9 คล่องตัวดีตลอดเส้นทาง',
    blocks: [
      {
        heading: 'จุดชะลอตัวสำคัญเช้านี้',
        body: '1. ทางพิเศษศรีรัช มุ่งหน้าพญาไท ท้ายแถวสะสม 2 กม. | 2. ถนนวิภาวดีรังสิต ขาเข้า ช่วงห้าแยกลาดพร้าว เคลื่อนตัวได้ 25 กม./ชม. | 3. ทางพิเศษเฉลิมมหานคร มุ่งหน้าบางนา คล่องตัว',
        imageLabel: 'ภาพกล้องวงจรปิดจราจรแยกหลัก (4 ภาพ)',
        imageSavedKb: 1180,
      },
    ],
  },
  'https://briefnews.th/morning-digest': {
    domain: 'briefnews.th',
    url: 'https://briefnews.th/morning-digest',
    title: 'สรุป 5 ข่าวสำคัญประจำเช้าวันนี้ — เวอร์ชันข้อความเบาพิเศษ',
    category: 'ข่าวสั้น',
    publishedAt: '11 ธ.ค. 2026',
    readMinutes: 3,
    originalKb: 1940,
    balancedKb: 270,
    ultraTextKb: 18,
    adsCount: 11,
    trackersCount: 8,
    adBannerText: 'เปิดบัญชีเงินฝากดิจิทัลดอกเบี้ยสูง คลิกดูเงื่อนไขโปรโมชัน',
    adSponsorName: 'FinAd Exchange',
    summaryForAudio:
      'สรุปข่าวสำคัญเช้าวันนี้ ตลาดเทคโนโลยีมือถือเน้นฟีเจอร์ประหยัดพลังงานและลดการใช้ข้อมูลเบื้องหลัง ขณะที่ยอดผู้ใช้รถยนต์ไฟฟ้าในเขตเมืองเพิ่มขึ้นต่อเนื่อง พร้อมจุดชาร์จด่วนใหม่ตามแนวทางด่วน',
    blocks: [
      {
        heading: '1. เทรนด์แอปบราวเซอร์เบาพิเศษกำลังกลับมา',
        body: 'ผู้ใช้สมาร์ทโฟนจำนวนมากหันมาใช้บราวเซอร์ที่มีระบบบล็อกโฆษณาและโหมดตัดรูปภาพในตัว เพื่อลดค่าบริการอินเทอร์เน็ตและเพิ่มความเร็วในการโหลดหน้าเว็บบนเครือข่าย 4G/5G',
      },
      {
        heading: '2. โครงข่ายสถานีชาร์จรถไฟฟ้าขยายตัว',
        body: 'มีการเพิ่มหัวชาร์จ DC Fast Charge ตามศูนย์การค้าและจุดพักรถริมทางด่วน ทำให้การวางแผนเส้นทางผ่านเว็บเบราว์เซอร์ขณะจอดพักสะดวกขึ้นกว่าเดิม',
        imageLabel: 'กราฟิกแสดงจุดชาร์จ EV ที่เปิดให้บริการใหม่',
        imageSavedKb: 590,
      },
    ],
  },
};

export const DEFAULT_SETTINGS: SunBrowserSettings = {
  adBlockEnabled: true,
  quotaTier: 'balanced',
  blockImages: false,
  javascriptEnabled: true,
  readerMode: false,
  desktopUserAgent: false,
  carGear: 'driving',
  autoReadOnDrive: false,
  bypassDrivingLock: true,
};

export function resolveSampleSite(url: string): SampleSite {
  if (SAMPLE_SITES[url]) {
    return SAMPLE_SITES[url];
  }

  let domain = url.replace(/^https?:\/\//i, '').split('/')[0] || 'custom-site.com';
  return {
    domain,
    url,
    title: `หน้าเว็บที่เปิดผ่าน Sun Browser (${domain})`,
    category: 'เว็บไซต์ทั่วไป',
    publishedAt: 'โหลดสดผ่านตัวกรอง',
    readMinutes: 3,
    originalKb: 2150,
    balancedKb: 360,
    ultraTextKb: 26,
    adsCount: 12,
    trackersCount: 7,
    adBannerText: `โฆษณาแบนเนอร์และสคริปต์ติดตามจากเครือข่ายภายนอกบน ${domain}`,
    adSponsorName: 'External Ad Server',
    summaryForAudio: `กำลังเปิดเนื้อหาจาก ${domain} ผ่าน Sun Browser ในโหมดประหยัดโควต้าและบล็อกโฆษณาอัตโนมัติ`,
    blocks: [
      {
        heading: `เนื้อหาหลักจาก ${domain}`,
        body: 'ตัวอย่างหน้าเว็บที่จำลองการทำงานของตัวกรอง Sun Browser เมื่อเปิดโหมดบล็อกโฆษณา แบนเนอร์และตัวติดตามจะถูกตัดออกทันที และเมื่อเลือกโหมดประหยัดโควต้า Ultra Text ระบบจะตัดภาพประกอบและสไตล์ชีตหนักๆ เพื่อลดการใช้เน็ตให้น้อยที่สุด',
        imageLabel: `ภาพประกอบหน้าแรกของ ${domain}`,
        imageSavedKb: 780,
      },
    ],
  };
}
