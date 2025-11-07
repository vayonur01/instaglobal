const API_URL = "http://127.0.0.1:5000";

async function yorumGonder() {
  const kullanici = document.getElementById("kullanici").value.trim();
  const yorum = document.getElementById("yorumInput").value.trim();
  const mesajEl = document.getElementById("mesaj");
  mesajEl.textContent = "";

  if (!kullanici) { mesajEl.textContent = "Kullanıcı adı girin."; return; }
  if (!yorum) { mesajEl.textContent = "Yorum boş olamaz."; return; }

  document.getElementById("gonderBtn").disabled = true;

  try {
    const res = await fetch(`${API_URL}/yorum-ekle`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ kullanici, yorum })
    });

    const data = await res.json();
    if (!res.ok) {
      // Hata mesajını göster
      mesajEl.textContent = data.hata || "Bir hata oluştu.";
    } else {
      // Başarılı
      document.getElementById("kullanici").value = "";
      document.getElementById("yorumInput").value = "";
      mesajEl.style.color = "green";
      mesajEl.textContent = "Yorum kaydedildi.";
      setTimeout(()=>{ document.getElementById("mesaj").textContent = ""; document.getElementById("mesaj").style.color = "#bb0000"; }, 2500);
      yorumlariGetir();
    }
  } catch (e) {
    mesajEl.textContent = "Sunucuya bağlanırken hata.";
  } finally {
    document.getElementById("gonderBtn").disabled = false;
  }
}

function zamanFormatla(utcString){
  // sunucu UTC olarak gönderiyor; burada gösterimi kullanıcının lokaline çevirebiliriz
  // Eğer utcString "YYYY-MM-DD HH:MM:SS UTC" formatındaysa:
  try {
    const withoutUTC = utcString.replace(" UTC", "");
    const parts = withoutUTC.split(" ");
    const datePart = parts[0].split("-");
    const timePart = parts[1].split(":");
    const d = new Date(Date.UTC(+datePart[0], +datePart[1]-1, +datePart[2], +timePart[0], +timePart[1], +timePart[2]));
    return d.toLocaleString(); // tarayıcıya göre gösterim
  } catch(e){
    return utcString;
  }
}

async function yorumlariGetir(){
  const res = await fetch(`${API_URL}/yorumlar`);
  if (!res.ok) return;
  const data = await res.json();
  const container = document.getElementById("yorumlar");
  container.innerHTML = "";

  data.forEach(y => {
    const kart = document.createElement("div");
    kart.className = "yorum-card";

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    // avatar içinde kullanıcı adının ilk harfini göster
    avatar.textContent = (y.kullanici || "U").charAt(0).toUpperCase();

    const body = document.createElement("div");
    body.className = "yorum-body";
    const kullaniciEl = document.createElement("div");
    kullaniciEl.className = "kullanici";
    kullaniciEl.textContent = `${y.kullanici} :`;

    const yorumEl = document.createElement("div");
    yorumEl.className = "yorum-text";
    yorumEl.textContent = y.yorum;

    const tarihEl = document.createElement("div");
    tarihEl.className = "tarih";
    tarihEl.textContent = zamanFormatla(y.tarih || "");

    body.appendChild(kullaniciEl);
    body.appendChild(yorumEl);
    body.appendChild(tarihEl);

    kart.appendChild(avatar);
    kart.appendChild(body);

    container.appendChild(kart);
  });
}

// sayfa yüklendiğinde
yorumlariGetir();
setInterval(yorumlariGetir, 60 * 1000); // 1 dakikada bir yenile (opsiyonel)
