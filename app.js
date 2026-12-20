// app.js: ilanlar.json dosyasını okur ve ilanları kart olarak sayfaya basar.
import { ilanlariGetir } from "./veri.js";

const ADRES = "ilanlar.json";
const ANAHTAR = "basvuracaklarim";
const $ = (secici) => document.querySelector(secici);
const ALAN_ADI = { "on-yuz": "Ön yüz", "arka-uc": "Arka uç", veri: "Veri", sistem: "Sistem" };

let ilanlar = [];
let liste = oku();   // başvuracağım ilanların id dizisi, örn. [2, 7]

// localStorage'dan diziyi okur; bozuksa ya da yoksa boş dizi verir.
function oku() {
  try {
    const d = JSON.parse(localStorage.getItem(ANAHTAR));
    return Array.isArray(d) ? d : [];
  } catch {
    return [];
  }
}
function kaydet() {
  localStorage.setItem(ANAHTAR, JSON.stringify(liste));
}

function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

function kart(ilan) {
  const li = document.createElement("li");
  li.className = "kart";
  li.dataset.id = ilan.id;
  li.dataset.tur = ilan.tur;               // CSS bu değere göre renklendirir

  const rozet = document.createElement("span");
  rozet.className = "rozet";
  rozet.textContent = ilan.tur === "staj" ? "Staj" : "İş";

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.className = "firma";
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.className = "bilgi";
  bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = "basvur";
  dugme.dataset.id = ilan.id;
  const secili = liste.includes(ilan.id);
  dugme.classList.toggle("secili", secili);
  dugme.textContent = secili ? "Listemden çıkar" : "Listeme ekle";

  li.append(rozet, baslik, firma, bilgi, aciklama, dugme);
  return li;
}

function ciz(liste2) {
  $("#ilanlar").replaceChildren(...liste2.map(kart));
  $("#liste-sayisi").textContent = `Başvuracaklarım: ${liste.length}`;
  if (liste2.length === 0) durum("bos", "Gösterilecek ilan yok.");
  else durum("veri", `${liste2.length} ilan`);
}

// Alan ve arama birlikte çalışır.
function suz() {
  const alan = $("#alan").value;
  const aranan = $("#arama").value.trim().toLocaleLowerCase("tr");
  return ilanlar.filter((i) =>
    (alan === "" || i.alan === alan) &&
    (aranan === "" || `${i.pozisyon} ${i.firma}`.toLocaleLowerCase("tr").includes(aranan))
  );
}

async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor…");
  try {
    ilanlar = await ilanlariGetir(ADRES);
    ciz(suz());
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}

$("#alan").addEventListener("change", () => ciz(suz()));
$("#arama").addEventListener("input", () => ciz(suz()));

// Olay delegasyonu: tek dinleyici, bütün .basvur düğmeleri için.
$("#ilanlar").addEventListener("click", (olay) => {
  const dugme = olay.target.closest(".basvur");
  if (!dugme) return;
  const id = Number(dugme.dataset.id);   // dataset metindir, sayıya çeviriyoruz
  liste = liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id];
  kaydet();
  ciz(suz());
});

baslat();
