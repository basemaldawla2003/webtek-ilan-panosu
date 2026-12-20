// form.js: başvuru formunu sayfayı yenilemeden işler.
const form = document.querySelector("#basvuru");
const ileti = document.querySelector("#basvuru-ileti");

// Bu olay, tarayıcının HTML doğrulaması başarılı olursa tetiklenir.
form.addEventListener("submit", (olay) => {
  olay.preventDefault();               // sayfa yenilenmesin
  ileti.textContent = "Başvurunuz alındı.";
  form.reset();                        // formu temizle
});
