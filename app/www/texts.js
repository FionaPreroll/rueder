// The texts of the start page, in every language of rueder's page
// (web/src/lib/i18n/locale.svelte.ts), with the same form of address.

const en = {
	intro: 'Your feed reader, on your own server.',
	address: 'Address of your rueder',
	open: 'Open',
	opening: 'Opening …',
	updates: 'Look for a new version of this app at every start',
	updatesHint:
		'The app then asks GitHub once at every start whether there is a newer build, and offers to install it. Nothing else is sent.',
	lookNow: 'Look now',
	looking: 'Looking …',
	current: 'This is the newest version.',
	lookFailed: 'GitHub did not answer. Try again later.',
	unreachable: (address) =>
		`${address} does not answer. Check the address, or try again once you are online.`,
	empty: 'Enter the address of your rueder.',
	invalid: 'This is not the address of a web page.',
	insecure: 'The address must start with https://: rueder logs in only over a secure connection.',
	version: (name, build) => `App version ${name} (build ${build})`,
	imprint: 'Imprint',
	privacy: 'Privacy policy',
	terms: 'Terms of use',
	linksIn: 'Open links',
	linksBrowser: 'In the browser',
	linksTab: 'In a tab over rueder',
	browser: 'Browser',
	defaultBrowser: 'Default browser',
	linksHint:
		'The tab belongs to the browser chosen here, with its logins and its ad blocker; back returns to rueder. A browser that cannot open such tabs opens links as usual.'
};

const de = {
	intro: 'Dein Feedreader, auf deinem eigenen Server.',
	address: 'Adresse deines rueder',
	open: 'Öffnen',
	opening: 'Öffne …',
	updates: 'Bei jedem Start nach einer neuen Version dieser App suchen',
	updatesHint:
		'Die App fragt dann bei jedem Start einmal bei GitHub, ob es einen neueren Build gibt, und bietet an, ihn zu installieren. Sonst wird nichts gesendet.',
	lookNow: 'Jetzt suchen',
	looking: 'Suche …',
	current: 'Das ist die neueste Version.',
	lookFailed: 'GitHub hat nicht geantwortet. Versuch es später noch einmal.',
	unreachable: (address) =>
		`${address} antwortet nicht. Prüf die Adresse, oder versuch es noch einmal, wenn du online bist.`,
	empty: 'Gib die Adresse deines rueder ein.',
	invalid: 'Das ist keine Adresse einer Webseite.',
	insecure:
		'Die Adresse muss mit https:// beginnen: rueder meldet nur über eine sichere Verbindung an.',
	version: (name, build) => `App-Version ${name} (Build ${build})`,
	imprint: 'Impressum',
	privacy: 'Datenschutzerklärung',
	terms: 'Nutzungsbedingungen',
	linksIn: 'Links öffnen',
	linksBrowser: 'Im Browser',
	linksTab: 'Als Tab über rueder',
	browser: 'Browser',
	defaultBrowser: 'Standardbrowser',
	linksHint:
		'Der Tab gehört zum hier gewählten Browser, mit dessen Logins und Werbeblocker; „Zurück“ führt wieder zu rueder. Ein Browser, der solche Tabs nicht kann, öffnet Links wie gewohnt.'
};

const es = {
	intro: 'Tu lector de feeds, en tu propio servidor.',
	address: 'Dirección de tu rueder',
	open: 'Abrir',
	opening: 'Abriendo …',
	updates: 'Buscar una versión nueva de esta app en cada inicio',
	updatesHint:
		'La app pregunta entonces a GitHub una vez en cada inicio si hay un build más nuevo, y ofrece instalarlo. No se envía nada más.',
	lookNow: 'Buscar ahora',
	looking: 'Buscando …',
	current: 'Esta es la versión más nueva.',
	lookFailed: 'GitHub no respondió. Inténtalo de nuevo más tarde.',
	unreachable: (address) =>
		`${address} no responde. Revisa la dirección, o inténtalo de nuevo cuando tengas conexión.`,
	empty: 'Escribe la dirección de tu rueder.',
	invalid: 'Esta no es la dirección de una página web.',
	insecure:
		'La dirección debe empezar con https://: rueder solo inicia sesión mediante una conexión segura.',
	version: (name, build) => `Versión de la app ${name} (build ${build})`,
	imprint: 'Aviso legal',
	privacy: 'Política de privacidad',
	terms: 'Condiciones de uso',
	linksIn: 'Abrir enlaces',
	linksBrowser: 'En el navegador',
	linksTab: 'En una pestaña sobre rueder',
	browser: 'Navegador',
	defaultBrowser: 'Navegador predeterminado',
	linksHint:
		'La pestaña es del navegador elegido aquí, con sus sesiones y su bloqueador de anuncios; «Atrás» vuelve a rueder. Un navegador que no admite estas pestañas abre los enlaces como siempre.'
};

const fr = {
	intro: 'Votre lecteur de flux, sur votre propre serveur.',
	address: 'Adresse de votre rueder',
	open: 'Ouvrir',
	opening: 'Ouverture …',
	updates: 'Chercher une nouvelle version de cette app à chaque démarrage',
	updatesHint:
		'L’app demande alors à GitHub, une fois à chaque démarrage, s’il existe un build plus récent, et propose de l’installer. Rien d’autre n’est envoyé.',
	lookNow: 'Chercher maintenant',
	looking: 'Recherche …',
	current: 'C’est la version la plus récente.',
	lookFailed: 'GitHub n’a pas répondu. Réessayez plus tard.',
	unreachable: (address) =>
		`${address} ne répond pas. Vérifiez l’adresse, ou réessayez une fois en ligne.`,
	empty: 'Saisissez l’adresse de votre rueder.',
	invalid: 'Ce n’est pas l’adresse d’une page web.',
	insecure:
		'L’adresse doit commencer par https:// : rueder ne se connecte que par une connexion sécurisée.',
	version: (name, build) => `Version de l’app ${name} (build ${build})`,
	imprint: 'Mentions légales',
	privacy: 'Politique de confidentialité',
	terms: 'Conditions d’utilisation',
	linksIn: 'Ouvrir les liens',
	linksBrowser: 'Dans le navigateur',
	linksTab: 'Dans un onglet par-dessus rueder',
	browser: 'Navigateur',
	defaultBrowser: 'Navigateur par défaut',
	linksHint:
		'L’onglet appartient au navigateur choisi ici, avec ses connexions et son bloqueur de publicités ; « Retour » ramène à rueder. Un navigateur qui ne gère pas ces onglets ouvre les liens comme d’habitude.'
};

const ptBR = {
	intro: 'Seu leitor de feeds, no seu próprio servidor.',
	address: 'Endereço do seu rueder',
	open: 'Abrir',
	opening: 'Abrindo …',
	updates: 'Procurar uma nova versão deste app a cada início',
	updatesHint:
		'O app então pergunta ao GitHub uma vez a cada início se há um build mais novo, e oferece instalá-lo. Nada mais é enviado.',
	lookNow: 'Procurar agora',
	looking: 'Procurando …',
	current: 'Esta é a versão mais nova.',
	lookFailed: 'O GitHub não respondeu. Tente de novo mais tarde.',
	unreachable: (address) =>
		`${address} não responde. Confira o endereço, ou tente de novo quando estiver on-line.`,
	empty: 'Digite o endereço do seu rueder.',
	invalid: 'Este não é o endereço de uma página da web.',
	insecure: 'O endereço precisa começar com https://: o rueder só entra por uma conexão segura.',
	version: (name, build) => `Versão do app ${name} (build ${build})`,
	imprint: 'Informações legais',
	privacy: 'Política de privacidade',
	terms: 'Termos de uso',
	linksIn: 'Abrir links',
	linksBrowser: 'No navegador',
	linksTab: 'Em uma aba sobre o rueder',
	browser: 'Navegador',
	defaultBrowser: 'Navegador padrão',
	linksHint:
		'A aba é do navegador escolhido aqui, com os logins e o bloqueador de anúncios dele; “Voltar” leva de volta ao rueder. Um navegador que não oferece essas abas abre os links como de costume.'
};

const it = {
	intro: 'Il tuo lettore di feed, sul tuo server.',
	address: 'Indirizzo del tuo rueder',
	open: 'Apri',
	opening: 'Apertura …',
	updates: 'Cerca una nuova versione di questa app a ogni avvio',
	updatesHint:
		'L’app chiede allora a GitHub, una volta a ogni avvio, se c’è una build più recente, e propone di installarla. Non viene inviato nient’altro.',
	lookNow: 'Cerca ora',
	looking: 'Ricerca …',
	current: 'Questa è la versione più recente.',
	lookFailed: 'GitHub non ha risposto. Riprova più tardi.',
	unreachable: (address) =>
		`${address} non risponde. Controlla l’indirizzo, oppure riprova quando sei online.`,
	empty: 'Inserisci l’indirizzo del tuo rueder.',
	invalid: 'Questo non è l’indirizzo di una pagina web.',
	insecure:
		'L’indirizzo deve iniziare con https://: rueder accede solo tramite una connessione sicura.',
	version: (name, build) => `Versione dell’app ${name} (build ${build})`,
	imprint: 'Note legali',
	privacy: 'Informativa sulla privacy',
	terms: 'Condizioni d’uso',
	linksIn: 'Apri i link',
	linksBrowser: 'Nel browser',
	linksTab: 'In una scheda sopra rueder',
	browser: 'Browser',
	defaultBrowser: 'Browser predefinito',
	linksHint:
		'La scheda è del browser scelto qui, con i suoi accessi e il suo blocco della pubblicità; «Indietro» riporta a rueder. Un browser che non supporta queste schede apre i link come al solito.'
};

const ja = {
	intro: 'あなた自身のサーバで動くフィードリーダーです。',
	address: 'あなたの rueder のアドレス',
	open: '開く',
	opening: '開いています…',
	updates: '起動するたびにこのアプリの新しいバージョンを探す',
	updatesHint:
		'起動するたびに一度 GitHub に新しいビルドがあるか問い合わせ、あればインストールを提案します。それ以外は何も送信しません。',
	lookNow: '今すぐ探す',
	looking: '探しています…',
	current: 'これが最新のバージョンです。',
	lookFailed: 'GitHub が応答しませんでした。しばらくしてからもう一度お試しください。',
	unreachable: (address) =>
		`${address} が応答しません。アドレスを確認するか、オンラインになってからもう一度お試しください。`,
	empty: 'あなたの rueder のアドレスを入力してください。',
	invalid: 'ウェブページのアドレスではありません。',
	insecure: 'アドレスは https:// で始める必要があります。rueder は安全な接続でのみログインします。',
	version: (name, build) => `アプリのバージョン ${name}（ビルド ${build}）`,
	imprint: '運営者情報',
	privacy: 'プライバシーポリシー',
	terms: '利用規約',
	linksIn: 'リンクを開く',
	linksBrowser: 'ブラウザで',
	linksTab: 'rueder の上のタブで',
	browser: 'ブラウザ',
	defaultBrowser: '既定のブラウザ',
	linksHint:
		'タブはここで選んだブラウザのもので、そのログインと広告ブロッカーが使われます。「戻る」で rueder に戻ります。このタブに対応していないブラウザでは、リンクはいつもどおり開きます。'
};

const pl = {
	intro: 'Twój czytnik kanałów, na twoim własnym serwerze.',
	address: 'Adres twojego rueder',
	open: 'Otwórz',
	opening: 'Otwieranie …',
	updates: 'Szukaj nowej wersji tej aplikacji przy każdym uruchomieniu',
	updatesHint:
		'Aplikacja pyta wtedy GitHub raz przy każdym uruchomieniu, czy jest nowsza kompilacja, i proponuje ją zainstalować. Nic innego nie jest wysyłane.',
	lookNow: 'Szukaj teraz',
	looking: 'Szukanie …',
	current: 'To najnowsza wersja.',
	lookFailed: 'GitHub nie odpowiedział. Spróbuj ponownie później.',
	unreachable: (address) =>
		`${address} nie odpowiada. Sprawdź adres albo spróbuj ponownie, gdy będziesz online.`,
	empty: 'Wpisz adres swojego rueder.',
	invalid: 'To nie jest adres strony internetowej.',
	insecure: 'Adres musi zaczynać się od https://: rueder loguje tylko przez bezpieczne połączenie.',
	version: (name, build) => `Wersja aplikacji ${name} (kompilacja ${build})`,
	imprint: 'Informacje prawne',
	privacy: 'Polityka prywatności',
	terms: 'Regulamin',
	linksIn: 'Otwieraj linki',
	linksBrowser: 'W przeglądarce',
	linksTab: 'W karcie nad rueder',
	browser: 'Przeglądarka',
	defaultBrowser: 'Domyślna przeglądarka',
	linksHint:
		'Karta należy do wybranej tu przeglądarki, z jej logowaniami i blokerem reklam; „Wstecz” wraca do rueder. Przeglądarka, która nie obsługuje takich kart, otwiera linki jak zwykle.'
};

const nl = {
	intro: 'Je feedlezer, op je eigen server.',
	address: 'Adres van je rueder',
	open: 'Openen',
	opening: 'Openen …',
	updates: 'Bij elke start zoeken naar een nieuwe versie van deze app',
	updatesHint:
		'De app vraagt GitHub dan bij elke start één keer of er een nieuwere build is, en biedt aan die te installeren. Er wordt verder niets verstuurd.',
	lookNow: 'Nu zoeken',
	looking: 'Zoeken …',
	current: 'Dit is de nieuwste versie.',
	lookFailed: 'GitHub antwoordde niet. Probeer het later opnieuw.',
	unreachable: (address) =>
		`${address} antwoordt niet. Controleer het adres, of probeer het opnieuw zodra je online bent.`,
	empty: 'Voer het adres van je rueder in.',
	invalid: 'Dit is geen adres van een webpagina.',
	insecure:
		'Het adres moet met https:// beginnen: rueder logt alleen in via een beveiligde verbinding.',
	version: (name, build) => `App-versie ${name} (build ${build})`,
	imprint: 'Colofon',
	privacy: 'Privacybeleid',
	terms: 'Gebruiksvoorwaarden',
	linksIn: 'Links openen',
	linksBrowser: 'In de browser',
	linksTab: 'In een tabblad boven rueder',
	browser: 'Browser',
	defaultBrowser: 'Standaardbrowser',
	linksHint:
		'Het tabblad hoort bij de hier gekozen browser, met diens logins en adblocker; ‘Terug’ gaat weer naar rueder. Een browser die zulke tabbladen niet kent, opent links zoals altijd.'
};

const ko = {
	intro: '내 서버에서 돌아가는 나만의 피드 리더입니다.',
	address: '내 rueder 주소',
	open: '열기',
	opening: '여는 중 …',
	updates: '시작할 때마다 이 앱의 새 버전 찾기',
	updatesHint:
		'앱이 시작할 때마다 한 번 GitHub에 새 빌드가 있는지 묻고, 있으면 설치를 제안합니다. 그 밖에는 아무것도 보내지 않습니다.',
	lookNow: '지금 찾기',
	looking: '찾는 중 …',
	current: '최신 버전입니다.',
	lookFailed: 'GitHub가 응답하지 않았습니다. 나중에 다시 시도하세요.',
	unreachable: (address) =>
		`${address} 주소가 응답하지 않습니다. 주소를 확인하거나 온라인 상태에서 다시 시도하세요.`,
	empty: '내 rueder 주소를 입력하세요.',
	invalid: '웹 페이지 주소가 아닙니다.',
	insecure: '주소는 https://로 시작해야 합니다. rueder는 안전한 연결로만 로그인합니다.',
	version: (name, build) => `앱 버전 ${name} (빌드 ${build})`,
	imprint: '법적 고지',
	privacy: '개인정보처리방침',
	terms: '이용약관',
	linksIn: '링크 열기',
	linksBrowser: '브라우저에서',
	linksTab: 'rueder 위의 탭에서',
	browser: '브라우저',
	defaultBrowser: '기본 브라우저',
	linksHint:
		'탭은 여기서 고른 브라우저의 것으로, 그 브라우저의 로그인과 광고 차단기가 적용됩니다. 뒤로 가기를 누르면 rueder로 돌아옵니다. 이런 탭을 지원하지 않는 브라우저는 링크를 평소처럼 엽니다.'
};

const tr = {
	intro: 'Kendi sunucunuzdaki akış okuyucunuz.',
	address: 'rueder’inizin adresi',
	open: 'Aç',
	opening: 'Açılıyor …',
	updates: 'Her açılışta bu uygulamanın yeni sürümünü ara',
	updatesHint:
		'Uygulama her açılışta GitHub’a bir kez daha yeni bir derleme olup olmadığını sorar ve yüklemeyi önerir. Başka hiçbir şey gönderilmez.',
	lookNow: 'Şimdi ara',
	looking: 'Aranıyor …',
	current: 'Bu en yeni sürüm.',
	lookFailed: 'GitHub yanıt vermedi. Daha sonra yeniden deneyin.',
	unreachable: (address) =>
		`${address} yanıt vermiyor. Adresi denetleyin ya da çevrimiçi olduğunuzda yeniden deneyin.`,
	empty: 'rueder’inizin adresini girin.',
	invalid: 'Bu bir web sayfasının adresi değil.',
	insecure:
		'Adres https:// ile başlamalı: rueder yalnızca güvenli bir bağlantı üzerinden giriş yapar.',
	version: (name, build) => `Uygulama sürümü ${name} (derleme ${build})`,
	imprint: 'Künye',
	privacy: 'Gizlilik politikası',
	terms: 'Kullanım koşulları',
	linksIn: 'Bağlantıları aç',
	linksBrowser: 'Tarayıcıda',
	linksTab: 'rueder üzerinde bir sekmede',
	browser: 'Tarayıcı',
	defaultBrowser: 'Varsayılan tarayıcı',
	linksHint:
		'Sekme burada seçilen tarayıcıya aittir; o tarayıcının oturumları ve reklam engelleyicisi geçerlidir. Geri, rueder’a döner. Bu sekmeleri desteklemeyen bir tarayıcı bağlantıları her zamanki gibi açar.'
};

const zhHans = {
	intro: '你的订阅源阅读器，在你自己的服务器上。',
	address: '你的 rueder 的地址',
	open: '打开',
	opening: '正在打开…',
	updates: '每次启动时检查此应用的新版本',
	updatesHint:
		'应用会在每次启动时询问 GitHub 一次是否有更新的构建，并提供安装。不会发送任何其他内容。',
	lookNow: '立即检查',
	looking: '正在检查…',
	current: '这是最新版本。',
	lookFailed: 'GitHub 没有响应。请稍后再试。',
	unreachable: (address) => `${address} 没有响应。请检查地址，或在联网后重试。`,
	empty: '请输入你的 rueder 的地址。',
	invalid: '这不是网页的地址。',
	insecure: '地址必须以 https:// 开头：rueder 只通过安全连接登录。',
	version: (name, build) => `应用版本 ${name}（构建 ${build}）`,
	imprint: '法律声明',
	privacy: '隐私政策',
	terms: '使用条款',
	linksIn: '打开链接',
	linksBrowser: '在浏览器中',
	linksTab: '在 rueder 上方的标签页中',
	browser: '浏览器',
	defaultBrowser: '默认浏览器',
	linksHint:
		'标签页属于这里选择的浏览器，使用它的登录状态和广告拦截器；按“返回”回到 rueder。不支持这种标签页的浏览器会照常打开链接。'
};

const zhHant = {
	intro: '你的訂閱源閱讀器，在你自己的伺服器上。',
	address: '你的 rueder 的網址',
	open: '開啟',
	opening: '正在開啟⋯',
	updates: '每次啟動時檢查這個 App 的新版本',
	updatesHint:
		'App 會在每次啟動時詢問 GitHub 一次是否有更新的建置，並提供安裝。不會傳送任何其他內容。',
	lookNow: '立即檢查',
	looking: '正在檢查⋯',
	current: '這是最新版本。',
	lookFailed: 'GitHub 沒有回應。請稍後再試。',
	unreachable: (address) => `${address} 沒有回應。請檢查網址，或在連上網路後再試一次。`,
	empty: '請輸入你的 rueder 的網址。',
	invalid: '這不是網頁的網址。',
	insecure: '網址必須以 https:// 開頭：rueder 只透過安全連線登入。',
	version: (name, build) => `App 版本 ${name}（建置 ${build}）`,
	imprint: '法律聲明',
	privacy: '隱私權政策',
	terms: '使用條款',
	linksIn: '開啟連結',
	linksBrowser: '在瀏覽器中',
	linksTab: '在 rueder 上方的分頁中',
	browser: '瀏覽器',
	defaultBrowser: '預設瀏覽器',
	linksHint:
		'分頁屬於這裡選擇的瀏覽器，使用它的登入狀態和廣告攔截器；按「返回」回到 rueder。不支援這種分頁的瀏覽器會照常開啟連結。'
};

const id = {
	intro: 'Pembaca feed Anda, di server Anda sendiri.',
	address: 'Alamat rueder Anda',
	open: 'Buka',
	opening: 'Membuka …',
	updates: 'Cari versi baru aplikasi ini setiap kali dibuka',
	updatesHint:
		'Aplikasi akan bertanya sekali ke GitHub setiap kali dibuka apakah ada build yang lebih baru, lalu menawarkan untuk memasangnya. Tidak ada yang lain yang dikirim.',
	lookNow: 'Cari sekarang',
	looking: 'Mencari …',
	current: 'Ini versi terbaru.',
	lookFailed: 'GitHub tidak menjawab. Coba lagi nanti.',
	unreachable: (address) =>
		`${address} tidak menjawab. Periksa alamatnya, atau coba lagi setelah Anda online.`,
	empty: 'Masukkan alamat rueder Anda.',
	invalid: 'Ini bukan alamat halaman web.',
	insecure: 'Alamat harus diawali dengan https://: rueder hanya masuk melalui koneksi yang aman.',
	version: (name, build) => `Versi aplikasi ${name} (build ${build})`,
	imprint: 'Informasi hukum',
	privacy: 'Kebijakan privasi',
	terms: 'Ketentuan penggunaan',
	linksIn: 'Buka tautan',
	linksBrowser: 'Di browser',
	linksTab: 'Di tab di atas rueder',
	browser: 'Browser',
	defaultBrowser: 'Browser bawaan',
	linksHint:
		'Tab ini milik browser yang dipilih di sini, dengan login dan pemblokir iklannya; Kembali membawa Anda ke rueder lagi. Browser yang tidak mendukung tab seperti ini membuka tautan seperti biasa.'
};

const ar = {
	intro: 'قارئ خلاصاتك، على خادمك الخاص.',
	address: 'عنوان rueder الخاص بك',
	open: 'فتح',
	opening: 'جارٍ الفتح…',
	updates: 'البحث عن إصدار جديد من هذا التطبيق عند كل تشغيل',
	updatesHint:
		'يسأل التطبيق عندئذٍ GitHub مرة واحدة عند كل تشغيل عن وجود بناء أحدث، ويعرض تثبيته. لا يُرسل أي شيء آخر.',
	lookNow: 'البحث الآن',
	looking: 'جارٍ البحث…',
	current: 'هذا هو أحدث إصدار.',
	lookFailed: 'لم يستجب GitHub. يُرجى المحاولة لاحقًا.',
	unreachable: (address) =>
		`لا يستجيب \u2068${address}\u2069. يُرجى التحقق من العنوان، أو المحاولة مجددًا عند الاتصال بالإنترنت.`,
	empty: 'يُرجى إدخال عنوان rueder الخاص بك.',
	invalid: 'هذا ليس عنوان صفحة ويب.',
	insecure:
		'يجب أن يبدأ العنوان بـ \u2068https://\u2069: لا يسجّل rueder الدخول إلا عبر اتصال آمن.',
	version: (name, build) => `إصدار التطبيق ${name} (البناء ${build})`,
	imprint: 'بيانات الناشر',
	privacy: 'سياسة الخصوصية',
	terms: 'شروط الاستخدام',
	linksIn: 'فتح الروابط',
	linksBrowser: 'في المتصفح',
	linksTab: 'في علامة تبويب فوق rueder',
	browser: 'المتصفح',
	defaultBrowser: 'المتصفح الافتراضي',
	linksHint:
		'تتبع علامة التبويب المتصفح المختار هنا، بتسجيلات دخوله ومانع الإعلانات فيه، ويعيدك زر الرجوع إلى rueder. أما المتصفح الذي لا يدعم علامات التبويب هذه فيفتح الروابط كالمعتاد.'
};

const ru = {
	intro: 'Ваша программа для чтения лент, на вашем собственном сервере.',
	address: 'Адрес вашего rueder',
	open: 'Открыть',
	opening: 'Открываем…',
	updates: 'Проверять новую версию приложения при каждом запуске',
	updatesHint:
		'Тогда приложение при каждом запуске один раз спрашивает GitHub, нет ли более новой сборки, и предлагает её установить. Больше ничего не отправляется.',
	lookNow: 'Проверить сейчас',
	looking: 'Проверяем…',
	current: 'Это самая новая версия.',
	lookFailed: 'GitHub не ответил. Попробуйте позже.',
	unreachable: (address) =>
		`${address} не отвечает. Проверьте адрес или попробуйте снова, когда будете в сети.`,
	empty: 'Введите адрес вашего rueder.',
	invalid: 'Это не адрес веб-страницы.',
	insecure: 'Адрес должен начинаться с https://: rueder входит только по защищённому соединению.',
	version: (name, build) => `Версия приложения ${name} (сборка ${build})`,
	imprint: 'Выходные данные',
	privacy: 'Политика конфиденциальности',
	terms: 'Условия использования',
	linksIn: 'Открывать ссылки',
	linksBrowser: 'В браузере',
	linksTab: 'Во вкладке поверх rueder',
	browser: 'Браузер',
	defaultBrowser: 'Браузер по умолчанию',
	linksHint:
		'Вкладка принадлежит выбранному здесь браузеру, с его входами в аккаунты и блокировщиком рекламы; «Назад» возвращает в rueder. Браузер, который не поддерживает такие вкладки, открывает ссылки как обычно.'
};

export const catalogs = {
	en,
	de,
	es,
	fr,
	'pt-BR': ptBR,
	it,
	ja,
	pl,
	nl,
	ko,
	tr,
	'zh-Hans': zhHans,
	'zh-Hant': zhHant,
	id,
	ar,
	ru
};

/** The language of a tag such as "de-AT" without its region: "de". */
const primary = (tag) =>
	String(tag ?? '')
		.split(/[-_]/)[0]
		.toLowerCase();

/** Which way a language is written, by its primary subtag, as on the page. */
export const directionOf = (language) =>
	['ar', 'fa', 'he', 'ur'].includes(primary(language)) ? 'rtl' : 'ltr';

/** Chinese by its script, else in traditional characters for Taiwan, Hong Kong and Macao, as on the page. */
const chinese = (tag) => {
	const subtags = String(tag).toLowerCase().split(/[-_]/).slice(1);
	const script = subtags.find((subtag) => subtag.length === 4);
	const traditional = script
		? script === 'hant'
		: subtags.some((subtag) => ['tw', 'hk', 'mo'].includes(subtag));
	return traditional ? 'zh-Hant' : 'zh-Hans';
};

/** The code of the language for a tag such as "de-AT", "pt-PT" or "zh-TW", whatever its region; "en" for any other. */
export const codeFor = (language) =>
	primary(language) === 'zh'
		? chinese(language)
		: (Object.keys(catalogs).find((code) => primary(code) === primary(language)) ?? 'en');

/** The texts for a language such as "de-DE"; English for any other. */
export const textsFor = (language) => catalogs[codeFor(language)];
