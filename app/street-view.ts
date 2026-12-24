// 店家街景於 2026-12-21 依地址開啟 Google 地圖右下角的街景縮圖核對。
type Panorama = { pano: string; heading: string; shareUrl?: string };

const panoramas = new Map<string, Panorama>([
  ["106臺北市大安區車層里仁愛路四段345巷15弄10號1樓", { pano: "0UchM7PhpwQsl-HdCEjY1A", heading: "173.06" }],
  ["106臺北市大安區車層里延吉街160巷5之3號", { pano: "UQSdMrpBffBsAZim2wtGdQ", heading: "184.34" }],
  ["106臺北市大安區義村里忠孝東路三段248巷11號", { pano: "IbQHwCRqxiuWySYS8g6F1w", heading: "96.58" }],
  ["106臺北市大安區正聲里光復南路308巷42號", { pano: "o8ecmOqOH5Cqm0yErQJpKQ", heading: "321.03" }],
  ["106臺北市大安區敦化南路一段187巷37號B1", { pano: "qKYbjaBnT9S81qytfuXsAQ", heading: "350.61" }],
  ["106臺北市大安區義村里忠孝東路三段248巷11-1號1樓", { pano: "5I3K441PCw3HFVKazkUmcg", heading: "75.83" }],
  ["106臺北市大安區建安里忠孝東路四段223巷71弄6號1樓", { pano: "yWKnEsNx_szqrwarFro_6g", heading: "65.48" }],
  ["106臺北市大安區河堤里金門街25-1號", { pano: "N9gTs048nEEo9iNn-4rSzQ", heading: "126.88" }],
  ["106臺北市大安區仁愛里大安路一段90號", { pano: "9v8tnwGDrimiO22pPF7rGg", heading: "274.3" }],
  ["106臺北市大安區文昌街295號1樓", { pano: "kZ9ajbfNNBNdxF2cxUByIQ", heading: "279.48" }],
  ["106臺北市大安區義安里文昌街66號", { pano: "E9zC5jYBtGZRizit3EUQrA", heading: "217.34" }],
  // 青峰狗活動區使用指定的園內全景與視角。
  ["106臺北市大安區辛亥路三段284巷", {
    pano: "CIABIhBKh2UOZ8dKIsZ00EvcM8sV", heading: "351.27",
    shareUrl: "https://www.google.com/maps/@25.0157799,121.5516267,3a,75y,351.27h,87.54t/data=!3m4!1e1!3m2!1sCIABIhBKh2UOZ8dKIsZ00EvcM8sV!2e10",
  }],
  ["106臺北市大安區永康里金華街183巷8號", { pano: "0GpaLfixXagS_gthrmr8Vw", heading: "320.76" }],
  ["106臺北市大安區龍安里金華街164巷5號", { pano: "3xXASCLHuTIf1XZ3tU53XQ", heading: "102.41" }],
  ["106臺北市大安區古莊里師大路24號", { pano: "Tn7k8JpGb3r2NOwuhppd-w", heading: "259.21" }],
  ["臺北市大安區師大路177號", { pano: "3NkSdo1Mo2B_3f56Ney7dw", heading: "200.24" }],
  ["106臺北市大安區龍泉里泰順街2巷42號", { pano: "KBS1lGQFzOg8_3_zUh3w-Q", heading: "171.85" }],
  ["106臺北市大安區潮州街154號", { pano: "EbsTtFtZwvZnRFcf0Ip5oA", heading: "189.2" }],
  ["106臺北市大安區錦華里和平東路一段87-1號", { pano: "noKTT9-WTk_N2MY6ZYGjPA", heading: "94.46" }],
  ["106臺北市大安區福住里永康街41巷26號", { pano: "vhTXsOTg7VNy-hkc1ChePA", heading: "177.99" }],
  ["106臺北市大安區誠安里安東街35巷31號1樓", { pano: "j10kGU-LGNJX7zNRFoVW5w", heading: "319.59" }],
  // 這張使用者拍攝的全景以編號單獨開啟時會黑屏，使用同一張全景的 Google 分享連結。
  ["臺北市大安區新生南路二段1號", {
    pano: "CIHM0ogKEICAgIDcxY_qUQ", heading: "318.59",
    shareUrl: "https://maps.app.goo.gl/NXyTGNvQTUEWLFj48",
  }],
]);

export function streetViewUrl(address?: string) {
  const panorama = address && panoramas.get(address);
  if (!panorama) return null;
  if (panorama.shareUrl) return panorama.shareUrl;
  const params = new URLSearchParams({
    api: "1",
    map_action: "pano",
    pano: panorama.pano,
    heading: panorama.heading,
    pitch: "0",
    fov: "75",
  });
  return "https://www.google.com/maps/@?" + params;
}
