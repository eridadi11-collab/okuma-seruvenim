import {validatePackage} from './validator.js';
// Exact activity digest prevents changing custom packages or replacing unrelated content.
// Only the known original expansion is eligible; the optional package is never installed here.
export const EXPANSION_REVISION = {
  "packageId": "os-expansion-001",
  "sourceDigest": "e795e4ddfe1844b9ce36c348e7ffec8c64ce8c4cc8660968dc953374bfe983a5",
  "description": "100 özgün adım; v0.3.1 içerik kalite revizyonu. Editoryal inceleme yapıldı, uzman incelemesi bekliyor.",
  "qualityReview": {
    "linguisticReview": "editorial-draft",
    "pedagogicalReview": "pending",
    "editorialReview": "2026-12-11: Sözcük, hece, ek, soru, seçenek ve cevap denetimi; hayalî biçimler ses uyumu yönünden düzenlendi. Tam sözlük taraması ve bağımsız uzman incelemesi tamamlanmadı.",
    "references": [
      "https://yazim.tdk.gov.tr/content",
      "https://tdk.gov.tr/icerik/yazim-kurallari/hece-yapisi-ve-satir-sonunda-kelimelerin-bolunmesi/",
      "https://yazim.tdk.gov.tr/content/02-sesler-ve-ses-uyumlari.html",
      "https://sozluk.gov.tr/kelime/met",
      "https://tymm.meb.gov.tr/ogretim-programlari/ilkokul-turkce-dersi/3"
    ]
  },
  "changes": [
    {
      "before": {
        "id": "exp01-031",
        "module": "nonword",
        "type": "choice",
        "difficulty": 1,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "müv",
        "options": [
          "müv",
          "müf",
          "muv"
        ],
        "answer": 0,
        "feedback": "Anlamlı bir sözcük uydurmadan bütün harfleri sırayla oku: müv.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      },
      "after": {
        "id": "exp01-031",
        "module": "nonword",
        "type": "choice",
        "difficulty": 1,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "müv",
        "options": [
          "müv",
          "müf",
          "müp"
        ],
        "answer": 0,
        "feedback": "Bu hayalî sözcüğü başka bir sözcüğe dönüştürmeden harflerini sırayla okuyalım: müv.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-032",
        "module": "nonword",
        "type": "choice",
        "difficulty": 1,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "zöp",
        "options": [
          "zop",
          "zöp",
          "zöb"
        ],
        "answer": 1,
        "feedback": "Anlamlı bir sözcük uydurmadan bütün harfleri sırayla oku: zöp.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      },
      "after": {
        "id": "exp01-032",
        "module": "nonword",
        "type": "choice",
        "difficulty": 1,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "zöp",
        "options": [
          "zöf",
          "zöp",
          "zöt"
        ],
        "answer": 1,
        "feedback": "Bu hayalî sözcüğü başka bir sözcüğe dönüştürmeden harflerini sırayla okuyalım: zöp.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-033",
        "module": "nonword",
        "type": "choice",
        "difficulty": 2,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "növek",
        "options": [
          "növet",
          "nömek",
          "növek"
        ],
        "answer": 2,
        "feedback": "Anlamlı bir sözcük uydurmadan bütün harfleri sırayla oku: növek.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      },
      "after": {
        "id": "exp01-033",
        "module": "nonword",
        "type": "choice",
        "difficulty": 2,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "növek",
        "options": [
          "növet",
          "növep",
          "növek"
        ],
        "answer": 2,
        "feedback": "Bu hayalî sözcüğü başka bir sözcüğe dönüştürmeden harflerini sırayla okuyalım: növek.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-034",
        "module": "nonword",
        "type": "choice",
        "difficulty": 2,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "mivok",
        "options": [
          "mivok",
          "mivop",
          "mivak"
        ],
        "answer": 0,
        "feedback": "Anlamlı bir sözcük uydurmadan bütün harfleri sırayla oku: mivok.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      },
      "after": {
        "id": "exp01-034",
        "module": "nonword",
        "type": "choice",
        "difficulty": 2,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "mivip",
        "options": [
          "mivip",
          "mivik",
          "mivit"
        ],
        "answer": 0,
        "feedback": "Bu hayalî sözcüğü başka bir sözcüğe dönüştürmeden harflerini sırayla okuyalım: mivip.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-035",
        "module": "nonword",
        "type": "choice",
        "difficulty": 3,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "züpina",
        "options": [
          "züpına",
          "züpina",
          "züpima"
        ],
        "answer": 1,
        "feedback": "Anlamlı bir sözcük uydurmadan bütün harfleri sırayla oku: züpina.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      },
      "after": {
        "id": "exp01-035",
        "module": "nonword",
        "type": "choice",
        "difficulty": 3,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "züpüne",
        "options": [
          "züpüme",
          "züpüne",
          "züpüfe"
        ],
        "answer": 1,
        "feedback": "Bu hayalî sözcüğü başka bir sözcüğe dönüştürmeden harflerini sırayla okuyalım: züpüne.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-036",
        "module": "nonword",
        "type": "choice",
        "difficulty": 3,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "nöreka",
        "options": [
          "nöleka",
          "nöreku",
          "nöreka"
        ],
        "answer": 2,
        "feedback": "Anlamlı bir sözcük uydurmadan bütün harfleri sırayla oku: nöreka.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      },
      "after": {
        "id": "exp01-036",
        "module": "nonword",
        "type": "choice",
        "difficulty": 3,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "nöreke",
        "options": [
          "nöleke",
          "nörete",
          "nöreke"
        ],
        "answer": 2,
        "feedback": "Bu hayalî sözcüğü başka bir sözcüğe dönüştürmeden harflerini sırayla okuyalım: nöreke.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-037",
        "module": "nonword",
        "type": "choice",
        "difficulty": 4,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "vemülik",
        "options": [
          "vemülik",
          "venülik",
          "vemülek"
        ],
        "answer": 0,
        "feedback": "Anlamlı bir sözcük uydurmadan bütün harfleri sırayla oku: vemülik.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      },
      "after": {
        "id": "exp01-037",
        "module": "nonword",
        "type": "choice",
        "difficulty": 4,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "vemelik",
        "options": [
          "vemelik",
          "venelik",
          "vemelit"
        ],
        "answer": 0,
        "feedback": "Bu hayalî sözcüğü başka bir sözcüğe dönüştürmeden harflerini sırayla okuyalım: vemelik.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-039",
        "module": "nonword",
        "type": "choice",
        "difficulty": 5,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "nüvelora",
        "options": [
          "nüveloraş",
          "nüverola",
          "nüvelora"
        ],
        "answer": 2,
        "feedback": "Anlamlı bir sözcük uydurmadan bütün harfleri sırayla oku: nüvelora.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      },
      "after": {
        "id": "exp01-039",
        "module": "nonword",
        "type": "choice",
        "difficulty": 5,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "nüvelepe",
        "options": [
          "nüvelete",
          "nüverele",
          "nüvelepe"
        ],
        "answer": 2,
        "feedback": "Bu hayalî sözcüğü başka bir sözcüğe dönüştürmeden harflerini sırayla okuyalım: nüvelepe.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-040",
        "module": "nonword",
        "type": "choice",
        "difficulty": 5,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "zömepina",
        "options": [
          "zömepina",
          "zömepına",
          "zömenipa"
        ],
        "answer": 0,
        "feedback": "Anlamlı bir sözcük uydurmadan bütün harfleri sırayla oku: zömepina.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      },
      "after": {
        "id": "exp01-040",
        "module": "nonword",
        "type": "choice",
        "difficulty": 5,
        "prompt": "Hayalî sözcüğün aynısını bul. Yazıldığı gibi sesli oku.",
        "stimulus": "zömepine",
        "options": [
          "zömepine",
          "zömepime",
          "zömenipe"
        ],
        "answer": 0,
        "feedback": "Bu hayalî sözcüğü başka bir sözcüğe dönüştürmeden harflerini sırayla okuyalım: zömepine.",
        "skillTags": [
          "hayalî-sözcük",
          "ses-harf-eşleme",
          "tahmin-etmeden-okuma"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-052",
        "module": "sentence",
        "type": "choice",
        "difficulty": 1,
        "prompt": "Aras’ın atkısı hangi renk?",
        "stimulus": "Aras kırmızı atkısını taktı.",
        "options": [
          "Kırmızı",
          "Mavi",
          "Yeşil"
        ],
        "answer": 0,
        "feedback": "Cümlede atkının rengi kırmızı olarak belirtiliyor.",
        "skillTags": [
          "renk"
        ]
      },
      "after": {
        "id": "exp01-052",
        "module": "sentence",
        "type": "choice",
        "difficulty": 1,
        "prompt": "Aras’ın atkısı ne renk?",
        "stimulus": "Aras kırmızı atkısını taktı.",
        "options": [
          "Kırmızı",
          "Mavi",
          "Yeşil"
        ],
        "answer": 0,
        "feedback": "Cümlede atkının rengi kırmızı olarak belirtiliyor.",
        "skillTags": [
          "renk"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-058",
        "module": "sentence",
        "type": "choice",
        "difficulty": 3,
        "prompt": "Silgiyi kim aldı?",
        "stimulus": "Ekin, Eda’ya silgisini verdi.",
        "options": [
          "Eda",
          "Ekin",
          "Öğretmen"
        ],
        "answer": 0,
        "feedback": "Ekin veren, Eda alan kişidir.",
        "skillTags": [
          "kişi",
          "ek-farkı"
        ]
      },
      "after": {
        "id": "exp01-058",
        "module": "sentence",
        "type": "choice",
        "difficulty": 3,
        "prompt": "Ekin silgisini kime verdi?",
        "stimulus": "Ekin, Eda’ya silgisini verdi.",
        "options": [
          "Eda’ya",
          "Ekin’e",
          "Öğretmenine"
        ],
        "answer": 0,
        "feedback": "Ekin veriyor, Eda ise silgiyi alıyor.",
        "skillTags": [
          "kişi",
          "ek-farkı"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-087",
        "module": "story",
        "type": "choice",
        "difficulty": 4,
        "prompt": "Cansu hangi resmi teslim etti?",
        "stimulus": "Cansu resim yarışmasına iki çalışma götürdü. Birinde orman, diğerinde deniz resmi vardı. Öğretmeni yalnız bir resim teslim edebileceğini söyleyince Cansu deniz resmini seçti. Orman resmini evine götürdü.",
        "options": [
          "Orman resmi",
          "İki resmi de",
          "Deniz resmi"
        ],
        "answer": 2,
        "feedback": "Yalnız bir resim teslim etti ve deniz resmini seçti.",
        "skillTags": [
          "ayrıntı",
          "karşılaştırma"
        ]
      },
      "after": {
        "id": "exp01-087",
        "module": "story",
        "type": "choice",
        "difficulty": 4,
        "prompt": "Cansu hangi resmi seçti?",
        "stimulus": "Cansu resim yarışmasına iki çalışma götürdü. Birinde orman, diğerinde deniz resmi vardı. Öğretmeni yalnız bir resim teslim edebileceğini söyleyince Cansu deniz resmini seçti. Orman resmini evine götürdü.",
        "options": [
          "Orman resmi",
          "İki resmi de",
          "Deniz resmi"
        ],
        "answer": 2,
        "feedback": "Cansu deniz resmini seçti; orman resmini eve götürdü.",
        "skillTags": [
          "ayrıntı",
          "karşılaştırma"
        ]
      }
    },
    {
      "before": {
        "id": "exp01-090",
        "module": "story",
        "type": "choice",
        "difficulty": 5,
        "prompt": "Ozan’ın ilerlemesine ne katkı sağladı?",
        "stimulus": "Ozan ip atlama oyununa katılmak istedi ama ilk denemede ip ayağına takıldı. Arkadaşları biraz daha yavaş denemesini önerdi. Ozan hareketleri sırayla tekrar etti. Bir süre sonra ipi birkaç kez atlayabildi.",
        "options": [
          "Oyunu hemen bırakması",
          "İpi arkadaşına vermesi",
          "Yavaşça ve sırayla alıştırma yapması"
        ],
        "answer": 2,
        "feedback": "Arkadaşlarının önerisiyle hareketleri tekrar etmesi ilerlemesine yardımcı oldu.",
        "skillTags": [
          "ana-düşünce",
          "çıkarım"
        ]
      },
      "after": {
        "id": "exp01-090",
        "module": "story",
        "type": "choice",
        "difficulty": 5,
        "prompt": "Ozan’ın ilerlemesine ne katkı sağladı?",
        "stimulus": "Ozan ip atlama oyununa katılmak istedi ama ilk denemede ip ayağına takıldı. Arkadaşları biraz daha yavaş denemesini önerdi. Ozan hareketleri sırayla tekrar etti. Bir süre sonra arka arkaya birkaç kez ip atlayabildi.",
        "options": [
          "Oyunu hemen bırakması",
          "İpi arkadaşına vermesi",
          "Yavaşça ve sırayla alıştırma yapması"
        ],
        "answer": 2,
        "feedback": "Arkadaşlarının önerisiyle hareketleri tekrar etmesi ilerlemesine yardımcı oldu.",
        "skillTags": [
          "ana-düşünce",
          "çıkarım"
        ]
      }
    }
  ]
};
export function canonicalContent(value){
 if(Array.isArray(value))return '['+value.map(canonicalContent).join(',')+']';
 if(value!==null&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonicalContent(value[k])).join(',')+'}';
 return JSON.stringify(value);
}
export async function reviseKnownPackage(pkg){
 const r=EXPANSION_REVISION;
 if(pkg?.packageId!==r.packageId||!Array.isArray(pkg.activities)||pkg.activities.length!==100||!globalThis.crypto?.subtle)return pkg;
 try{
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonicalContent(pkg.activities)))),b=>b.toString(16).padStart(2,'0')).join('');
  if(digest!==r.sourceDigest)return pkg;
  const replacements=new Map(r.changes.map(c=>[c.before.id,c.after]));
  const {localReview,...rest}=pkg;
  const updated={...rest,description:r.description,contentRevision:2,qualityReview:structuredClone(r.qualityReview),activities:pkg.activities.map(a=>replacements.has(a.id)?structuredClone(replacements.get(a.id)):a)};
  if(localReview)updated.previousLocalReview=localReview;
  return validatePackage(updated).length?pkg:updated;
 }catch{return pkg}
}
export async function reviseKnownState(s){
 const packages=await Promise.all(s.packages.map(reviseKnownPackage));
 return packages.some((p,i)=>p!==s.packages[i])?{...s,packages}:s;
}

// Display the original question for a saved legacy answer, not the revised text.
const ORIGINAL_DETAILS={"os-starter-001/a017":{"stimulus":"mep","type":"choice","options":["mep","met","pem"],"answer":0},"os-starter-001/a018":{"stimulus":"nüpak","type":"choice","options":["nüp","nüpak","nüpat"],"answer":1},"os-starter-001/a019":{"stimulus":"tölik","type":"choice","options":["tölik","tölek","tölük"],"answer":0},"os-starter-001/a020":{"stimulus":"zavun","type":"choice","options":["zavum","zavur","zavun"],"answer":2},"os-starter-001/a021":{"stimulus":"pömek","type":"choice","options":["pönek","pömek","pömel"],"answer":1},"os-starter-001/a022":{"stimulus":"nupela","type":"choice","options":["nulepa","nupela","nupel"],"answer":1},"os-starter-001/a031":{"stimulus":"Ece kitabı çantaya koydu.","type":"choice","options":["Çantaya","Masaya","Raftan"],"answer":0},"os-starter-001/a035":{"stimulus":"Ali bugün okula gitmedi.","type":"choice","options":["Okula gitti.","Okula gitmedi.","Okuldan döndü."],"answer":1},"os-starter-001/a049":{"stimulus":"Karıncalar\nBir karınca küçük bir ekmek parçası buldu. Parça ağırdı. Diğer karıncalar geldi. Birlikte ekmeği yuvalarına taşıdılar.","type":"choice","options":["Tek başına","Birlikte","Bir kuş yardımıyla"],"answer":1},"os-pilot-002/p010":{"stimulus":"nöfik","type":"choice","options":["nöfik","nökip","nöfit"],"answer":0},"os-pilot-002/p011":{"stimulus":"püvok","type":"choice","options":["püvop","püvok","püvot"],"answer":1},"os-pilot-002/p012":{"stimulus":"lümeka","type":"choice","options":["lüneka","lümeka","lümake"],"answer":1},"os-pilot-002/p019":{"stimulus":"Can, yağmur durmadan dışarı çıkmadı.","type":"choice","options":["Yağmur sürerken","Güneş açınca","Öğle yemeğinden sonra"],"answer":0},"os-pilot-002/p027":{"stimulus":"Kırılan Dal\nOkul bahçesinde küçük bir dal kırıldı. Eylül dalı gördüğünde öğretmenine haber verdi. Öğretmeni ağacı kontrol etti. Eylül daha sonra bahçıvanın ağaca destek olduğunu gördü.","type":"choice","options":["Bahçıvanı izledi.","Ağacı suladı.","Öğretmenine haber verdi."],"answer":2},"os-pilot-002/p039":{"stimulus":"Ada her hafta okul kütüphanesinden bir kitap alır. Okuduğu kitabı zamanında geri verir.","type":"choice","options":["Kitabını geri verir.","Bahçeyi sular.","Resim çizer."],"answer":0},"os-expansion-001/exp01-031":{"stimulus":"müv","type":"choice","options":["müv","müf","muv"],"answer":0},"os-expansion-001/exp01-032":{"stimulus":"zöp","type":"choice","options":["zop","zöp","zöb"],"answer":1},"os-expansion-001/exp01-033":{"stimulus":"növek","type":"choice","options":["növet","nömek","növek"],"answer":2},"os-expansion-001/exp01-034":{"stimulus":"mivok","type":"choice","options":["mivok","mivop","mivak"],"answer":0},"os-expansion-001/exp01-035":{"stimulus":"züpina","type":"choice","options":["züpına","züpina","züpima"],"answer":1},"os-expansion-001/exp01-036":{"stimulus":"nöreka","type":"choice","options":["nöleka","nöreku","nöreka"],"answer":2},"os-expansion-001/exp01-037":{"stimulus":"vemülik","type":"choice","options":["vemülik","venülik","vemülek"],"answer":0},"os-expansion-001/exp01-039":{"stimulus":"nüvelora","type":"choice","options":["nüveloraş","nüverola","nüvelora"],"answer":2},"os-expansion-001/exp01-040":{"stimulus":"zömepina","type":"choice","options":["zömepina","zömepına","zömenipa"],"answer":0},"os-expansion-001/exp01-052":{"stimulus":"Aras kırmızı atkısını taktı.","type":"choice","options":["Kırmızı","Mavi","Yeşil"],"answer":0},"os-expansion-001/exp01-058":{"stimulus":"Ekin, Eda’ya silgisini verdi.","type":"choice","options":["Eda","Ekin","Öğretmen"],"answer":0},"os-expansion-001/exp01-087":{"stimulus":"Cansu resim yarışmasına iki çalışma götürdü. Birinde orman, diğerinde deniz resmi vardı. Öğretmeni yalnız bir resim teslim edebileceğini söyleyince Cansu deniz resmini seçti. Orman resmini evine götürdü.","type":"choice","options":["Orman resmi","İki resmi de","Deniz resmi"],"answer":2},"os-expansion-001/exp01-090":{"stimulus":"Ozan ip atlama oyununa katılmak istedi ama ilk denemede ip ayağına takıldı. Arkadaşları biraz daha yavaş denemesini önerdi. Ozan hareketleri sırayla tekrar etti. Bir süre sonra ipi birkaç kez atlayabildi.","type":"choice","options":["Oyunu hemen bırakması","İpi arkadaşına vermesi","Yavaşça ve sırayla alıştırma yapması"],"answer":2}};
export function activityForRecordedAnswer(event,current){
 return current?.contentRevision===2&&(event.contentRevision??1)===1&&ORIGINAL_DETAILS[event.activityId]?ORIGINAL_DETAILS[event.activityId]:current;
}
